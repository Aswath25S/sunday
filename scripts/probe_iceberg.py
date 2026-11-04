import os
from radar.config import RAW
from pyiceberg.catalog import load_catalog
try:
    catalog=load_catalog('fsq',**{'type':'rest','uri':'https://catalog.h3-hub.foursquare.com/iceberg','warehouse':'places','token':os.environ['FSQ_ACCESS_TOKEN'],'header.X-Iceberg-Access-Delegation':'vended-credentials'})
    table=catalog.load_table(('datasets','places_os'))
    print('Loaded OS Places. FileIO implementation:',type(table.io).__name__,flush=True)
    print('FileIO property names:',sorted(table.io.properties),flush=True)
    print('Snapshot ID:',table.current_snapshot().snapshot_id,flush=True)
    from pyiceberg.expressions import And,GreaterThanOrEqual,LessThanOrEqual,EqualTo,IsNull
    condition=And(EqualTo('country','US'),And(GreaterThanOrEqual('longitude',-74.05),And(LessThanOrEqual('longitude',-73.83),And(GreaterThanOrEqual('latitude',40.57),LessThanOrEqual('latitude',40.88)))))
    scan=table.scan(row_filter=condition,selected_fields=('fsq_place_id','name','latitude','longitude','website','date_closed','fsq_category_labels'),limit=5)
    tasks=list(scan.plan_files());print('Pruned scan file count:',len(tasks),flush=True)
    sample=scan.to_arrow();print('Sample read successfully; rows:',sample.num_rows,flush=True)
except Exception as e:
    print('Iceberg probe failed:',type(e).__name__,flush=True)
    # Keep details private; never risk printing credentials embedded in transport errors.
    p=RAW/'foursquare'/'probe-error.txt';p.parent.mkdir(parents=True,exist_ok=True)
    text=str(e)
    for key in ['FSQ_ACCESS_TOKEN','OPENAI_API_KEY']:
        if os.getenv(key):text=text.replace(os.environ[key],'[REDACTED]')
    p.write_text(text);p.chmod(0o600)
    print('Safe error summary:',text[:350] if not any(w in text.lower() for w in ['credential','secret','access_key','authorization']) else 'Storage authentication detail saved privately',flush=True)

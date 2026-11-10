import json, shutil, tempfile, csv
from datetime import datetime
from zoneinfo import ZoneInfo
import duckdb
from radar.config import ROOT, PUBLIC, SEED, WAREHOUSE, load
from radar.scoring.score import score
from radar.export.run_sql import materialize, query
from radar.budget import total,usage

def public_group(group:dict)->dict:
    """Publish evidence, never crawler bodies or repeated private venue records."""
    g={k:v for k,v in group.items() if k not in {'venue_rows','group_evidence','outreach','signals'}}
    g['venue_rows']=[{k:v.get(k) for k in ('id','name','website','lat','lng','city_id')} for v in group.get('venue_rows',[])]
    seen=set();signals=[]
    for source in group.get('signals',[]):
        s={k:source.get(k) for k in ('type','value','url','snippet','confidence')}
        s['snippet']=' '.join((s.get('snippet') or '').split()[:20])
        key=(s['type'],s['value'],s['url'])
        if key not in seen:signals.append(s);seen.add(key)
    g['signals']=signals
    return g

SCHEMAS={
 'v_groups':'id VARCHAR, slug VARCHAR, name VARCHAR, city VARCHAR, venues INTEGER, pos VARCHAR, price_band VARCHAR, private_dining BOOLEAN, loyalty VARCHAR, fit DOUBLE, opportunity DOUBLE, total DOUBLE, qualified BOOLEAN, est_arr DOUBLE, competitor VARCHAR, customer_status VARCHAR, case_study VARCHAR',
 'v_cities':'id VARCHAR, name VARCHAR, state VARCHAR, status VARCHAR, qualified_groups INTEGER, groups INTEGER, venues_total INTEGER, scanned INTEGER, est_arr DOUBLE, market_full_service_establishments INTEGER',
 'v_competitors':'id VARCHAR, name VARCHAR, category VARCHAR, website VARCHAR, verified BOOLEAN, status VARCHAR',
 'v_competitor_events':'id VARCHAR, competitor_id VARCHAR, event_date VARCHAR, title VARCHAR, event_type VARCHAR, importance INTEGER, summary VARCHAR, url VARCHAR, publisher VARCHAR',
 'v_venues':'id VARCHAR, name VARCHAR, city VARCHAR, group_name VARCHAR, category VARCHAR, price_band VARCHAR, pos VARCHAR, reservations VARCHAR, pay_at_table VARCHAR, lat DOUBLE, lng DOUBLE, website VARCHAR, overture_id VARCHAR, fsq_place_id VARCHAR',
 'v_signals_by_group':'group_id VARCHAR, signal_type VARCHAR, vendor_or_value VARCHAR, evidence_url VARCHAR, evidence_snippet VARCHAR, confidence DOUBLE',
 'v_entrants':'id VARCHAR, name VARCHAR, website VARCHAR, first_seen VARCHAR, what_they_do VARCHAR, status VARCHAR'
}

def export(preview:bool=False)->dict:
    WAREHOUSE.mkdir(parents=True,exist_ok=True)
    preview_data=load('preview.json')
    statepath=WAREHOUSE/'state.json'
    state=json.loads(statepath.read_text()) if statepath.exists() else {}
    groups=[public_group(g) for g in (preview_data['groups'] if preview else state.get('groups',[]))]
    for g in groups:
        g.update(score(g,g.get('local_proof',False)));g['est_arr']=g.get('venues',0)*(299 if g.get('venues',0)>=4 or g.get('loyalty') in load('scoring.yaml')['integrated_loyalty'] else 199)*12
    groups.sort(key=lambda g:g.get('total') or 0,reverse=True)
    cities=[];cfg=load('cities.yaml')
    for status,key in [('active','initial'),('reference','reference')]:
        for c in cfg[key]:
            gs=[g for g in groups if c['name'] in g.get('cities',[])];qualified=[g for g in gs if g.get('qualified')]
            cities.append({**c,'status':status,'qualified_groups':len(qualified),'groups':len(gs),'venues_total':sum(g['venues'] for g in gs) if preview else sum(v['city_id']==c['id'] for v in state.get('venues',[])),'scanned':None if preview else sum(v.get('scanned',False) for v in state.get('venues',[]) if v['city_id']==c['id']),'est_arr':sum(g['est_arr'] for g in qualified),'market_full_service_establishments':next((m['full_service_establishments'] for m in state.get('markets',[]) if m['city_id']==c['id']),None)})
    competitors=load('competitors.yaml');cases=load('case_studies.json')
    events=state.get('events',[])
    if preview:
        events=[dict(id='example-'+str(i),competitor_id=cid,event_date=d,title=t,event_type=typ,importance=importance,summary=s,url=None,publisher='Illustrative event · not reported news',so_what='Validate the product overlap and review the positioning for full-service groups.',_mock=True) for i,(cid,d,t,typ,importance,s) in enumerate([
        ('toast','2026-10-29','An expanded toolkit for restaurant operators','product_update',4,'Example: a POS provider brings more guest-facing tools into its platform.'),
        ('meandu','2026-10-26','A closer look at the guest journey','product_launch',5,'Example: a specialist extends its mobile ordering and payment experience.'),
        ('square','2026-10-22','Restaurant workflows move into one place','product_update',3,'Example: a platform connects front-of-house and back-of-house operations.'),
        ('lightspeed','2026-10-16','More connections across the hospitality stack','partnership',4,'Example: an integration adds a new workflow for restaurant teams.'),
        ('olo','2026-09-18','A new guest engagement capability','product_update',3,'Example: a restaurant technology provider adds a guest engagement feature.'),
        ('clover','2026-08-13','A product update for hospitality teams','product_update',3,'Example: a payment provider updates its restaurant point-of-sale experience.')])]
    # Only reviewed, classified events reach a real snapshot.
    if not preview:events=[{k:v for k,v in e.items() if k not in {'raw_excerpt','article_text'}} for e in events if e.get('reviewed') and e.get('event_type')!='unclassified']
    events.sort(key=lambda e:(e['event_date'],e.get('importance') or 0,e['id']),reverse=True)
    stamp=datetime.now(ZoneInfo('America/New_York')).date().isoformat()
    watchpath=ROOT/'data/raw/competitors/watch.json'
    watch=json.loads(watchpath.read_text()) if watchpath.exists() else {}
    backtest=state.get('backtest')
    if backtest and backtest.get('median_percentile') is not None:backtest['target_met']=backtest['median_percentile']>=75
    data=dict(venue_source_policy=load('sources.yaml'),digests=list(state.get('digests',{}).values()) if not preview else [],collection=state.get('collection',{}) if not preview else {},source_runs=state.get('source_runs',[]),competitor_collection=state.get('competitor_collection',{}),watch=watch,_mock=preview,as_of=stamp,groups=groups,cities=cities,competitors=competitors,events=events,cases=cases,entrants=[e for e in state.get('entrants',[]) if e.get('status')=='approved'],excluded=[public_group(g) for g in state.get('excluded',[])],scoring=load('scoring.yaml'),eval=state.get('eval'),backtest=backtest,spend_usd=total(),ai_usage=usage(),collection_complete=False)
    data['overture_runs']={p.stem.replace('.metadata',''):json.loads(p.read_text()) for p in (ROOT/'data/raw/overture').glob('*.metadata.json')}
    data['census_markets']=state.get('markets',[])
    data['restaurant_data_as_of']=state.get('restaurant_data_as_of')
    data['news_as_of']=state.get('news_as_of')
    findings=ROOT/'data/raw/findings.json'
    data['findings']=json.loads(findings.read_text())['findings'] if findings.exists() and not preview else []
    conn=duckdb.connect(str(WAREHOUSE/('preview.duckdb' if preview else 'radar.duckdb')))
    venue_groups={v['id']:g['name'] for g in groups for v in g.get('venue_rows',[])}
    city_names={c['id']:c['name'] for c in cities}
    rows={'v_groups':groups,'v_cities':cities,'v_competitors':competitors,'v_competitor_events':events,'v_venues':[{**v,'city':city_names.get(v['city_id']),'group_name':venue_groups.get(v['id']),'pos':next((s['value'] for s in v.get('signals',[]) if s['type']=='pos'),None),'reservations':next((s['value'] for s in v.get('signals',[]) if s['type']=='reservations'),None),'pay_at_table':next((s['value'] for s in v.get('signals',[]) if s['type']=='pay_at_table'),None),'price_band':(v.get('menu_price') or {}).get('price_band')} for v in state.get('venues',[])] if not preview else [],'v_signals_by_group':[dict(group_id=g['id'],signal_type=s['type'],vendor_or_value=s['value'],evidence_url=s.get('url'),evidence_snippet=s['snippet'],confidence=s['confidence']) for g in groups for s in g.get('signals',[])],'v_entrants':data['entrants']}
    PUBLIC.parent.mkdir(parents=True,exist_ok=True)
    temp=ROOT/'web'/'public'/'data-next';backup=PUBLIC.with_name('data-previous')
    if temp.exists():shutil.rmtree(temp)
    temp.mkdir()
    try:
        for name,schema in SCHEMAS.items():
            materialize(conn,name,rows[name],schema)
            conn.execute(f"COPY {name} TO '{temp/name}.parquet' (FORMAT PARQUET)")
        queries={};ask=[]
        for path in sorted((ROOT/'web/lib/sql').glob('*.sql')):
            result=query(conn,path);queries[path.stem]=dict(sql=path.read_text(),rows=result)
        generated=state.get('ask_generated',[])
        questions=generated if generated and not preview else load('ask_questions.yaml')
        for q in questions:
            sql=q['sql'].strip().rstrip(';')
            result=conn.execute('SELECT * FROM ('+sql+') answer LIMIT 200');cols=[c[0] for c in result.description]
            ask.append({**q,'result_rows':[dict(zip(cols,r)) for r in result.fetchmany(200)],'generator':q.get('generator','build-authored'),'validation':'Executed against exported views; independent review pending','_mock':preview})
        data['queries']=queries;data['schema']=SCHEMAS;data['ask']=ask
        (temp/'snapshot.json').write_text(json.dumps(data,separators=(',',':')))
        # Listing pages need ranking fields, not every outlet, source snippet or
        # metadata. Keep the evidence-rich snapshot on server-rendered
        # detail pages and in the downloadable data, out of the global JS chunk.
        fields={'id','slug','name','city','cities','venues','pos','price_band','private_dining','loyalty','reservations','competitor','customer_status','fit','opportunity','total','qualified','est_arr','case_study','proof_reasons','method','lat','lng','competition_mult','proof_bonus'}
        client={**data,'groups':[{**{k:v for k,v in g.items() if k in fields},'signals':[]} for g in groups]}
        (temp/'client.json').write_text(json.dumps(client,separators=(',',':')))
        for key in ['groups','cities','competitors','events','entrants','ask']:(temp/f'{key}.json').write_text(json.dumps({'_mock':preview,'as_of':stamp,'rows':data[key]},indent=2))
        if backup.exists():shutil.rmtree(backup)
        if PUBLIC.exists():PUBLIC.rename(backup)
        try:temp.rename(PUBLIC)
        except Exception:
            if backup.exists():backup.rename(PUBLIC)
            raise
        if backup.exists():shutil.rmtree(backup)
    finally:conn.close()
    return data

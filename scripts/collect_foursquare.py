import json,os
from radar.config import load,WAREHOUSE
from radar.sources.foursquare import download,parse
from radar.venues.conflate import conflate
from radar.cli import read_state,save

def main():
    state=read_state();reports=state.setdefault('source_runs',{})
    for city in load('cities.yaml')['initial']+load('cities.yaml')['reference']:
        if 'foursquare-'+city['id'] in reports:
            print('Foursquare cached:',city['name'],flush=True);continue
        print('Foursquare downloading:',city['name'],flush=True)
        path=download(city);rows=parse(path,city)
        before=len(state['venues']);state['venues']=conflate(state['venues'],rows)
        matched=len(rows)-(len(state['venues'])-before)
        report={'rows_loaded':len(rows),'matched_to_existing':matched,'new_venues':len(state['venues'])-before,'metadata':json.loads(path.with_suffix('.metadata.json').read_text())}
        reports['foursquare-'+city['id']]=report;save(state)
        print(city['name'],json.dumps({k:v for k,v in report.items() if k!='metadata'}),flush=True)
if __name__=='__main__':
    try:main()
    except Exception as e:
        print('Foursquare collection error:',type(e).__name__,flush=True)
        text=str(e)
        for key in ['FSQ_ACCESS_TOKEN','OPENAI_API_KEY']:
            if os.getenv(key):text=text.replace(os.environ[key],'[REDACTED]')
        p=WAREHOUSE/'fsq-error.txt';p.write_text(text);p.chmod(0o600)
        raise SystemExit(1)

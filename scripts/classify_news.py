import json
from radar.cli import read_state,save
from radar.config import RAW,load
from radar.competitors.dedupe import dedupe
from radar.competitors.classify import classify
s=read_state();path=RAW/'competitors/primary_candidates.json';new=json.loads(path.read_text()) if path.exists() else []
s['events']=dedupe(s['events']+new);s['competitor_collection']={'rss':json.loads((RAW/'competitors/news_report.json').read_text()),'primary':json.loads((RAW/'competitors/primary_report.json').read_text()) if (RAW/'competitors/primary_report.json').exists() else []};save(s)
plan=classify(s,True);print('Classification dry-run:',plan['items'],'items;',plan['batch_requests'],'requests; max $',round(sum(e['estimated_usd'] for e in plan['estimates']),4),flush=True)
result=classify(s,False);save(s);print('Batch submission:',result,flush=True)

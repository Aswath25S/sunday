"""Resumable local build. Nothing schedules or deploys itself."""
import asyncio,json,runpy
from radar.config import ROOT,RAW,load
from radar.cli import read_state,save

def script(name):
    runpy.run_path(str(ROOT/'scripts'/name),run_name='__main__')

def run(dry_run:bool=False):
    if dry_run:
        from radar.generation import outreach,digests,ask
        state=read_state();estimates={}
        for name,fn in [('outreach',outreach),('digests',digests),('ask',ask)]:
            result=fn(state,dry_run=True)
            estimates[name]={'calls_planned':len(result['plans']),'max_usd':sum((p.get('estimate_per_attempt') or p.get('estimate'))['estimated_usd']*p.get('max_attempts',1) for p in result['plans'])}
        return {'sources':['Overture','Foursquare OS Places Iceberg','Census CBP 2023 bulk','robots-aware first-party sites','competitor newsrooms and free discovery feeds'], 'website_scope':'Domains with at least three observed venue records; blocked and inaccessible sources remain unknown', 'generation_estimates':estimates,'cost':'Cached responses cost zero. Collection-dependent stages produce a further dry-run before calls. Each call reserves an upper bound; local ledger stops at $9.', 'review':'Human accuracy labels, group checks, query review and reader acceptance are never fabricated.'}
    from radar.sources.overture import download,parse
    from radar.sources.census import collect
    from radar.web.bulk import scan_domains
    from radar.competitors.classify import classify
    from radar.generation import outreach,digests,ask
    from radar.export.snapshot import export
    state=read_state()
    for city in load('cities.yaml')['initial']+load('cities.yaml')['reference']:
        if any(v.get('overture_id') and v['city_id']==city['id'] for v in state['venues']):continue
        state['venues']+=parse(download(city),city['id']);save(state)
    # Imports are source-ID idempotent and keep the first successful manifest.
    script('collect_foursquare.py')
    state=read_state()
    if not state.get('markets'):
        async def census():return [await collect(c,2023) for c in load('cities.yaml')['initial']+load('cities.yaml')['reference']+load('cities.yaml')['expansion_candidates']]
        state['markets']=asyncio.run(census());save(state)
    asyncio.run(scan_domains());script('prepare_snapshot.py');export(False)
    for filename,marker in [('collect_history.py','news_report.json'),('collect_primary_news.py','primary_report.json'),('collect_watch.py','watch.json')]:
        if not (RAW/'competitors'/marker).exists():script(filename)
    script('classify_news.py');state=read_state()
    if state.get('classification_batch'):
        result=classify(state,False,state['classification_batch']);save(state)
        if result.get('status')!='completed':
            return {'status':'awaiting-classification-batch','batch_id':state['classification_batch'],'next':'Run radar all again after the batch finishes. Completed collection is cached.'}
    script('discover_entrants.py');state=read_state()
    outreach(state,60,10,False);save(state)
    digests(state,False);save(state)
    ask(state,False);save(state)
    if not (RAW/'findings.json').exists():script('generate_findings.py')
    export(False)
    return {'status':'exported','next':'npm run build; run tests and scripts/check_export.py before static deployment','human_review':'See docs/MILESTONES.md for unperformed acceptance checks.'}

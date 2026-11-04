"""One-shot CLI. Network collection is explicit; export never invents missing data."""
import asyncio, csv, json, hashlib
from pathlib import Path
import typer
from radar.config import ROOT, RAW, WAREHOUSE, SEED, load

app=typer.Typer(no_args_is_help=True,pretty_exceptions_show_locals=False);sources=typer.Typer();web=typer.Typer();groups=typer.Typer();customers=typer.Typer();competitors=typer.Typer();cities=typer.Typer();evaluation=typer.Typer();digest_app=typer.Typer();ask_app=typer.Typer();entrant_app=typer.Typer();classify_app=typer.Typer()
for name,sub in [('sources',sources),('web',web),('groups',groups),('customers',customers),('competitors',competitors),('cities',cities),('eval',evaluation),('digest',digest_app),('ask',ask_app),('entrants',entrant_app),('classify',classify_app)]:app.add_typer(sub,name=name)

def read_state():
    p=WAREHOUSE/'state.json';return json.loads(p.read_text()) if p.exists() else dict(venues=[],groups=[],events=[],markets=[],excluded=[],entrants=[])
def save(state):
    WAREHOUSE.mkdir(parents=True,exist_ok=True);p=WAREHOUSE/'state.json';t=p.with_suffix('.tmp');t.write_text(json.dumps(state,indent=2));t.replace(p)
def city_config(id):
    c=load('cities.yaml');return next(x for key in ['initial','reference','expansion_candidates'] for x in c[key] if x['id']==id)

@app.command()
def init():
    WAREHOUSE.mkdir(parents=True,exist_ok=True)
    if not (WAREHOUSE/'state.json').exists():save(read_state())
    typer.echo('Initialized local state. No credentials or network needed.')

@sources.command()
def overture(city:str='nyc',release:str|None=None):
    from radar.sources.overture import download,parse
    c=city_config(city);path=download(c,release);rows=parse(path,city);state=read_state()
    state['venues']=[v for v in state['venues'] if v['city_id']!=city or not v.get('overture_id')]+rows
    save(state);typer.echo(f'Loaded {len(rows)} full-service venues from {path}')

@sources.command()
def foursquare(path:Path|None=typer.Argument(None,exists=True,file_okay=True,dir_okay=False,readable=True),city:str='nyc'):
    """Import a local OS Places Parquet extract and merge it with Overture."""
    from radar.sources.foursquare import parse,download
    from radar.venues.conflate import conflate
    path=path or download(city_config(city))
    rows=parse(path,city_config(city));state=read_state()
    state['venues']=conflate(state['venues'],rows)
    save(state);typer.echo(f'Conflated {len(rows)} Foursquare venues for {city}. Rebuild groups, match customers and score before export.')

@sources.command()
def census(year:int=2023):
    from radar.sources.census import collect
    async def run():
        results=[]
        for c in load('cities.yaml')['initial']+load('cities.yaml')['reference']:
            try:results.append(await collect(c,year))
            except Exception as e:typer.echo(f"Unknown market count for {c['id']}: {e}")
        return results
    state=read_state();state['markets']=asyncio.run(run());save(state)

@web.command()
def scan(city:str|None=None,limit:int=100,resume:bool=True):
    from radar.web.fetch import Crawler
    from radar.web.signals import detect
    from radar.web.menu_prices import extract,extract_pdf,eligible_url
    from bs4 import BeautifulSoup
    state=read_state()
    async def run():
        crawler=Crawler();count=0
        try:
            for venue in state['venues']:
                if count>=limit:break
                if not venue.get('website') or city and venue['city_id']!=city or resume and venue.get('scanned'):continue
                pages=await crawler.scan(venue['website']);signals=[];prices=[]
                for page in pages:
                    if page['body'].startswith(b'%PDF'):
                        try:prices.append({**extract_pdf(page['body']),'source_url':page['url']}) if eligible_url(page['url']) else None
                        except Exception:pass
                    else:
                        html=page['body'].decode(errors='replace');signals+=detect(html,page['url'])
                        prices.append({**extract(BeautifulSoup(html,'html.parser').get_text('\n',strip=True)),'source_url':page['url']}) if eligible_url(page['url']) else None
                venue['signals']=list({(s['type'],s['value']):s for s in signals}.values());venue['scanned']=bool(pages)
                venue['menu_price']=next((p for p in prices if p['price_band']),None)
                count+=1;save(state)
                typer.echo(f"{venue['name']}: {len(pages)} pages, {len(signals)} signals")
        finally:await crawler.close()
    asyncio.run(run())

@groups.command('build')
def groups_build():
    from radar.groups.cluster import cluster
    from collections import Counter
    state=read_state();overrides={r['venue_id']:r['group_name'] for r in csv.DictReader((ROOT/'data/overrides/groups.csv').open())}
    result=[]
    for group in cluster(state['venues'],overrides):
        venues=group['venues'];signals=[s for v in venues for s in v.get('signals',[])]
        def vendor(kind):return next((s['value'] for s in signals if s['type']==kind),None)
        city_names=list(dict.fromkeys(city_config(v['city_id'])['name'] for v in venues))
        prices=[v['menu_price']['price_band'] for v in venues if v.get('menu_price')]
        result.append({**group,'venue_rows':venues,'venues':len(venues),'cities':city_names,'city':city_names[0],'pos':vendor('pos'),'loyalty':vendor('loyalty'),'reservations':vendor('reservations'),'competitor':vendor('pay_at_table'),'private_dining':bool(vendor('private_dining')),'large_party':bool(vendor('large_party')),'events':bool(vendor('events')),'brunch':bool(vendor('brunch')),'bar_program':bool(vendor('bar_program')),'price_band':Counter(prices).most_common(1)[0][0] if prices else None,'sit_down_share':sum(v['is_full_service'] for v in venues)/len(venues),'has_website':any(v.get('website') for v in venues),'signals':signals,'lat':venues[0]['lat'],'lng':venues[0]['lng'],'customer_status':'none_found','case_study':None,'proof_reasons':[]})
    state['groups']=result;state['excluded']=[];save(state);typer.echo(f'Built {len(result)} groups')

@customers.command('match')
def customers_match():
    from radar.customers.match import match
    seeds=list(csv.DictReader((SEED/'sunday_customers.csv').open()));state=read_state();eligible=[];excluded=[]
    overrides={r['group_name']:r for r in csv.DictReader((ROOT/'data/overrides/customers.csv').open())}
    for g in state['groups']+state['excluded']:
        status=match({**g,'venues':g.get('venue_rows',[])},seeds,overrides.get(g['name']));g['customer_status']=status['status'];g['customer_match']=status
        (eligible if status['status']=='none_found' else excluded).append(g)
    state['groups']=eligible;state['excluded']=excluded;save(state);typer.echo(f'{len(eligible)} eligible, {len(excluded)} excluded')

@app.command('score')
def scoring():
    from radar.scoring.score import score
    state=read_state()
    for g in state['groups']:
        g.update(score(g,g.get('local_proof',False)))
        from radar.scoring.proof import match_proof
        g['case_study'],g['proof_reasons']=match_proof(g,load('case_studies.json'))
    save(state);typer.echo('Scores updated from scoring.yaml')

@app.command('export')
def export_data(preview:bool=False):
    from radar.export.snapshot import export
    snapshot=export(preview);typer.echo(f"Exported {'ILLUSTRATIVE PREVIEW' if preview else 'REAL, incomplete snapshot'}: {len(snapshot['groups'])} groups")

@app.command()
def cost():
    from radar.budget import total
    typer.echo(f'Conservative reserved spend: ${total():.4f} / $9.00')

@competitors.command('seed')
def competitors_seed():
    typer.echo(f"{len(load('competitors.yaml'))} competitor seeds; URLs unverified until fetched")

@competitors.command('backfill')
def competitors_backfill(competitor:str='toast',months:int=12):
    from radar.competitors.news import collect
    from radar.competitors.dedupe import dedupe
    c=next(c for c in load('competitors.yaml') if c['id']==competitor);events=asyncio.run(collect(c,months));state=read_state();state['events']=dedupe(state['events']+events);save(state)
    typer.echo(f'{len(events)} unclassified events collected. Review before export.')

@cities.command('yield')
def city_yield():
    from radar.export.snapshot import export
    for c in export(False)['cities']:typer.echo(f"{c['name']}: {c['qualified_groups']} qualified groups")

@cities.command('expand')
def expand(next:bool=True):
    from radar.cities.expand import next_city
    state=read_state();cfg=load('cities.yaml');market={m['city_id']:m['full_service_establishments'] for m in state['markets']}
    active=[{**c,'qualified_groups':sum(g.get('qualified',False) and c['name'] in g['cities'] for g in state['groups'])} for c in cfg['initial']]
    result=next_city(active,[{**c,'market_full_service_establishments':market.get(c['id'])} for c in cfg['expansion_candidates']],cfg['rules'],sum(bool(g.get('qualified')) for g in state['groups']))
    if result:
        cfg['initial'].append(result);cfg['expansion_candidates']=[c for c in cfg['expansion_candidates'] if c['id']!=result['id']]
        import yaml
        (SEED/'cities.yaml').write_text(yaml.safe_dump(cfg,sort_keys=False))
        typer.echo(json.dumps(result))
    else:typer.echo('No eligible expansion: threshold met, city limit reached, or candidate Census counts unavailable.')

@evaluation.command('sample')
def eval_sample(n:int=100):
    import random
    state=read_state();rows=[v for v in state['venues'] if v.get('scanned')];sample=random.Random(42).sample(rows,min(n,len(rows)))
    path=ROOT/'data/eval/signal_labels.csv'
    with path.open('w') as f:
        writer=csv.DictWriter(f,fieldnames=['venue_id','website','pos','reservations','private_dining','loyalty','price_band','reviewed']);writer.writeheader()
        writer.writerows({'venue_id':v['id'],'website':v['website'],'reviewed':False} for v in sample)
    typer.echo(f'{len(sample)} rows written for human review: {path}')


@evaluation.command('label')
def eval_label(port:int=8765):
    from radar.eval.label_server import serve
    serve(port)

@evaluation.command('score')
def eval_score():
    from radar.eval.metrics import metrics
    state=read_state();labels=list(csv.DictReader((ROOT/'data/eval/signal_labels.csv').open()))
    result=metrics(state['venues'],labels)
    state['eval']=result if result['n_reviewed'] else None;save(state)
    typer.echo(json.dumps(result,indent=2))


@app.command('outreach')
def make_outreach(top:int=60,per_city:int=10,dry_run:bool=False):
    from radar.generation import outreach
    state=read_state();result=outreach(state,top,per_city,dry_run)
    if not dry_run:save(state)
    typer.echo(json.dumps(result,indent=2))

@digest_app.command('build')
def make_digests(all:bool=True,dry_run:bool=False):
    from radar.generation import digests
    state=read_state();result=digests(state,dry_run)
    if not dry_run:save(state)
    typer.echo(json.dumps(result,indent=2))

@ask_app.command('build')
def make_ask(dry_run:bool=False):
    from radar.generation import ask
    state=read_state();result=ask(state,dry_run)
    if not dry_run:save(state)
    typer.echo(json.dumps(result,indent=2))


@ask_app.command('review')
def review_ask():
    state=read_state();questions=state.get('ask_generated',[])
    if not questions:typer.echo('No generated questions to review.');return
    for q in questions:
        typer.echo(q['question']+'\n'+q['sql'])
        q['reviewed']=typer.confirm('Approve this query and explanation for static export?',default=False)
        save(state)
    typer.echo('Export uses the generated library only after every question is approved.')

@entrant_app.command('review')
def review_entrants():
    from radar.competitors.entrants import apply_approvals
    import yaml
    state=read_state();overrides=yaml.safe_load((ROOT/'data/overrides/entrants.yaml').read_text()) or {}
    state['entrants']=apply_approvals(state.get('entrants',[]),overrides);save(state)
    typer.echo(f"{sum(e['status']=='approved' for e in state['entrants'])} approved entrants")


@classify_app.command('events')
def classify_events(dry_run:bool=False,batch_id:str|None=None):
    from radar.competitors.classify import classify
    state=read_state();result=classify(state,dry_run,batch_id)
    if not dry_run:save(state)
    typer.echo(json.dumps(result,indent=2))

@app.command('validate')
def validate_state():
    state=read_state();errors=[]
    for g in state.get('groups',[]):
        if g.get('qualified') and g.get('customer_status')!='none_found':errors.append(g['name']+': excluded customer in shortlist')
        if g.get('qualified') and not g.get('signals'):errors.append(g['name']+': qualified without website evidence')
        for signal in g.get('signals',[]):
            if len(signal['snippet'].split())>20:errors.append(g['name']+': snippet too long')
            if not signal.get('url'):errors.append(g['name']+': missing evidence URL')
    if errors:
        typer.echo('\n'.join(errors));raise typer.Exit(1)
    typer.echo('State validation passed. Human accuracy review is still required.')

@web.command('scan-domains')
def scan_domains(min_venues:int=3,limit:int=0):
    from radar.web.bulk import scan_domains as collect_domains
    typer.echo(json.dumps(asyncio.run(collect_domains(min_venues,limit)),indent=2))

@groups.command('prepare')
def prepare_groups():
    import runpy
    runpy.run_path(str(ROOT/'scripts/prepare_snapshot.py'),run_name='__main__')

@entrant_app.command('scan')
def scan_entrants(dry_run:bool=False):
    from radar.competitors.discovery import collect,extract
    result=extract(asyncio.run(collect()),dry_run)
    if not dry_run:
        state=read_state();old={e['id']:e for e in state.get('entrants',[])}
        for e in result['candidates']:old.setdefault(e['id'],e)
        state['entrants']=list(old.values());save(state)
    typer.echo(json.dumps(result,indent=2))

@app.command('all')
def all_steps(dry_run:bool=False):
    from radar.workflow import run
    typer.echo(json.dumps(run(dry_run),indent=2))

if __name__=='__main__':app()

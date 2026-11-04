"""Apply completed source evidence, preserve collected news, and build compact honest snapshot state."""
import json,re,csv
from collections import Counter
from radar.config import RAW,WAREHOUSE,ROOT,load
from radar.cli import read_state,save
from radar.web.bulk import QSR,DIRECTORIES
from radar.groups.cluster import cluster,domain,GENERIC
from radar.customers.match import match
from radar.scoring.score import score
from radar.scoring.proof import match_proof
from radar.eval.metrics import backtest

s=read_state();scans={}
for path in (RAW/'scans').glob('*.json'):
 if path.name.startswith('_'):continue
 scan=json.loads(path.read_text());scans[scan['domain']]=scan
for v in s['venues']:
 d=domain(v.get('website',''));v['website_domain']=d
 if d in QSR:v['is_full_service']=False;v['full_service_reason']='Known national quick-service website'
 if d in scans and (scans[d].get('pages') or not v.get('scanned')):
  scan=scans[d];v['scan_attempted']=True;v['scanned']=bool(scan.get('pages'));v['signals']=scan.get('signals',[]);v['menu_price']=scan.get('menu_price');v['group_evidence']=scan.get('group_evidence','');v['scan_scope']='shared_domain_website'
# Existing successful first-pass scans remain useful if the later root URL is unavailable.
active_ids={c['id'] for c in load('cities.yaml')['initial']};city_names={c['id']:c['name'] for c in load('cities.yaml')['initial']+load('cities.yaml')['reference']}
rows=[v for v in s['venues'] if v.get('is_full_service') and v.get('scanned') and v.get('website_domain') not in GENERIC|DIRECTORIES|QSR]
overrides={r['venue_id']:r['group_name'] for r in csv.DictReader((ROOT/'data/overrides/groups.csv').open())}
seeds=list(csv.DictReader((ROOT/'data/seed/sunday_customers.csv').open()));customer_overrides={r['group_name']:r for r in csv.DictReader((ROOT/'data/overrides/customers.csv').open())}
groups=[];excluded=[];reference=[]
for raw in cluster(rows,overrides):
 all_rows=raw['venues']
 if raw['method']=='domain' and raw.get('domain') in scans:
  title=(scans[raw['domain']].get('title') or '').strip()
  title=re.split(r' \| | – | — | - ',title)[0].strip()
  if title and 2<len(title)<65 and len(title.split())<=8 and title.lower() not in {'home','homepage','welcome','official website','menu','locations'}:
   raw['name']=title
 customer=match(raw,seeds,customer_overrides.get(raw['name']));venue_rows=[v for v in all_rows if v['city_id'] in active_ids]
 signals=list({(x['type'],x['value'],x.get('url')):x for v in all_rows for x in v.get('signals',[])}.values())
 def value(kind):return next((x['value'] for x in signals if x['type']==kind),None)
 measured=[v['menu_price'] for v in all_rows if v.get('menu_price') and v['menu_price'].get('price_band')]
 cities=list(dict.fromkeys(city_names[v['city_id']] for v in (venue_rows or all_rows)))
 g={**raw,'venue_rows':venue_rows or all_rows,'venues':len(venue_rows or all_rows),'cities':cities,'city':cities[0],'pos':value('pos'),'loyalty':value('loyalty'),'reservations':value('reservations'),'competitor':value('pay_at_table'),'private_dining':bool(value('private_dining')),'large_party':bool(value('large_party')),'events':bool(value('events')),'brunch':bool(value('brunch')),'bar_program':bool(value('bar_program')),'price_band':Counter(p['price_band'] for p in measured).most_common(1)[0][0] if measured else None,'median_main_price':measured[0]['median_main_price'] if measured else None,'menu_price_source':measured[0]['source_url'] if measured else None,'sit_down_share':sum(v['is_full_service'] for v in all_rows)/len(all_rows),'has_website':True,'signals':signals,'lat':(venue_rows or all_rows)[0]['lat'],'lng':(venue_rows or all_rows)[0]['lng'],'customer_status':customer['status'],'customer_match':customer}
 g['case_study'],g['proof_reasons']=match_proof(g,load('case_studies.json'))
 if customer['status']!='none_found':excluded.append(g)
 elif venue_rows:groups.append(g)
 else:reference.append(g)
proof_cities={city for g in excluded if g['customer_status']=='confirmed' for city in g['cities']}
for g in groups:
 g['local_proof']=bool(set(g['cities'])&proof_cities);g.update(score(g,g['local_proof']))
# The backtest uses observed in-scope venues, with no sunday-link features.
all_fit=[score({**g,'customer_status':'none_found'})['fit'] for g in groups+excluded+reference]
customer_fit=[score({**g,'customer_status':'none_found'})['fit'] for g in excluded if g['customer_status']=='confirmed']
s['backtest']={**backtest(customer_fit,all_fit),'scope':'scanned groups only; source coverage affects observed group size','target_met':None,'weights_tuned':False}
s['groups']=groups;s['excluded']=excluded;s['reference_groups']=reference
attempted=[v for v in s['venues'] if v.get('scan_attempted')];fetched=[v for v in attempted if v.get('scanned')]
s['collection']={'mode':'multi_venue_domain_scan','domains_attempted':len(scans),'domains_fetched':sum(bool(r.get('pages')) for r in scans.values()),'venues_with_website':sum(bool(v.get('website')) for v in s['venues']),'venues_scan_attempted':len(attempted),'venues_fetched':len(fetched),'scope':'First-party domains representing at least three observed venues; website signals are group-level evidence','complete':False,'source_runs':s.get('source_runs',{})}
# Persist the full local state; export strips raw website text and redundant venue signals.
save(s)
print('Prepared snapshot:',len(groups),'prospect groups;',sum(g['qualified'] for g in groups),'qualified;',len(excluded),'customer exclusions',flush=True)
print('Website collection:',{k:v for k,v in s['collection'].items() if k!='source_runs'},flush=True)
print('Backtest:',s['backtest'],flush=True)

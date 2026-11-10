"""Classify discovered news with a printed dry-run and resumable local checkpoints.

This is automated source-linked classification, not an independent human review.
"""
import argparse,json,re,hashlib
from concurrent.futures import ThreadPoolExecutor,as_completed
from radar.cli import read_state,save
from radar.config import RAW,ROOT
from radar.generation import request,EventClass
from radar.competitors.classify import EventBatch,ClassifiedEvent
from radar.competitors.dedupe import dedupe,canonical
from radar.competitors.backfill import article_metadata,noise_reason
from urllib.parse import urlsplit

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--run',action='store_true');args=parser.parse_args()
    directory=RAW/'competitors';state=read_state()
    candidates=json.loads((directory/'backfill_candidates.json').read_text())
    supplemental=ROOT/'data/overrides/news_backfill.json'
    if supplemental.exists():candidates+=json.loads(supplemental.read_text())['events']
    for event in candidates:
        cache=RAW/'http'/hashlib.sha256(event['url'].encode()).hexdigest()
        if cache.exists():
            meta=article_metadata(cache.read_bytes(),{'title':event['title'],'date':event['event_date']})
            if meta.get('reason'):event['quarantined']=meta['reason']
            else:event.update(title=meta['title'],routine_bugfix=meta.get('routine_bugfix',False))
        if event['competitor_id']=='olo' and urlsplit(event['url']).netloc!='www.olo.com':
            event.update(publisher=urlsplit(event['url']).netloc,source_kind='news')
            event['title']=re.sub(r'^(ARTICLE|PRESS RELEASE)\s+','',event['title'])
            event['title']=re.sub(r'\s+(Food on Demand|QSR Magazine|FSR Magazine|CNN|New York Times|Inc\.)\s*\|.*$','',event['title'])
    candidates=[e for e in candidates if not e.get('quarantined')]
    source_index={canonical(e['url']):e for e in candidates}
    existing={canonical(e['url']):e for e in state.get('events',[]) if e.get('reviewed')}
    candidates=[e for e in dedupe(candidates) if canonical(e['url']) not in existing]
    history=directory/'backfill_classifications.json'
    reviewed=json.loads(history.read_text()) if history.exists() else {}
    pending=[e for e in candidates if e['id'] not in reviewed and not noise_reason(e)]
    batches=[pending[i:i+10] for i in range(0,len(pending),10)]
    instruction=('Classify each supplied item exactly once, preserving IDs. Retain dated company announcements about restaurant technology, payments, products, customers, integrations, acquisitions, funding and market expansion. '
                 'Reject evergreen advice, how-to tutorials, generic opinion, stock/earnings news, awards-only stories, and unrelated retail/golf/aviation products. '
                 'Minor bug fixes, translation-only repeats, canary previews repeating a general release and duplicate announcements are noise. '
                 'For major product releases, summarise the actual restaurant features rather than version numbers. '
                 'A company-owned index verifies only its listed title and date if article_fetched is false; do not infer details. '
                 'Importance: 5 core checkout launch or funding; 4 major product/partnership/market move; 3 substantive update; 2 minor. Summary <=30 words; implication <=25 words, phrased as a potential consideration, never a proven effect. '
                 'Source dates are immutable. Return every input event_id even when irrelevant.')
    def inputs(batch):return {'instructions':instruction,'events':[{k:e.get(k) for k in ['id','competitor_id','event_date','title','url','raw_excerpt','article_fetched']} for e in batch]}
    estimates=[request('competitor news review',inputs(b),EventBatch,'fast',4000,True) for b in batches]
    fallbacks=[request('single competitor news review',inputs([e]),EventClass,'fast',700,True) for e in pending]
    print('Dry-run:',len(pending),'items;',len(batches),'requests; batch maximum USD',round(sum(e['estimated_usd'] for e in estimates),4),'including worst-case individual fallbacks USD',round(sum(e['estimated_usd'] for e in estimates+fallbacks),4),flush=True)
    if not args.run:return
    def classify(batch):
        result=EventBatch.model_validate(request('competitor news review',inputs(batch),EventBatch,'fast',4000,False))
        ids={e['id'] for e in batch}
        valid={d.event_id:d for d in result.events if d.event_id in ids and sum(x.event_id==d.event_id for x in result.events)==1}
        # A malformed batch cannot silently omit items. Review missing IDs with a
        # scalar schema, attaching only the known input ID locally.
        for event in batch:
            if event['id'] not in valid:
                scalar=EventClass.model_validate(request('single competitor news review',inputs([event]),EventClass,'fast',700,False))
                valid[event['id']]=ClassifiedEvent(event_id=event['id'],**scalar.model_dump())
        return list(valid.values())
    with ThreadPoolExecutor(max_workers=3) as pool:
        futures=[pool.submit(classify,b) for b in batches]
        for future in as_completed(futures):
            for d in future.result():reviewed[d.event_id]=d.model_dump()
            history.write_text(json.dumps(reviewed,indent=2))
            print('Classified',len(reviewed),flush=True)
    accepted=[];decisions=[]
    for e in candidates:
        d=reviewed.get(e['id'])
        safe=d and d['relevant'] and not d['about_sunday_fees'] and 1<=d['importance']<=5 and len(d['summary'].split())<=30 and len(d['so_what_for_sunday'].split())<=25 and not re.search(r'\b(fees?|lawsuit)\b',d['summary']+' '+d['so_what_for_sunday'],re.I)
        decisions.append({'id':e['id'],'competitor_id':e['competitor_id'],'url':e['url'],'accepted':bool(safe)})
        if safe:accepted.append({**e,**{k:d[k] for k in ['summary','so_what_for_sunday','event_type','importance']},'reviewed':True,'review_method':'source-linked automated classification'})
    report=json.loads((directory/'backfill_report.json').read_text())
    retained=[];editorial=[]
    for e in dedupe(list(existing.values())+accepted):
        source=source_index.get(canonical(e['url']))
        if source:
            e.update({k:source[k] for k in ['title','routine_bugfix','publisher','source_kind'] if k in source})
        reason=noise_reason(e)
        if not report['window_start']<=e['event_date']<=report['as_of']:reason='outside-window'
        if reason:editorial.append({'id':e['id'],'competitor_id':e['competitor_id'],'url':e['url'],'reason':reason})
        else:retained.append(e)
    state['events']=retained
    (directory/'backfill_editorial_exclusions.json').write_text(json.dumps(editorial,indent=2))
    report['complete']=False
    report['scope_note']='All 13 companies checked; accessible archives and source-linked supplements. Access restrictions and missing dates prevent a claim of exhaustive coverage.'
    for cid,company in report['companies'].items():
        company['published_events']=sum(e['competitor_id']==cid for e in state['events'])
        company['accepted_in_this_review']=sum(e['competitor_id']==cid and not noise_reason(e) for e in accepted)
        company.pop('new_accepted',None)
    state.setdefault('competitor_collection',{})['backfill']=report
    save(state)
    (directory/'backfill_review_decisions.json').write_text(json.dumps(decisions,indent=2))
    print('Classification-accepted candidates before final exclusions/deduplication:',len(accepted),'retained published:',len(state['events']),flush=True)

if __name__=='__main__':main()

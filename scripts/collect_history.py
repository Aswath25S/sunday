"""One-time, rate-limited 12-month RSS backfill; output stays local until classified."""
import asyncio,calendar,json,hashlib,re
from datetime import date,datetime,timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urlencode
from email.utils import parsedate_to_datetime
import feedparser
from radar.config import RAW,load
from radar.web.fetch import Crawler
from radar.competitors.dedupe import dedupe

async def main():
    out=RAW/'competitors';out.mkdir(parents=True,exist_ok=True)
    crawler=Crawler();today=datetime.now(ZoneInfo('America/New_York')).date();events=[];attempts=0;fetched=0
    try:
        for c in load('competitors.yaml'):
            for offset in range(12):
                m=today.year*12+today.month-1-offset;y,mi=divmod(m,12);start=date(y,mi+1,1)
                ny,nm=divmod(m+1,12);end=min(today+timedelta(days=1),date(ny,nm+1,1))
                query=f'"{c["name"]}" (restaurant OR payments OR hospitality) after:{start} before:{end}'
                url='https://news.google.com/rss/search?'+urlencode({'q':query,'hl':'en-US','gl':'US','ceid':'US:en'})
                body=await crawler.fetch(url);attempts+=1
                if body:
                    fetched+=1
                    for entry in feedparser.parse(body).entries:
                        title=entry.get('title','')
                        if re.search(r'\b(stock price|share price|lawsuit|fees?)\b',title,re.I):continue
                        aliases=[c['name'].lower()]+({'meandu':['me&u','mr yum'],'shift4':['shift4','skytab'],'square':['square','block']}.get(c['id'],[]))
                        if not any(n in title.lower() for n in aliases):continue
                        if not entry.get('published'):continue
                        day=parsedate_to_datetime(entry['published']).date().isoformat()
                        if day>str(today) or day<str(today-timedelta(days=366)):continue
                        events.append({'id':hashlib.sha256(entry.link.encode()).hexdigest()[:16],'competitor_id':c['id'],'event_date':day,'url':entry.link,'title':title,'publisher':entry.get('source',{}).get('title','Google News'),'source_kind':'rss','summary':None,'importance':None,'event_type':'unclassified','reviewed':False})
            (out/'news_candidates.json').write_text(json.dumps(dedupe(events),indent=2))
            print('News backfill',c['name'],'events',len(events),'RSS fetched',fetched,'/',attempts,flush=True)
    finally:await crawler.close()
    report={'start_date':str(today-timedelta(days=365)),'end_date':str(today),'queries_attempted':attempts,'feeds_fetched':fetched,'events':len(dedupe(events)),'complete':fetched==attempts}
    (out/'news_report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
if __name__=='__main__':asyncio.run(main())

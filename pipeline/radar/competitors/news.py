import calendar, hashlib
from datetime import date
from urllib.parse import urlencode
from email.utils import parsedate_to_datetime
import feedparser
from radar.web.fetch import Crawler

async def collect(competitor:dict, months:int=12)->list[dict]:
    today=date.today();crawler=Crawler();events=[]
    try:
        for offset in range(months):
            m=today.year*12+today.month-1-offset;y,mi=divmod(m,12);month=mi+1
            start=date(y,month,1);end=date(y,month,calendar.monthrange(y,month)[1])
            query=f'"{competitor["name"]}" (restaurant OR payments) after:{start} before:{end}'
            url='https://news.google.com/rss/search?'+urlencode(dict(q=query,hl='en-US',gl='US',ceid='US:en'))
            body=await crawler.fetch(url)
            if not body: continue
            for entry in feedparser.parse(body).entries:
                title=entry.get('title','')
                if any(w in title.lower() for w in ('stock price','share price','lawsuit','fee')):continue
                if competitor['name'].lower() not in title.lower():continue
                event_date=parsedate_to_datetime(entry['published']).date().isoformat() if entry.get('published') else None
                if not event_date: continue
                events.append(dict(id=hashlib.sha256(entry.link.encode()).hexdigest()[:16],competitor_id=competitor['id'],event_date=event_date,url=entry.link,title=title,publisher=entry.get('source',{}).get('title','Google News'),source_kind='rss',summary=None,importance=None,event_type='unclassified',reviewed=False))
    finally: await crawler.close()
    return events

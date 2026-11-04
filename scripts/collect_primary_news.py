"""Collect primary-source news metadata without storing full article text."""
import asyncio,re,json,hashlib
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urljoin,urlparse
from bs4 import BeautifulSoup
from radar.config import RAW,load
from radar.web.fetch import Crawler
from radar.competitors.dedupe import dedupe

SOURCES={'toast':'https://pos.toasttab.com/news','square':'https://squareup.com/us/en/press','lightspeed':'https://www.lightspeedhq.com/news/','meandu':'https://www.meandu.com/resources','clover':'https://blog.clover.com/','ncr-voyix':'https://www.ncrvoyix.com/newsroom','spoton':'https://www.spoton.com/blog/','shift4':'https://www.shift4.com/press-releases','olo':'https://www.olo.com/newsroom','qodeup':'https://qodeup.com/','upngo':'https://www.upngo.com/','eats365':'https://www.eats365pos.com/us/blog','qu':'https://www.qubeyond.com/news/'}

def parse_date(raw):
    m=re.search(r'\b(20\d{2})-(\d{2})-(\d{2})',raw)
    if m:
        try:return datetime.strptime(m[0],'%Y-%m-%d').date().isoformat()
        except ValueError:pass
    m=re.search(r'\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2}),?\s+(20\d{2})',raw,re.I)
    if m:
        for pattern in ['%B %d %Y','%b %d %Y']:
            try:return datetime.strptime(' '.join(m.groups()),pattern).date().isoformat()
            except ValueError:pass
    return None

async def main():
    crawler=Crawler();events=[];reports=[];today=datetime.now(ZoneInfo('America/New_York')).date();out=RAW/'competitors';out.mkdir(parents=True,exist_ok=True)
    async def source(cid,url):
        body=await crawler.fetch(url)
        if not body:reports.append({'id':cid,'fetched':False,'events':0});print('Newsroom unavailable',cid,flush=True);return
        soup=BeautifulSoup(body,'html.parser');links={}
        for a in soup.select('a[href]'):
            href=urljoin(url,a['href']).split('#')[0];parsed=urlparse(href)
            if parsed.netloc!=urlparse(url).netloc or href.rstrip('/')==url.rstrip('/'):continue
            if not re.search(r'/news/|/press/|/press-release|/blog/|/resources/',parsed.path):continue
            title=a.get_text(' ',strip=True)
            if len(title.split())<3:continue
            surrounding=a.parent.get_text(' ',strip=True) if a.parent else title
            links[href]={'title':title[:240],'date':parse_date(surrounding)}
        count=0
        for href,hint in list(links.items())[:65]:
            page=await crawler.fetch(href,cache_enabled=False)
            if not page:continue
            doc=BeautifulSoup(page,'html.parser');h=doc.find('meta',property='og:title');title=h.get('content') if h else doc.h1.get_text(' ',strip=True) if doc.h1 else hint['title']
            if re.search(r'\b(fees?|lawsuit|appoint|appointed|CEO|CFO|chief executive|stock|earnings|financial results)\b',title,re.I):continue
            when=doc.find('meta',property='article:published_time') or doc.find('meta',attrs={'name':'date'})
            day=parse_date(str(when.get('content',''))) if when else None
            if not day:
                for script in doc.find_all('script',type='application/ld+json'):
                    m=re.search(r'"datePublished"\s*:\s*"([^"]+)"',script.get_text())
                    if m:day=parse_date(m[1]);break
            if not day:
                main=doc.find('main') or doc;day=parse_date(main.get_text(' ',strip=True)[:8000]) or hint['date']
            if not day or not str(today-timedelta(days=365))<=day<=str(today):continue
            meta=doc.find('meta',attrs={'name':'description'});excerpt=(meta.get('content') or '')[:300] if meta else ''
            events.append({'id':hashlib.sha256(href.encode()).hexdigest()[:16],'competitor_id':cid,'event_date':day,'url':href,'title':title,'publisher':next(c['name'] for c in load('competitors.yaml') if c['id']==cid)+' newsroom','source_kind':'newsroom','raw_excerpt':excerpt,'summary':None,'importance':None,'event_type':'unclassified','reviewed':False})
            count+=1
            (out/'primary_candidates.json').write_text(json.dumps(dedupe(events),indent=2))
        reports.append({'id':cid,'fetched':True,'candidate_links':len(links),'events':count});print('Primary news',cid,'events',count,flush=True)
    try:await asyncio.gather(*(source(cid,url) for cid,url in SOURCES.items()))
    finally:await crawler.close()
    (out/'primary_report.json').write_text(json.dumps(reports,indent=2));print('Primary-source events:',len(dedupe(events)),flush=True)
if __name__=='__main__':asyncio.run(main())

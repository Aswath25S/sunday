"""Resumable domain scans, grouped to avoid crawling one shared site per venue."""
import asyncio,json,re,time
from collections import defaultdict
from datetime import datetime,timezone
from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from radar.config import RAW,WAREHOUSE
from radar.groups.cluster import domain,GENERIC
from radar.web.fetch import Crawler
from radar.web.signals import detect
from radar.web.menu_prices import extract,extract_pdf,eligible_url

DIRECTORIES={'eater.com','timeout.com','thrillist.com','theinfatuation.com','nytimes.com','opendining.net','restaurantclicks.com','top-rated.online','restaurantpages.info','ritzcarlton.com','marriott.com','hilton.com','hyatt.com','loewshotels.com','fourseasons.com','fairmont.com','ihg.com','omnihotels.com','mandarinoriental.com','dinehere.us','edan.io','bit.ly','mapquest.com','resy.com','poi.place','menuism.com','negocio.site','eat24hour.com','getsauce.com','weebly.com','order.store','bizapedia.com','restaurant-facilities.com','clover.com','nydailynews.com','wix.com','blogspot.com','wordpress.com','qmenu.us','tiktok.com','yellowpages.com','olo.com','cafesplanet.com','eventbrite.com','menupix.com','menutoeat.com','allmenus.com','zmenu.com','singleplatform.com','delivery.com','twitter.com','seamless.com','yext.com','restaurantguru.com','trip.com','restaurantji.com','foursquare.com','menustar.com','usdirectory.com','chamberofcommerce.com','yahoo.com','placeweb.site','goo.gl','youtube.com','keeq.io','jany.io','mybistro.online','cortera.com','orders.co','restaurant.com'}
QSR={'dominos.com','chipotle.com','pizzahut.com','littlecaesars.com','wingstop.com','burgerking.com','papajohns.com','sweetgreen.com','pandaexpress.com','kfc.com','shakeshack.com','popeyes.com','fiveguys.com','justsalad.com','krispykrunchy.com','cava.com','elpolloloco.com','yoshinoyaamerica.com','sbarro.com','blazepizza.com','mcdonalds.com','wholefoodsmarket.com','campero.com','sonicdrivein.com','diginn.com','eatnaya.com','getreef.com','kennedyfriedchicken.com','dunkindonuts.com','subway.com','starbucks.com','tacobell.com','wendys.com','chick-fil-a.com','panerabread.com','qdoba.com','tacobueno.com','raisingcanes.com','jerseymikes.com','jimmyjohns.com','firehousesubs.com','whataburger.com','in-n-out.com'}
GENERIC.update(DIRECTORIES)

async def scan_domains(min_venues:int=3,limit:int=0)->dict:
    state=json.loads((WAREHOUSE/'state.json').read_text());buckets=defaultdict(list)
    for v in state['venues']:
        d=domain(v.get('website',''))
        if d and d not in GENERIC|QSR:buckets[d].append(v)
    targets=[(d,rows) for d,rows in buckets.items() if len(rows)>=min_venues]
    targets.sort(key=lambda item:(-len(item[1]),item[0]))
    if limit:targets=targets[:limit]
    out=RAW/'scans';out.mkdir(parents=True,exist_ok=True)
    crawler=Crawler();sem=asyncio.Semaphore(16);completed=0;success=0;started=time.monotonic()
    async def scan(d,rows):
        nonlocal completed,success
        target=out/(d+'.json')
        if target.exists():
            completed+=1;success+=bool(json.loads(target.read_text()).get('pages'));return
        async with sem:
            # Prefer the shortest observed URL, preserving the actual source host.
            urls=sorted({v['website'] for v in rows},key=lambda u:(len(urlparse(u).path),len(u)))
            url=urls[0];signals=[];prices=[];text_parts=[];title=None
            try:
                pages=await crawler.scan(url)
                for p in pages:
                    if p['body'].startswith(b'%PDF'):
                        if eligible_url(p['url']):
                            try:prices.append({**extract_pdf(p['body']),'source_url':p['url']})
                            except Exception:pass
                        continue
                    html=p['body'].decode(errors='replace');soup=BeautifulSoup(html,'html.parser')
                    if not title:
                        og=soup.find('meta',property='og:site_name');title=og.get('content') if og else (soup.title.get_text(' ',strip=True) if soup.title else None)
                    signals.extend(detect(html,p['url']))
                    for t in soup(['script','style','noscript']):t.decompose()
                    text=soup.get_text('\n',strip=True)
                    text_parts.append(text)
                    if eligible_url(p['url']):prices.append({**extract(text),'source_url':p['url']})
                record={'domain':d,'url':url,'title':title,'pages':[p['url'] for p in pages],'signals':list({(s['type'],s['value']):s for s in signals}.values()),'menu_price':next((p for p in prices if p['price_band']),None),'group_evidence':' '.join(' '.join(text.split()[-250:]) for text in text_parts)[:6000],'fetched_at':datetime.now(timezone.utc).isoformat(),'scope':'shared_domain','error':None}
            except Exception as e:record={'domain':d,'url':url,'pages':[],'signals':[],'error':type(e).__name__}
            temp=target.with_suffix('.tmp');temp.write_text(json.dumps(record));temp.replace(target)
            completed+=1;success+=bool(record['pages'])
            if completed%25==0 or completed==len(targets):print(f'Domain scan {completed}/{len(targets)}; fetched {success}; HTTP requests {crawler.requests}; elapsed {int(time.monotonic()-started)}s',flush=True)
    try:await asyncio.gather(*(scan(d,rows) for d,rows in targets))
    finally:await crawler.close()
    report={'domains_attempted':len(targets),'domains_fetched':success,'http_requests':crawler.requests,'min_venues':min_venues,'all_website_domains':len(buckets),'scope':'multi-venue domains','completed':True,'started_elapsed_seconds':int(time.monotonic()-started)}
    (out/'_report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True);return report

if __name__=='__main__':asyncio.run(scan_domains())

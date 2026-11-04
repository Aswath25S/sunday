"""Bounded, reproducible live sample. Does not claim complete city coverage."""
import asyncio, json
from collections import Counter
from bs4 import BeautifulSoup
from radar.cli import read_state,save
from radar.groups.cluster import domain
from radar.web.fetch import Crawler
from radar.web.signals import detect
from radar.web.menu_prices import extract,extract_pdf,eligible_url
TARGETS={'nyc':['friedmansrestaurant.com','piopio.com','patinagroup.com','madforchicken.com'],'miami':['bairesgrill.com','ceviche105.com','casablancaseafood.com','salumeria104.com'],'dallas':['mesero.net','pennepomodoro.com','rexsseafood.com','buzzbrews.com'],'la':['jinyaramenbar.com','louises.com','handrollbar.com','gyu-kaku.com'],'chicago':['lettuce.com','fourcorners.com','bokagrp.com','hogsalt.com']}
async def main():
    state=read_state();crawler=Crawler();results=[];sem=asyncio.Semaphore(8)
    async def scan(d):
        async with sem:
            matching=[v for v in state['venues'] if domain(v.get('website',''))==d]
            if not matching:return
            site='https://'+d+'/'
            pages=await crawler.scan(site);signals=[];prices=[]
            for p in pages:
                if p['body'].startswith(b'%PDF'):
                    try:prices.append({**extract_pdf(p['body']),'source_url':p['url']}) if eligible_url(p['url']) else None
                    except Exception:pass
                else:
                    html=p['body'].decode(errors='replace');signals+=detect(html,p['url']);prices.append({**extract(BeautifulSoup(html,'html.parser').get_text('\n',strip=True)),'source_url':p['url']}) if eligible_url(p['url']) else None
            signals=list({(s['type'],s['value']):s for s in signals}.values())
            for v in matching:
                v['signals']=signals;v['scanned']=bool(pages);v['scan_scope']='shared_domain_website';v['menu_price']=next((p for p in prices if p['price_band']),None)
            results.append(dict(domain=d,venues=len(matching),pages=len(pages),signals=len(signals)))
            print(d,len(matching),len(pages),len(signals),flush=True)
    try:await asyncio.gather(*(scan(d) for domains in TARGETS.values() for d in domains))
    finally:await crawler.close()
    state['collection']={'mode':'bounded_domain_sample','targets':TARGETS,'results':results,'http_requests':crawler.requests,'complete':False};save(state)
if __name__=='__main__':asyncio.run(main())

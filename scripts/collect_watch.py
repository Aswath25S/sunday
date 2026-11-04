"""Discover public careers boards and collect source-linked current roles."""
import asyncio,json,re
from urllib.parse import urljoin,urlparse,parse_qs
import httpx
from bs4 import BeautifulSoup
from radar.config import RAW,load
from radar.web.fetch import Crawler

async def main():
    crawler=Crawler();results={};out=RAW/'competitors/watch.json'
    async with httpx.AsyncClient(timeout=20,headers={'User-Agent':'TableRadarBot/1.0'}) as client:
        async def company(c):
            url=c['website'];body=await crawler.fetch(url);r={'website_verified':bool(body),'jobs':[],'job_sources':[],'page_changes':[],'history_status':'No verified historical snapshot available'}
            if not body:results[c['id']]=r;return
            doc=BeautifulSoup(body,'html.parser');links=[urljoin(url,a['href']) for a in doc.select('a[href]')]
            # Follow a small number of first-party careers links to discover the actual ATS slug.
            careers=[link for link in links if urlparse(link).netloc==urlparse(url).netloc and re.search('career|jobs',link,re.I)]
            for link in list(dict.fromkeys(careers))[:2]:
                page=await crawler.fetch(link)
                if page:links.extend(urljoin(link,a['href']) for a in BeautifulSoup(page,'html.parser').select('a[href]'))
            endpoints=[]
            for link in links:
                p=urlparse(link);parts=[x for x in p.path.split('/') if x]
                if p.hostname and 'greenhouse.io' in p.hostname and parts:
                    slug=parse_qs(p.query).get('for',[parts[0]])[0]
                    if re.fullmatch('[A-Za-z0-9_-]+',slug):endpoints.append(('greenhouse',f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs',link))
                if p.hostname=='jobs.lever.co' and parts:endpoints.append(('lever',f'https://api.lever.co/v0/postings/{parts[0]}?mode=json',link))
                if p.hostname=='jobs.ashbyhq.com' and parts:endpoints.append(('ashby',f'https://api.ashbyhq.com/posting-api/job-board/{parts[0]}',link))
            for kind,endpoint,source in list(dict.fromkeys(endpoints))[:2]:
                try:
                    response=await client.get(endpoint);response.raise_for_status();data=response.json();jobs=data if isinstance(data,list) else data.get('jobs',[]);r['job_sources'].append(source)
                    for job in jobs:
                        title=job.get('title',job.get('text',''))
                        if not re.search(r'payments|pay.at.table|mobile|hospitality|restaurant|international|\bAI\b',title,re.I):continue
                        r['jobs'].append({'title':title,'url':job.get('absolute_url',job.get('hostedUrl',job.get('jobUrl',source))),'source_url':source,'interpretation':'Current open role; not proof of a new team or expansion'})
                except Exception:pass
            r['jobs']=r['jobs'][:12];results[c['id']]=r;print('Watch',c['name'],'relevant roles',len(r['jobs']),flush=True)
        try:await asyncio.gather(*(company(c) for c in load('competitors.yaml')))
        finally:await crawler.close()
    out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(results,indent=2));print('Watch metadata saved for',len(results),'companies',flush=True)
if __name__=='__main__':asyncio.run(main())

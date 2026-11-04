from radar.web.fetch import Crawler
import json
async def collect(kind:str,company:str)->list[dict]:
    urls={'greenhouse':f'https://boards-api.greenhouse.io/v1/boards/{company}/jobs','lever':f'https://api.lever.co/v0/postings/{company}?mode=json','ashby':f'https://api.ashbyhq.com/posting-api/job-board/{company}'}
    if kind not in urls:raise ValueError('Unsupported job board')
    crawler=Crawler()
    try:
        body=await crawler.fetch(urls[kind])
        if not body:return []
        data=json.loads(body);rows=data if isinstance(data,list) else data.get('jobs',[])
        return [{'title':r.get('title',r.get('text','')),'url':r.get('absolute_url',r.get('hostedUrl',r.get('jobUrl'))),'source_url':urls[kind]} for r in rows]
    finally:await crawler.close()

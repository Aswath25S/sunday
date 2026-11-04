"""Public CDX adapter. Snapshots stay local and source-linked."""
from radar.web.fetch import Crawler
from urllib.parse import urlencode
import json
async def snapshots(url:str,start_year:int)->list[dict]:
    crawler=Crawler()
    try:
        query=urlencode({'url':url,'output':'json','from':str(start_year),'collapse':'timestamp:6','filter':'statuscode:200','fl':'timestamp,original'})
        body=await crawler.fetch('https://web.archive.org/cdx/search/cdx?'+query)
        if not body:return []
        rows=json.loads(body)
        return [{'captured_at':row[0],'original':row[1],'url':f'https://web.archive.org/web/{row[0]}id_/{row[1]}'} for row in rows[1:]]
    finally:await crawler.close()

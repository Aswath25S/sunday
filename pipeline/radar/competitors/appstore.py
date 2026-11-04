from radar.web.fetch import Crawler
import json
from urllib.parse import urlencode
async def lookup(app_id:str,country:str='us')->dict|None:
    crawler=Crawler()
    try:
        body=await crawler.fetch('https://itunes.apple.com/lookup?'+urlencode({'id':app_id,'country':country}))
        if not body:return None
        rows=json.loads(body).get('results',[])
        if not rows:return None
        r=rows[0]
        return {k:r.get(k) for k in ['trackId','trackName','version','currentVersionReleaseDate','releaseNotes','trackViewUrl']}
    finally:await crawler.close()

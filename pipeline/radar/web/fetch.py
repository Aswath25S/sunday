"""Conservative cached crawler. Robots failures fail closed; no personal contacts."""
import asyncio, hashlib, os, time
from urllib.parse import urlparse, urljoin
from urllib.robotparser import RobotFileParser
import httpx
from bs4 import BeautifulSoup
from radar.config import RAW

class Crawler:
    def __init__(self):
        self.agent=os.getenv('CRAWL_USER_AGENT','TableRadarBot/1.0')
        self.client=httpx.AsyncClient(timeout=10,follow_redirects=False,headers={'User-Agent':self.agent})
        self.locks={};self.last={};self.robots={};self.stopped=set();self.requests=0
        self.semaphore=asyncio.Semaphore(16)
    async def close(self): await self.client.aclose()
    async def _request(self,url:str):
        host=urlparse(url).netloc
        if urlparse(url).scheme not in ('https','http'): raise ValueError('Only HTTP URLs')
        async with self.locks.setdefault(host,asyncio.Lock()):
            await asyncio.sleep(max(0,1-(time.monotonic()-self.last.get(host,0))))
            self.last[host]=time.monotonic();self.requests+=1
            async with self.semaphore:
                async with self.client.stream('GET',url) as response:
                    if response.status_code in (403,429): self.stopped.add(host)
                    response.raise_for_status()
                    body=bytearray()
                    async for chunk in response.aiter_bytes():
                        body.extend(chunk)
                        if len(body)>5_000_000: raise ValueError('Page exceeds 5 MB')
                    return bytes(body),response.headers.get('content-type','')
    async def fetch(self,url:str,depth:int=0,cache_enabled:bool=True):
        host=urlparse(url).netloc
        if host in self.stopped: return None
        cache=RAW/'http'/hashlib.sha256(url.encode()).hexdigest()
        if cache_enabled and cache.exists(): return cache.read_bytes()
        if host not in self.robots:
            robots=RobotFileParser();robots.set_url(urljoin(url,'/robots.txt'))
            try:
                robot_url=robots.url
                for _ in range(5):
                    try:
                        raw,_=await self._request(robot_url);break
                    except httpx.HTTPStatusError as redirect:
                        if 300<=redirect.response.status_code<400 and redirect.response.headers.get('location'):
                            robot_url=urljoin(robot_url,redirect.response.headers['location'])
                        else:raise
                else:raise ValueError('Too many robots redirects')
                robots.parse(raw.decode(errors='replace').splitlines())
            except httpx.HTTPStatusError as e:
                if e.response.status_code==404: robots.parse([])
                else: self.stopped.add(host);return None
            except Exception: self.stopped.add(host);return None
            self.robots[host]=robots
        if not self.robots[host].can_fetch(self.agent,url): return None
        try:
            body,_=await self._request(url)
            if cache_enabled:
                cache.parent.mkdir(parents=True,exist_ok=True);cache.write_bytes(body)
            return body
        except httpx.HTTPStatusError as e:
            if 300<=e.response.status_code<400 and depth<4 and e.response.headers.get('location'):
                body=await self.fetch(urljoin(url,e.response.headers['location']),depth+1,cache_enabled)
                if body and cache_enabled:
                    cache.parent.mkdir(parents=True,exist_ok=True);cache.write_bytes(body)
                return body
            return None
        except Exception: return None
    async def scan(self,url:str)->list[dict]:
        import re
        body=await self.fetch(url)
        if not body: return []
        soup=BeautifulSoup(body,'html.parser');links=[]
        for a in soup.select('a[href]'):
            link=urljoin(url,a['href']).split('#')[0]
            if urlparse(link).netloc==urlparse(url).netloc and re.search(r'menu|food|dinner|lunch|brunch|drinks|reserv|book|private|events|parties|groups|locations|restaurants|about|loyalty|rewards',link+' '+a.get_text(),re.I):
                if link not in links and link!=url: links.append(link)
        pages=[dict(url=url,body=body)]
        for link in links[:6]:
            data=await self.fetch(link)
            if data: pages.append(dict(url=link,body=data))
        return pages

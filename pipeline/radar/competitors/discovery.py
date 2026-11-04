"""Free entrant discovery. Candidates remain pending until explicit human approval."""
import asyncio,json,hashlib,re
from datetime import datetime,timezone
from urllib.parse import urlencode
import httpx
from pydantic import BaseModel,ConfigDict,Field
from radar.config import RAW,load
from radar.generation import request

class Candidate(BaseModel):
    model_config=ConfigDict(extra='forbid')
    name:str
    website:str|None
    what_they_do:str
    markets:list[str]
    funding_note:str|None
    proximity_to_sunday:int=Field(ge=1,le=5)
    evidence_urls:list[str]
class Candidates(BaseModel):
    model_config=ConfigDict(extra='forbid')
    candidates:list[Candidate]

async def collect()->list[dict]:
    path=RAW/'competitors/entrant_sources.json'
    if path.exists():return json.loads(path.read_text())
    rows=[]
    async with httpx.AsyncClient(timeout=20,headers={'User-Agent':'TableRadarBot/1.0'}) as client:
        for country in ['us','gb','fr']:
            for term in ['pay at table','split restaurant bill','scan to pay restaurant']:
                url='https://itunes.apple.com/search?'+urlencode({'term':term,'entity':'software','country':country,'limit':15})
                try:
                    response=await client.get(url);response.raise_for_status()
                    for app in response.json().get('results',[]):
                        description=app.get('description','')
                        if not re.search(r'restaurant|dining|table|paiement|addition',description,re.I):continue
                        rows.append({'title':app.get('trackName'),'description':' '.join(description.split()[:100]),'url':app.get('trackViewUrl'),'website':app.get('sellerUrl'),'country':country})
                except Exception:pass
                await asyncio.sleep(1)
        for term in ['pay at table','restaurant checkout','restaurant QR payments']:
            url='https://hn.algolia.com/api/v1/search?'+urlencode({'query':term,'hitsPerPage':20})
            try:
                response=await client.get(url);response.raise_for_status()
                for hit in response.json().get('hits',[]):
                    if hit.get('url'):rows.append({'title':hit.get('title'),'description':'','url':hit['url'],'website':None,'source_url':url})
            except Exception:pass
    rows=list({r['url']:r for r in rows if r.get('url')}.values())[:150]
    path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(rows,indent=2));return rows

def extract(rows:list[dict],dry_run:bool=True)->dict:
    inputs={'sources':rows,'already_tracked':[c['name'] for c in load('competitors.yaml')],'instructions':'Identify businesses providing restaurant pay-at-table, mobile bill splitting or QR checkout. Exclude generic expense splitters and all tracked companies. proximity_to_sunday is an integer from 1 (adjacent) to 5 (direct restaurant checkout overlap). evidence_urls must copy the exact supplied source URL including all path and query characters. Unknown website/funding must be null; markets only where sources support them. No individual contacts. These are unapproved research candidates. Return at most 150 candidates.'}
    if dry_run:return request('entrant extraction',inputs,Candidates,'fast',6000,True)
    response=Candidates.model_validate(request('entrant extraction',inputs,Candidates,'fast',6000,False))
    known_urls={r['url'] for r in rows};tracked={c['name'].lower() for c in load('competitors.yaml')};out=[]
    for c in response.candidates:
        if c.name.lower() in tracked or not c.evidence_urls or not set(c.evidence_urls)<=known_urls or not 1<=c.proximity_to_sunday<=5:continue
        out.append({**c.model_dump(),'id':hashlib.sha256(c.name.lower().encode()).hexdigest()[:16],'status':'pending','first_seen':datetime.now(timezone.utc).date().isoformat(),'reviewer_note':''})
    return {'candidates':out[:150]}

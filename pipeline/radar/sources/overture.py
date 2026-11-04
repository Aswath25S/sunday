"""Official CLI adapter. Retains source IDs and release metadata."""
import json, hashlib, subprocess, sys
from pathlib import Path
from radar.config import RAW
from radar.groups.cluster import domain
from radar.venues.classify import classify

def download(city:dict, release:str|None=None)->Path:
    output=RAW/'overture'/f"{city['id']}.geojsonseq";output.parent.mkdir(parents=True,exist_ok=True)
    if output.exists(): return output
    temp=output.with_suffix('.partial')
    command=[str(Path(sys.executable).parent/'overturemaps'),'download','--bbox='+','.join(map(str,city['bbox'])),'-f','geojsonseq','--type=place','-o',str(temp)]
    if release:command+=['--release',release]
    subprocess.run(command,check=True,timeout=600);temp.replace(output)
    output.with_suffix('.metadata.json').write_text(json.dumps({'source_url':'https://docs.overturemaps.org/getting-data/overturemaps-py/','release':release or 'latest resolved by official CLI; inspect feature version','bbox':city['bbox']}))
    return output

def parse(path:Path,city_id:str)->list[dict]:
    result=[]
    for line in path.open():
        if not line.strip():continue
        f=json.loads(line.lstrip('\x1e'));p=f.get('properties',{});geometry=f.get('geometry') or {}
        if geometry.get('type')!='Point':continue
        category=(p.get('taxonomy') or {}).get('primary') or p.get('basic_category') or (p.get('categories') or {}).get('primary') or ''
        if isinstance(category,dict):category=category.get('primary','')
        ok,reason=classify(str(category),p.get('confidence'),p.get('operating_status')=='permanently_closed')
        if not ok:continue
        website=next(iter(p.get('websites') or []),'');lng,lat=geometry['coordinates']
        if website and not website.startswith(('https://','http://')):website='https://'+website
        brand=p.get('brand') or {}
        result.append(dict(id=hashlib.sha256(('overture:'+p.get('id',f.get('id',''))).encode()).hexdigest()[:20],overture_id=p.get('id',f.get('id')),brand_name=(brand.get('names') or {}).get('primary',''),brand_wikidata=brand.get('wikidata'),address=p.get('addresses'),name=(p.get('names') or {}).get('primary','Unnamed'),city_id=city_id,lat=lat,lng=lng,website=website,website_domain=domain(website),category=category,confidence=p.get('confidence'),is_full_service=ok,full_service_reason=reason,phone_present=bool(p.get('phones')),sources=p.get('sources') or ['https://overturemaps.org'],signals=[],scanned=False))
    return result

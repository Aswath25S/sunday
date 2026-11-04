"""Official Census API with a key-free, verified CBP metro ZIP fallback."""
import csv,io,os,zipfile
import httpx
from radar.config import RAW

async def collect(city:dict,year:int=2023)->dict:
    base=f'https://api.census.gov/data/{year}/cbp'
    bulk=f'https://www2.census.gov/programs-surveys/cbp/datasets/{year}/cbp{str(year)[2:]}msa.zip'
    async with httpx.AsyncClient(timeout=60) as client:
        if os.getenv('CENSUS_API_KEY'):
            params={'get':'NAME,ESTAB','for':'metropolitan statistical area/micropolitan statistical area:'+city['cbsa_code'],'NAICS2017':'722511','LFO':'001','EMPSZES':'001','key':os.environ['CENSUS_API_KEY']}
            response=await client.get(base,params=params)
            if response.status_code==200:
                rows=response.json()
                if len(rows)==2:
                    row=dict(zip(rows[0],rows[1]));return {'city_id':city['id'],'census_year':year,'full_service_establishments':int(row['ESTAB']),'source_url':base,'method':'Census API'}
        cache=RAW/'census'/f'cbp{str(year)[2:]}msa.zip';cache.parent.mkdir(parents=True,exist_ok=True)
        if not cache.exists():
            response=await client.get(bulk);response.raise_for_status();cache.write_bytes(response.content)
        archive=zipfile.ZipFile(io.BytesIO(cache.read_bytes()))
        rows=csv.DictReader(io.StringIO(archive.read(archive.namelist()[0]).decode()))
        row=next((r for r in rows if r['msa']==city['cbsa_code'] and r['naics']=='722511'),None)
        if row is None:raise ValueError('No matching metro full-service restaurant count')
        return {'city_id':city['id'],'cbsa_code':city['cbsa_code'],'census_year':year,'full_service_establishments':int(row['est']),'source_url':bulk,'method':'Census CBP metro bulk file'}

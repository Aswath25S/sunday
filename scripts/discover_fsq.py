import asyncio,os,json
import httpx
from radar.config import RAW
async def main():
    base='https://catalog.h3-hub.foursquare.com/iceberg/v1/places'
    async with httpx.AsyncClient(timeout=30,headers={'Authorization':'Bearer '+os.environ['FSQ_ACCESS_TOKEN']}) as client:
        r=await client.get(base+'/namespaces');print('Namespaces HTTP',r.status_code)
        if r.status_code!=200:return
        names=r.json().get('namespaces',[]);print('Namespaces',names)
        for n in names:
            ns='.'.join(n)
            r=await client.get(base+'/namespaces/'+ns+'/tables');print('Tables HTTP',r.status_code)
            if r.status_code!=200:continue
            for t in r.json().get('identifiers',[]):
                print('Table',t)
                if t['name']!='places_os':continue
                data=await client.get(base+'/namespaces/'+ns+'/tables/'+t['name']);print('Metadata HTTP',data.status_code)
                if data.status_code==200:
                    p=RAW/'foursquare'/'catalog-private.json';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data.json()));p.chmod(0o600)
                    print('Saved private catalog metadata locally; fields:',sorted(data.json().keys()))
if __name__=='__main__':asyncio.run(main())

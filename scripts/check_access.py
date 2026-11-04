"""Read-only credential probes. Never print tokens, headers or API response bodies."""
import asyncio, os
import httpx
from radar.config import ROOT

async def main():
    async with httpx.AsyncClient(timeout=30,follow_redirects=False) as client:
        for name,url,params in [
            ('OpenAI','https://api.openai.com/v1/models',None),
            ('Foursquare catalog','https://catalog.h3-hub.foursquare.com/iceberg/v1/config',{'warehouse':'places'}),
        ]:
            key=os.getenv('OPENAI_API_KEY' if name=='OpenAI' else 'FSQ_ACCESS_TOKEN')
            if not key:print(name+': missing credential',flush=True);continue
            try:
                response=await client.get(url,params=params,headers={'Authorization':'Bearer '+key})
                print(name+': HTTP '+str(response.status_code),flush=True)
                if response.status_code==200:
                    data=response.json()
                    if name=='OpenAI':
                        models={m['id'] for m in data.get('data',[])}
                        print('Available candidate models:',', '.join(m for m in ['gpt-5-mini','gpt-5.4-mini','gpt-5.4-nano','gpt-4.1-mini','gpt-4.1'] if m in models),flush=True)
                    else:
                        print('Catalog configuration keys:',sorted(data.keys()),flush=True)
                        # Only non-secret transport settings are needed for discovery.
                        safe={k:v for section in ['defaults','overrides'] for k,v in data.get(section,{}).items() if k in ('prefix','warehouse','uri')}
                        print('Public catalog settings:',safe,flush=True)
            except Exception as e:print(name+': '+type(e).__name__,flush=True)
if __name__=='__main__':asyncio.run(main())

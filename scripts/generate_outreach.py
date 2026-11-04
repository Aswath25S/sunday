from radar.cli import read_state,save
from radar.generation import outreach
from radar.budget import usage
s=read_state();plan=outreach(s,60,10,True)
worst=sum(p['estimate_per_attempt']['estimated_usd']*p['max_attempts'] for p in plan['plans']);print('Outreach dry-run:',plan['items'],'groups; upper bound including retries $',round(worst,4),flush=True)
result=outreach(s,60,10,False);save(s);print('Outreach:',{k:v for k,v in result.items() if k!='plans'},flush=True);print('Usage',usage(),flush=True)

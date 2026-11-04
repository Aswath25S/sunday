from radar.cli import read_state,save
from radar.generation import ask
from radar.budget import usage
s=read_state();plan=ask(s,True)
worst=sum(p['estimate_per_attempt']['estimated_usd']*p['max_attempts'] for p in plan['plans'])
print('Ask dry-run: questions',plan['items'],'max including one retry $',round(worst,4),flush=True)
result=ask(s,False);save(s)
print('Ask generation:',{k:v for k,v in result.items() if k!='plans'},flush=True);print('Usage:',usage(),flush=True)

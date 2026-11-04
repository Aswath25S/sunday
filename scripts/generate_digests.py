from radar.cli import read_state,save
from radar.generation import digests
from radar.budget import usage
s=read_state();plan=digests(s,True)
print('Digest dry-run:',plan['periods'],'periods;',len(plan['plans']),'nonempty calls; max $',round(sum(p['estimate']['estimated_usd'] for p in plan['plans']),4),flush=True)
result=digests(s,False);save(s)
print('Digests:',{k:v for k,v in result.items() if k!='plans'},flush=True);print('Usage:',usage(),flush=True)

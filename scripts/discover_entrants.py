import asyncio
from radar.competitors.discovery import collect,extract
from radar.cli import read_state,save
from radar.budget import usage
rows=asyncio.run(collect());print('Entrant sources:',len(rows),flush=True)
if rows:
 plan=extract(rows,True);print('Entrant extraction dry-run:',plan,flush=True)
 result=extract(rows,False);state=read_state();old={e['id']:e for e in state.get('entrants',[])}
 for e in result['candidates']:old.setdefault(e['id'],e)
 state['entrants']=list(old.values());save(state);print('Pending entrant candidates:',len(state['entrants']),flush=True)
print('Usage:',usage(),flush=True)

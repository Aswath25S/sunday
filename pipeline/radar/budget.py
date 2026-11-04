"""Atomic spend reservations with actual usage settlement; failed/unknown calls keep their reservation."""
import json,os,math,uuid
from contextlib import contextmanager
from datetime import datetime,timezone
from radar.config import WAREHOUSE
class BudgetExceeded(RuntimeError):pass
@contextmanager
def locked_ledger():
    import fcntl
    WAREHOUSE.mkdir(parents=True,exist_ok=True)
    with (WAREHOUSE/'spend.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX);path=WAREHOUSE/'spend.json'
        ledger=json.loads(path.read_text()) if path.exists() else []
        yield ledger
        temp=path.with_suffix('.tmp');temp.write_text(json.dumps(ledger,indent=2));temp.replace(path)
        fcntl.flock(lock,fcntl.LOCK_UN)
def charged(row):return row.get('actual_usd') if row.get('actual_usd') is not None else row['reserved_usd']
def total():
    with locked_ledger() as ledger:return sum(charged(row) for row in ledger)
def usage():
    with locked_ledger() as ledger:
        return {'committed_usd':sum(charged(r) for r in ledger),'actual_usd':sum(r.get('actual_usd') or 0 for r in ledger),'pending_reserved_usd':sum(r['reserved_usd'] for r in ledger if r.get('actual_usd') is None),'input_tokens':sum(r.get('input_tokens',0) for r in ledger),'output_tokens':sum(r.get('output_tokens',0) for r in ledger),'calls':len(ledger)}
def reserve(cost:float,label:str)->str:
    limit=min(9,float(os.getenv('OPENAI_BUDGET_USD','9')))
    if not math.isfinite(cost) or cost<0:raise ValueError('Invalid reservation')
    with locked_ledger() as ledger:
        if sum(charged(r) for r in ledger)+cost>limit:raise BudgetExceeded('Local budget would be exceeded')
        id=uuid.uuid4().hex;ledger.append({'id':id,'label':label,'reserved_usd':cost,'created_at':datetime.now(timezone.utc).isoformat()});return id
def settle(id:str,input_tokens:int,output_tokens:int,input_rate:float,output_rate:float,model:str):
    actual=(input_tokens*input_rate+output_tokens*output_rate)/1_000_000
    with locked_ledger() as ledger:
        row=next(r for r in ledger if r.get('id')==id)
        row.update(actual_usd=actual,input_tokens=input_tokens,output_tokens=output_tokens,model=model,status='complete')

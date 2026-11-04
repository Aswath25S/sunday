"""Build-time findings draft with SQL references and conservative factual guards."""
import json,re
from decimal import Decimal
import duckdb
from typing import Literal
from radar.generation import StrictModel,request
from radar.config import WAREHOUSE,RAW,ROOT
from radar.export.run_sql import query

class Finding(StrictModel):
    title:str
    text:str
    sql:Literal['overview','qualified','prospects','cities','events','competitors']
class Findings(StrictModel):
    findings:list[Finding]

def build(dry_run:bool=False):
    conn=duckdb.connect(str(WAREHOUSE/'radar.duckdb'),read_only=True,config={'enable_external_access':False})
    try:
        rows={p.stem:query(conn,p)[:20] for p in (ROOT/'web/lib/sql').glob('*.sql')}
    finally:conn.close()
    inputs={'queries':rows,'instructions':'Draft exactly five findings for restaurant-payments leadership. Each needs a short title, 25–45 word body and the exact SQL query key supporting it. Use only observed counts and named groups/events. Distinguish website signals from installations and observed records from verified locations. Include one coverage/validation limitation. No market-wide extrapolation, promised outcomes or unsupported trends. Grouping and classification need human checks; Census 2023 describes metros whereas scan boxes are city cores. Cite only a supplied query key.'}
    if dry_run:return request('findings draft',inputs,Findings,'smart',1600,True)
    output=Findings.model_validate(request('findings draft',inputs,Findings,'smart',1600,False))
    numbers={Decimal(n.replace(',','')) for n in re.findall(r'\b\d+(?:[.,]\d+)*\b',json.dumps(inputs))}
    paths={'events':'/digest/','cities':'/prospects/','competitors':'/competitors/','overview':'/prospects/','qualified':'/prospects/','prospects':'/prospects/'}
    accepted=[]
    for finding in output.findings:
        body=finding.title+' '+finding.text
        if re.search(r'\b(fees?|lawsuit)\b',body,re.I):continue
        if not {Decimal(n.replace(',','')) for n in re.findall(r'\b\d+(?:[.,]\d+)*\b',body)}<=numbers:continue
        if len(finding.text.split())>60:continue
        accepted.append({**finding.model_dump(),'href':paths[finding.sql],'link':'Inspect the evidence'})
    if len(accepted)<5:raise RuntimeError('Findings guard rejected unsupported output; no draft was published')
    path=RAW/'findings.json';path.write_text(json.dumps({'generation':'local-openai','findings':accepted[:7]},indent=2))
    return {'accepted':len(accepted)}

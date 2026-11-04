from pathlib import Path
import json
import duckdb
from radar.config import ROOT

def query(conn:duckdb.DuckDBPyConnection,path:Path)->list[dict]:
    cursor=conn.execute(path.read_text());columns=[x[0] for x in cursor.description]
    return [dict(zip(columns,row)) for row in cursor.fetchall()]

def materialize(conn:duckdb.DuckDBPyConnection,name:str,rows:list[dict],schema:str)->None:
    conn.execute(f'CREATE OR REPLACE TABLE {name} ({schema})')
    if not rows:return
    columns=[r[1] for r in conn.execute(f'PRAGMA table_info({name})').fetchall()]
    import pyarrow as pa
    values={k:[json.dumps(row.get(k)) if isinstance(row.get(k),(list,dict)) else row.get(k) for row in rows] for k in columns}
    conn.register('_export_rows',pa.table(values))
    try:conn.execute(f'INSERT INTO {name} SELECT * FROM _export_rows')
    finally:conn.unregister('_export_rows')

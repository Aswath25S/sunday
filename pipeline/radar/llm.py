"""Opt-in structured generation. No calls until models and pricing are configured."""
import os, json, hashlib
from openai import OpenAI
from radar.config import load,RAW
from radar.budget import reserve,settle

def plan(tier:str,input_tokens:int,output_tokens:int)->dict:
    prices=load('openai_prices.yaml')
    if not prices.get('verified'):return dict(configured=False,input_tokens=input_tokens,output_tokens=output_tokens,estimated_usd=None,reason='Verify official model pricing in data/seed/openai_prices.yaml')
    p=prices[tier]
    if not p.get('model') or p['model']!=os.getenv('OPENAI_MODEL_'+tier.upper()):return dict(configured=False,input_tokens=input_tokens,output_tokens=output_tokens,estimated_usd=None,reason='Verified pricing must name the exact configured model')
    cost=(input_tokens*p['input_per_million']+output_tokens*p['output_per_million'])/1_000_000
    return dict(configured=True,input_tokens=input_tokens,output_tokens=output_tokens,estimated_usd=cost)

def generate(prompt:str,schema:dict,tier:str='fast',max_output_tokens:int=1000,dry_run:bool=True):
    # UTF-8 bytes are a conservative upper bound for input tokens.
    estimate=plan(tier,len((prompt+json.dumps(schema)).encode())+1024,max_output_tokens)
    model=os.environ.get('OPENAI_MODEL_'+tier.upper())
    cache=RAW/'llm'/(hashlib.sha256((str(model)+prompt+json.dumps(schema,sort_keys=True)).encode()).hexdigest()+'.json')
    if cache.exists():
        if dry_run:return {**estimate,'estimated_usd':0,'cache_hit':True}
        return json.loads(cache.read_text())
    if dry_run:return estimate
    if not estimate['configured']:raise RuntimeError(estimate['reason'])
    model=os.environ.get('OPENAI_MODEL_'+tier.upper())
    if not model or not os.getenv('OPENAI_API_KEY'):raise RuntimeError('Set model and local API key first')
    reservation=reserve(estimate['estimated_usd'],tier+':'+model)
    response=OpenAI(max_retries=0,timeout=90,base_url='https://api.openai.com/v1').responses.create(model=model,input=prompt,reasoning={'effort':'none'},store=False,max_output_tokens=max_output_tokens,text={'format':{'type':'json_schema','name':'radar_output','strict':True,'schema':schema}})
    if response.usage:
        prices=load('openai_prices.yaml')[tier]
        settle(reservation,response.usage.input_tokens,response.usage.output_tokens,prices['input_per_million'],prices['output_per_million'],model)
    if response.status!='completed' or not response.output_text:raise RuntimeError('Model response incomplete or refused')
    # Responses may contain more than one text message. Parse the final JSON
    # message independently rather than concatenating complete objects.
    messages=[c.text for item in response.output if item.type=='message' for c in item.content if c.type=='output_text']
    result=json.loads(messages[-1] if messages else response.output_text)
    cache.parent.mkdir(parents=True,exist_ok=True);temp=cache.with_suffix('.tmp');temp.write_text(json.dumps(result));temp.replace(cache)
    return result

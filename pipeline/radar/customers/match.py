import re
from rapidfuzz.fuzz import ratio

def norm(s:str)->str: return re.sub(r'[^a-z0-9]','',s.lower())
def match(group:dict, seeds:list[dict], override:dict|None=None)->dict:
    if override: return override
    names=[group['name']]+[v['name'] for v in group.get('venues',[])]+[v.get('brand_name','') for v in group.get('venues',[])]
    for seed in seeds:
        if any(n and s and ratio(norm(n),norm(s))>=90 for n in names for s in [seed['brand'],seed.get('parent_group','')]):
            # Seed-supplied assertion is conservatively excluded; seed verification remains visible.
            return dict(status='confirmed',reason='Public customer seed name match',matched_brand=seed['brand'],url=seed['source_url'],verified=seed.get('verified') in (True,'True','true'))
    signals=[s for v in group.get('venues',[]) for s in v.get('signals',[])]
    for kind,status in [('sunday_link','likely'),('aloha_pay_at_table','possible')]:
        signal=next((s for s in signals if s['type']==kind),None)
        if signal: return dict(status=status,reason=kind,url=signal['url'])
    return dict(status='none_found',reason='No sunday signal found',url=None)

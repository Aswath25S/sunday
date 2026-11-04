import re

def guard(draft:dict,group:dict,case:dict)->list[str]:
    text=' '.join(str(v) for v in draft.values());inputs=str(group)+' '+str(case)
    errors=[]
    if re.search(r'\b(fees?|lawsuit)\b',text,re.I): errors.append('Banned topic')
    numbers=set(re.findall(r'\b\d+(?:[.,]\d+)*\b',inputs))
    for number in re.findall(r'\b\d+(?:[.,]\d+)*\b',text):
        if number not in numbers:errors.append('Unsupported number: '+number)
    if draft.get('case_study_id')!=case['id']:errors.append('Case study mismatch')
    known={s['type']+':'+s['value'] for s in group.get('signals',[])}
    for item in draft.get('why_now',[]):
        if not set(item.get('evidence',[])).issubset(known):errors.append('Unsupported evidence')
    vendors=['toast','clover','lightspeed','ncr','micros','square','spoton','upserve','paytronix','thanx','como','leat','resy','opentable','meandu','qodeup']
    for vendor in vendors:
        if re.search(r'\b'+vendor+r'\b',text,re.I) and not re.search(r'\b'+vendor+r'\b',inputs.replace('_',' '),re.I):errors.append('Unsupported vendor: '+vendor)
    limits={'proof_line':25,'email_subject':8,'email_body':120,'call_opener':40}
    for field,limit in limits.items():
        if len(draft.get(field,'').split())>limit:errors.append(field+' too long')
    return errors

from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from datetime import date
from rapidfuzz.fuzz import token_set_ratio

def canonical(url:str)->str:
    p=urlsplit(url)
    return urlunsplit((p.scheme,p.netloc.lower(),p.path.rstrip('/'),urlencode([(k,v) for k,v in parse_qsl(p.query) if not k.lower().startswith('utm_') and k not in ('ref','fbclid')]),''))

def dedupe(events:list[dict])->list[dict]:
    result=[]
    # A fresh discovery must not erase an already classified record on reruns.
    for event in sorted(events,key=lambda e:(not e.get('reviewed',False),e.get('source_kind')!='newsroom')):
        if any(canonical(e['url'])==canonical(event['url']) or e['competitor_id']==event['competitor_id'] and abs((date.fromisoformat(e['event_date'])-date.fromisoformat(event['event_date'])).days)<=3 and token_set_ratio(e['title'],event['title'])>=88 for e in result): continue
        result.append(event)
    return result

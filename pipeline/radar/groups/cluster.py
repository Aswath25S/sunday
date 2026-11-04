"""Evidence-ordered grouping with domain-wide overrides and conservative footer merges."""
import re,hashlib
from collections import defaultdict,Counter
import tldextract
from rapidfuzz.fuzz import ratio
extract=tldextract.TLDExtract(suffix_list_urls=(),cache_dir=False)
GENERIC={'squarespace.com','wixsite.com','godaddysites.com','toasttab.com','linktr.ee','instagram.com','facebook.com','google.com','bentobox.com','getbento.com','popmenu.com','spothopperapp.com','grubhub.com','hub.biz','groupon.com','yelp.com','business.site','square.site','netwaiter.com','menupages.com','opentable.com','order.online','ubereats.com','yahoo.com','dine.online','doordash.com','tripadvisor.com','menufy.com'}
def domain(url:str)->str:
    return extract(url or '').top_domain_under_public_suffix.lower()
def footer_group(text:str)->str|None:
    patterns=[r'(?:part of (?:the )?|a )([A-Z][\w &\'-]{2,65}?(?:Hospitality(?: Group)?|Restaurant Group))(?: family| concept|\b)',r'©\s*(?:20\d{2})?\s*([A-Z][\w &\'-]{2,60}?(?:Hospitality(?: Group)?|Restaurant Group))']
    for pattern in patterns:
        m=re.search(pattern,text)
        if m:return m[1].strip()
    return None

def cluster(venues:list[dict],overrides:dict|None=None)->list[dict]:
    overrides=overrides or {};grouped={};domain_names=defaultdict(set)
    for v in venues:
        d=domain(v.get('website',''))
        if d and d not in GENERIC and v['id'] in overrides:domain_names[d].add(overrides[v['id']])
    # Only explicit group names from footers are fuzzy merged; ordinary venue names are not.
    footer_names=[]
    for v in venues:
        name=footer_group(v.get('group_evidence',''))
        if name and not any(ratio(name.lower(),n.lower())>=90 for n in footer_names):footer_names.append(name)
    name_counts=Counter(re.sub(r'\s*[-–|]\s*(downtown|uptown|brooklyn|manhattan|miami|dallas|los angeles|chicago).*$','',v['name'],flags=re.I).strip().lower() for v in venues)
    for v in venues:
        d=domain(v.get('website',''));name=overrides.get(v['id'])
        if not name and d and len(domain_names[d])==1:name=next(iter(domain_names[d]))
        owner=footer_group(v.get('group_evidence',''))
        if owner:owner=next((n for n in footer_names if ratio(owner.lower(),n.lower())>=90),owner)
        base=re.sub(r'\s*[-–|]\s*(downtown|uptown|brooklyn|manhattan|miami|dallas|los angeles|chicago).*$','',v['name'],flags=re.I).strip()
        if name:key='override:'+name;method='override';evidence='Source-linked group override, propagated across its shared domain'
        elif owner:key='footer:'+owner.lower();name=owner;method='website_text';evidence=owner
        elif d and d not in GENERIC:key='domain:'+d;method='domain';evidence='Shared first-party website: '+d
        elif base!=v['name'] and name_counts[base.lower()]>=2:key='name:'+base.lower();name=base;method='name_pattern';evidence='Same restaurant name with observed location suffixes'
        else:key='singleton:'+v['id'];method='singleton';evidence='No reliable group evidence found'
        if key not in grouped:
            gid=hashlib.sha256(key.encode()).hexdigest()[:16]
            grouped[key]={'id':gid,'slug':re.sub(r'[^a-z0-9]+','-',(name or base).lower()).strip('-')+'-'+gid[:6],'name':name or base,'method':method,'domain':d,'evidence_snippet':' '.join(evidence.split()[:20]),'venues':[]}
        grouped[key]['venues'].append(v)
    return list(grouped.values())

"""Token-based page comparisons; no event when history is unavailable."""
from difflib import SequenceMatcher
from bs4 import BeautifulSoup

def visible_text(html:str)->str:
    soup=BeautifulSoup(html,'html.parser')
    for tag in soup(['nav','footer','header','script','style','noscript']):tag.decompose()
    return soup.get_text(' ',strip=True)

def compare(before:str,after:str)->dict|None:
    a,b=before.split(),after.split();ratio=1-SequenceMatcher(None,a,b,autojunk=False).ratio()
    if ratio<.02:return None
    matcher=SequenceMatcher(None,a,b,autojunk=False)
    changes=[{'before':' '.join(a[i:j][:20]),'after':' '.join(b[k:l][:20])} for op,i,j,k,l in matcher.get_opcodes() if op!='equal']
    return {'changed_share':round(ratio,4),'changes':changes[:10]}

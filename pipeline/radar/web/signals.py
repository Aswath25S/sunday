import re
from bs4 import BeautifulSoup
from radar.config import load

def detect(html: str, url: str) -> list[dict]:
    """Visible text for semantic signals; links/scripts for vendor detection."""
    soup = BeautifulSoup(html, 'html.parser')
    links = ' '.join(str(t.get(a,'')) for t in soup.find_all(True) for a in ('href','src','action'))
    for t in soup(['script','style','noscript']): t.decompose()
    text = soup.get_text(' ', strip=True)
    result = []
    for category, vendors in load('signal_patterns.yaml').items():
        if isinstance(vendors,list): vendors={category:vendors}
        for vendor, patterns in vendors.items():
            haystack = text if category=='text_signals' else links+' '+text
            hits = [m for p in patterns for m in re.finditer(p, haystack,re.I)]
            if not hits or vendor=='micros' and len(hits)<2: continue
            hit=hits[0]
            snippet=' '.join(haystack[max(0,hit.start()-35):hit.end()+80].split()[:20])
            snippet=re.sub(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}', '[contact removed]', snippet)
            snippet=re.sub(r'(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}', '[contact removed]', snippet)
            result.append(dict(type=vendor if category=='text_signals' else category,value='yes' if category=='text_signals' else vendor,url=url,snippet=snippet,confidence=.65 if vendor=='micros' else .9,detector='regex'))
    return result

import re
from statistics import median
from io import BytesIO
from pypdf import PdfReader

def extract(text: str) -> dict:
    prices=[]
    for line in text.splitlines():
        if not re.search('[A-Za-z]{3}',line): continue
        if re.search(r'\b(calories|kcal|phone|copyright|since|serves|guests)\b',line,re.I): continue
        for m in re.finditer(r'(?:\$\s*(\d{1,3}(?:\.\d{2})?)|\s(\d{1,3}(?:\.\d{2})?)\s*$)',line):
            value=float(m.group(1) or m.group(2))
            if 5<=value<=150: prices.append(value)
    if len(prices)<8: return dict(n_prices=len(prices),median_main_price=None,price_band=None)
    prices.sort(); main=median(prices[int(len(prices)*.4):])
    return dict(n_prices=len(prices),median_main_price=main,price_band='$' if main<15 else '$$' if main<25 else '$$$' if main<=40 else '$$$$')

def extract_pdf(data:bytes)->dict:
    return extract('\n'.join(p.extract_text() or '' for p in PdfReader(BytesIO(data)).pages))


def eligible_url(url:str)->bool:
    return bool(re.search(r"menu|food|dinner|lunch",url,re.I) and not re.search(r"wine|drink|cocktail",url,re.I))

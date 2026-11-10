"""Bounded primary-source discovery, with an auditable decision for every URL.

Publication dates must come from the source, never sitemap lastmod or crawl time.
Network policy is delegated to the same robots-aware Crawler as restaurant research.
"""
from __future__ import annotations
import asyncio
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import date, datetime, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin, urlsplit, urlunsplit,parse_qsl,urlencode
from bs4 import BeautifulSoup
from radar.config import RAW, load
from radar.web.fetch import Crawler
from radar.competitors.dedupe import canonical, dedupe

SOURCES = {
    'toast': ['https://pos.toasttab.com/news', 'https://pos.toasttab.com/news-archive', 'https://investors.toasttab.com/news/default.aspx', 'https://updates.toasttab.com/'],
    'square': ['https://squareup.com/us/en/press'],
    'lightspeed': ['https://www.lightspeedhq.com/news/'],
    'meandu': ['https://www.meandu.com/resources', 'https://www.meandu.com/sitemap.xml'],
    'clover': ['https://blog.clover.com/', 'https://blog.clover.com/feed/', 'https://investors.fiserv.com/news-events/news-releases'],
    'ncr-voyix': ['https://www.ncrvoyix.com/newsroom', 'https://investor.ncrvoyix.com/news-releases'],
    'spoton': ['https://www.spoton.com/blog/tag/press-releases/'],
    'shift4': ['https://releasenotes.shift4.com/', 'https://investors.shift4.com/news-events/press-releases'],
    'olo': ['https://www.olo.com/newsroom'],
    'qodeup': ['https://qodeup.com/', 'https://qodeup.com/it/', 'https://qodeup.com/it/blog/'],
    'upngo': ['https://upngo.com/blog/'],
    'eats365': ['https://www.eats365pos.com/us/blog/category/news-and-updates', 'https://www.eats365pos.com/sg/blog/category/news-and-updates', 'https://www.eats365pos.com/sitemap.xml', 'https://support.eats365pos.com/2026-updates', 'https://support.eats365pos.com/2025-updates'],
    'qu': ['https://www.qubeyond.com/resource-center'],
}
ARTICLE = re.compile(r'/(?:news|newsroom|press|press-releases?|news-releases?|blog|resource-center|announcements)/[^/?#]+|/news-details/|/news-release/', re.I)
PAGINATION = re.compile(r'(?:[?&][\w-]*page=\d+|/page/\d+/?)', re.I)
EXCLUDE = re.compile(r'\b(earnings|financial results|quarter results|quarter \d{4} results|quarterly results|investor conference|shareholder|stock repurchase|dividend|lawsuit|litigation|fees?)\b', re.I)

def parse_date(raw: str) -> str | None:
    match = re.search(r'\b20\d{2}-\d{2}-\d{2}\b', raw)
    if match:
        try: return date.fromisoformat(match[0]).isoformat()
        except ValueError: pass
    cleaned = re.sub(r'(\d)(st|nd|rd|th)\b', r'\1', raw.replace(',', ''))
    for pattern, formats in [
        (r'\b([A-Za-z]{3,9})\.?\s+(\d{1,2})\s+(20\d{2})\b', ['%B %d %Y', '%b %d %Y']),
        (r'\b(\d{1,2})\s+([A-Za-z]{3,9})\.?\s+(20\d{2})\b', ['%d %B %Y', '%d %b %Y']),
    ]:
        for m in re.finditer(pattern, cleaned):
            for fmt in formats:
                try: return datetime.strptime(' '.join(m.groups()), fmt).date().isoformat()
                except ValueError: pass
    try: return parsedate_to_datetime(raw).date().isoformat()
    except (TypeError, ValueError): return None

def article_metadata(body: bytes, hint: dict) -> dict:
    doc = BeautifulSoup(body, 'html.parser')
    h = doc.find('meta', property='og:title')
    title = (doc.h1.get_text(' ', strip=True) if doc.h1 else None) or (h.get('content') if h else None) or hint.get('title','')
    published = []
    for tag in doc.select('meta[property="article:published_time"],meta[name="date"],meta[name="pubdate"],meta[itemprop="datePublished"]'):
        if day := parse_date(tag.get('content', '')): published.append(day)
    for script in doc.find_all('script', type='application/ld+json'):
        published.extend(day for raw in re.findall(r'"datePublished"\s*:\s*"([^"]+)"', script.get_text()) if (day := parse_date(raw)))
    # A visible dateline can reveal an old press release republished with new metadata.
    main = doc.find('article') or doc.find('main') or doc
    for tag in main.select('nav,header,footer,script,style,aside'): tag.decompose()
    text = main.get_text(' ', strip=True)
    # Avoid navigation/footer years. Time elements are explicit publication evidence.
    times = [day for t in main.select('time') if (day := parse_date(t.get('datetime', '') or t.get_text(' ', strip=True)))]
    dateline = re.search(r'\b(?:[A-Z][A-Za-z .,&]+[,—–-]\s*)?((?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+\d{1,2},?\s+20\d{2})\s*(?:[—–-]|\()', text[:6000])
    visible = parse_date(dateline[1]) if dateline else None
    day = (published or times or [hint.get('date')])[0]
    basis = 'datePublished' if published else 'time' if times else 'official-index'
    if visible:
        if day and abs((date.fromisoformat(day)-date.fromisoformat(visible)).days) > 31:
            return {'title':title, 'date':None, 'reason':'conflicting-publication-and-dateline', 'dates':sorted(set(published+[visible]))}
        day = day or visible
        if basis == 'official-index' and not hint.get('date'): basis = 'article-dateline'
    if not day:
        # Article header date, not the first arbitrary date anywhere in the document.
        h1 = doc.h1
        if h1:
            parent = h1.parent
            for _ in range(3):
                if not parent: break
                header = parent.get_text(' ',strip=True)
                if len(header) < 1800 and (day := parse_date(header)):
                    basis='article-header';break
                parent=parent.parent
    meta=doc.find('meta',attrs={'name':'description'})
    excerpt=(meta.get('content','') if meta else '') or text[:1000]
    return {'title':title.strip()[:300], 'date':day, 'date_basis':basis, 'excerpt':excerpt[:1000], 'routine_bugfix':bool(re.search(r'\bBug Fix\b',text[:1000]))}

def noise_reason(event: dict) -> str | None:
    """Keep substantive news distinct from maintenance logs and repeat coverage."""
    title=event['title'];url=event['url'];summary=event.get('summary') or ''
    non_restaurant=r'\b(golf|golftec|tee.time|retailers?|retail|shopping|salons?|tattoo|piercing|fashion|bank technology|fleet card|fuel retailers|travel center|soap|Sherwin.Williams|Sofive|AS Watson|7.Eleven|Rutter.s)\b'
    restaurant=r'\b(restaurants?|hospitality|dining|tableside|bakery|bakeries|caf[eé]|coffee|cookie|food|beverage)\b'
    if event.get('event_type')!='leadership' and re.search(non_restaurant,title,re.I) and not re.search(restaurant,title,re.I):return 'non-restaurant-sector'
    if title=='Retail for all: Designing accessible experiences':return 'evergreen-advice'
    if event.get('routine_bugfix'):return 'routine-bugfix'
    if event['competitor_id']=='eats365' and url.endswith('/adyen-365-pay-integration'):return 'evergreen-payment-guide-not-new-partnership'
    if 'releasenotes.shift4.com' in url:
        if re.search(r'novidades|notes-liees|notes-lie',url,re.I):return 'translated-release-duplicate'
        if re.search(r'canary|pre-release|patch|rollback|migration|action.required|required.update|reminder|login.screen',title,re.I):return 'maintenance-or-release-preview'
        if re.search(r'Welcome to Shift4 Dine',title,re.I):return 'repeat-of-rebrand-announcement'
        if (event.get('importance') or 3)<3:return 'minor-release-note'
        if re.search(r'key highlights|new features and improvements|release notes announced for deployment',summary,re.I):return 'no-substantive-feature-in-evidence'
    if re.search(r'tax.free.shopping',title,re.I):return 'non-restaurant-product'
    if event['competitor_id']=='olo' and 'www.olo.com' not in url:
        if not re.search(r'\bolo\b',title+' '+event.get('raw_excerpt',''),re.I):return 'no-company-specific-announcement'
        repeat=['businessinsider.com/olos-app','olo-readies-its-answer','olo-readies-its-ordering-app','how-scooters-coffee-solved']
        if any(x in url for x in repeat):return 'repeat-coverage-of-collected-announcement'
    return None

def discover(body: bytes, url: str, cid: str) -> tuple[dict, set]:
    if body.lstrip().startswith(b'<?xml') or b'<urlset' in body[:300] or b'<rss' in body[:300]:
        articles={};pages=set()
        try: root=ET.fromstring(body)
        except ET.ParseError:return articles,pages
        for item in root.iter():
            local=item.tag.rsplit('}',1)[-1]
            if local=='loc' and item.text:
                target=item.text.strip()
                if target.endswith('.xml'):pages.add(target)
                elif ARTICLE.search(target):
                    if cid=='eats365' and (not re.search(r'announcement|eats365.*integration|integrat.*foodpanda|adyen',target,re.I) or re.search(r'/cn/|/ms/|how-|advantages|techniques',target)):continue
                    articles[target]={'title':urlsplit(target).path.rsplit('/',1)[-1].replace('-',' '),'date':None,'index_url':url}
            elif local=='item':
                fields={x.tag.rsplit('}',1)[-1]:x.text or '' for x in item}
                if fields.get('link'):articles[canonical(fields['link'])]={'title':fields.get('title',''),'date':parse_date(fields.get('pubDate','')),'index_url':url}
        return articles,pages
    doc=BeautifulSoup(body,'html.parser');articles={};pages=set()
    host=urlsplit(url).netloc
    for a in doc.select('a[href]'):
        href=canonical(urljoin(url,a['href']))
        if urlsplit(href).scheme not in ('http','https'):continue
        title=a.get_text(' ',strip=True)
        if cid=='toast' and urlsplit(href).netloc=='updates.toasttab.com':
            query=dict(parse_qsl(urlsplit(href).query))
            if 'show_older' in query:continue
            if 'page' in query and 'date' not in query:continue  # Explicit monthly archives cover this range.
            if query.get('page')=='1':
                query.pop('page');parts=urlsplit(href)
                href=urlunsplit((parts.scheme,parts.netloc,parts.path,urlencode(query),'')).rstrip('?')
        if cid=='toast' and '?date=' in href and not PAGINATION.search(href):
            month=re.search(r'date=(\d{4}-\d{2}-\d{2})',href)
            if month and 'show_older=' not in href and '2025-11-01'<=month[1]<='2026-11-09':pages.add(href)
            continue
        if urlsplit(href).netloc==host and PAGINATION.search(href):
            if href != canonical(url):pages.add(href)
            continue
        own=urlsplit(href).netloc==host
        # Olo's official newsroom links issuer press releases on distribution services.
        issuer_release=cid=='olo' and (title.startswith(('ARTICLE','PRESS RELEASE')) or any(d in href for d in ['businesswire.com','prnewswire.com','globenewswire.com']))
        support_update=cid=='eats365' and host=='support.eats365pos.com' and title.startswith('Update ')
        if not ((own and ARTICLE.search(href)) or issuer_release or support_update):continue
        if re.search(r'/(?:tag|category|cat|page)/',href) or len(title.split())<3:continue
        if cid=='clover' and 'fiserv.com' in host and 'clover' not in title.lower():continue
        hint={'title':title[:300],'date':None,'index_url':url}
        parent=a
        for _ in range(5):
            parent=parent.parent
            if not parent:break
            text=parent.get_text(' ',strip=True)
            if len(text)>1500:break
            if day:=parse_date(text):hint['date']=day;break
        articles[href]=hint
    return articles,pages

async def collect(as_of: date, max_pages: int=120, company_ids: list[str] | None=None) -> dict:
    crawler=Crawler();reports={};events=[];audit=[];names={c['id']:c['name'] for c in load('competitors.yaml')}
    start=as_of-timedelta(days=365)
    async def company(cid,roots):
        report={'sources':roots,'indexes':[],'decisions':Counter(),'window_start':str(start),'window_end':str(as_of)}
        reports[cid]=report;queue=list(roots);seen=set();links={}
        while queue and len(seen)<max_pages:
            url=queue.pop(0)
            if url in seen:continue
            seen.add(url);body=await crawler.fetch(url,cache_enabled=False)
            report['indexes'].append({'url':url,'fetched':bool(body)})
            if not body:continue
            found,pages=discover(body,url,cid)
            links.update(found)
            # Follow sequential archive pages; do not jump straight to the oldest page.
            number=lambda u:int(re.search(r'(?:page=|page/)(\d+)',u)[1]) if re.search(r'(?:page=|page/)(\d+)',u) else 1
            selected_month=re.search(r'[?&]date=(\d{4}-\d{2}-\d{2})',url)
            archive_start=max(str(start),selected_month[1]) if selected_month else str(start)
            older=bool(found) and all(h.get('date') and h['date']<archive_start for h in found.values())
            if not older:queue.extend(sorted((p for p in pages-seen-set(queue) if not PAGINATION.search(p) or number(p)<=number(url)+1),key=number))
        report['pagination_limit_reached']=bool(queue)
        report['candidate_links']=len(links)
        for url,hint in links.items():
            if EXCLUDE.search(hint['title']):reason='excluded-topic';meta={}
            elif hint['date'] and hint['date']<str(start):reason='outside-window';meta={}
            else:
                body=await crawler.fetch(url)
                meta=article_metadata(body,hint) if body else {'title':hint['title'],'date':hint['date'],'date_basis':'official-index','excerpt':hint['title']}
                day=meta.get('date')
                reason=meta.get('reason') or ('no-publication-date' if not day else 'outside-window' if not str(start)<=day<=str(as_of) else 'excluded-topic' if EXCLUDE.search(meta['title']) else 'candidate')
                if reason=='candidate':
                    events.append({'id':hashlib.sha256(url.encode()).hexdigest()[:16],'competitor_id':cid,'event_date':day,'url':url,'title':meta['title'],'publisher':names[cid]+' official source','source_kind':'newsroom','raw_excerpt':meta['excerpt'],'summary':None,'importance':None,'event_type':'unclassified','reviewed':False,'date_basis':meta['date_basis'],'discovered_on':hint['index_url'],'article_fetched':bool(body)})
            report['decisions'][reason]+=1
            audit.append({'competitor_id':cid,'url':url,'decision':reason,'date':meta.get('date'),'date_basis':meta.get('date_basis'),'conflicting_dates':meta.get('dates')})
        print(cid,len(links),'links',dict(report['decisions']),flush=True)
    try:await asyncio.gather(*(company(cid,roots) for cid,roots in SOURCES.items() if not company_ids or cid in company_ids))
    finally:await crawler.close()
    out=RAW/'competitors';out.mkdir(parents=True,exist_ok=True)
    if company_ids and (out/'backfill_report.json').exists():
        previous=json.loads((out/'backfill_report.json').read_text())
        reports={**previous['companies'],**reports}
        events=[e for e in json.loads((out/'backfill_candidates.json').read_text()) if e['competitor_id'] not in company_ids]+events
        audit=[e for e in json.loads((out/'backfill_decisions.json').read_text()) if e['competitor_id'] not in company_ids]+audit
    result={'as_of':str(as_of),'window_start':str(start),'method':'official archives and linked pagination; robots-aware; publication dates only','companies':reports,'http_requests':crawler.requests}
    (out/'backfill_report.json').write_text(json.dumps(result,indent=2))
    (out/'backfill_decisions.json').write_text(json.dumps(audit,indent=2))
    (out/'backfill_candidates.json').write_text(json.dumps(dedupe(events),indent=2))
    return result

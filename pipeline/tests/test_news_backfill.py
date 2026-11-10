from radar.competitors.backfill import article_metadata, discover, parse_date

def test_publication_date_not_modification_date():
    html=b'<h1>New checkout</h1><script type="application/ld+json">{"dateModified":"2026-10-20","datePublished":"2024-02-07"}</script>'
    assert article_metadata(html,{})['date']=='2024-02-07'
    assert article_metadata(b'<h1>Undated</h1><script type="application/ld+json">{"dateModified":"2026-10-20"}</script>',{})['date'] is None

def test_republished_release_date_conflict_is_quarantined():
    html=b'<meta property="article:published_time" content="2026-05-06"><main><h1>Nekter selects a POS</h1><p>February 7, 2024 -- Company announced a partnership.</p></main>'
    assert article_metadata(html,{})['reason']=='conflicting-publication-and-dateline'

def test_new_source_paths_and_separate_card_dates():
    html=b'<article><a href="/resource-center/a-new-release">A new release</a><time>14 January 2026</time></article><article><a href="/resource-center/another-new-release">Another new release</a><time>May 6, 2026</time></article><a href="?collection_page=2">Next</a>'
    items,pages=discover(html,'https://example.com/resource-center','qu')
    assert items['https://example.com/resource-center/a-new-release']['date']=='2026-01-14'
    assert items['https://example.com/resource-center/another-new-release']['date']=='2026-05-06'
    assert 'https://example.com/resource-center?collection_page=2' in pages

def test_sitemap_lastmod_never_becomes_publication_date():
    items,_=discover(b'<?xml version="1.0"?><urlset><url><loc>https://example.com/blog/a-release</loc><lastmod>2026-10-20</lastmod></url></urlset>','https://example.com/sitemap.xml','meandu')
    assert items['https://example.com/blog/a-release']['date'] is None

def test_rss_publication_date():
    items,_=discover(b'<?xml version="1.0"?><rss><channel><item><title>A new launch</title><link>https://example.com/blog/launch</link><pubDate>Tue, 06 Oct 2026 08:00:00 GMT</pubDate></item></channel></rss>','https://example.com/feed','clover')
    assert items['https://example.com/blog/launch']['date']=='2026-10-06'

def test_supported_dates():
    assert parse_date('14 Nov 2025')=='2025-11-14'
    assert parse_date('November 4th, 2026')=='2026-11-04'
    assert parse_date('2026-02-30') is None

def test_digest_invalidates_changed_inputs_and_prunes_old_periods(monkeypatch):
    import radar.generation as generation
    from datetime import date
    calls=[]
    monkeypatch.setattr(generation,'periods',lambda _: [('week',date(2026,11,3),date(2026,11,9))])
    monkeypatch.setattr(generation,'checkpoint',lambda _: None)
    def draft(*args):
        calls.append(args)
        return {'headline':'An update','top_moves':[{'text':'A new checkout','event_ids':['e1']}],'trends':[],'new_entrants':[],'so_what_for_sunday':[],'quiet_competitors':['toast']}
    monkeypatch.setattr(generation,'request',draft)
    state={'events':[{'id':'e1','competitor_id':'toast','event_date':'2026-11-05','reviewed':True,'importance':4,'summary':'New checkout'}], 'digests':{'obsolete':{'headline':'Old'}}}
    generation.digests(state,False)
    assert len(calls)==1 and 'obsolete' not in state['digests']
    assert 'toast' not in next(iter(state['digests'].values()))['quiet_competitors']
    generation.digests(state,False)
    assert len(calls)==1
    state['events'][0]['summary']='Corrected checkout description'
    generation.digests(state,False)
    assert len(calls)==2

def test_toast_archive_links_do_not_expand_older_or_duplicate_page_one():
    html=b'<a href="/?date=2026-08-01&page=1">1</a><a href="/?date=2026-08-01&page=2">2</a><a href="/?date=2026-08-01&show_older=1">Older</a><a href="/?page=2">2</a>'
    _,pages=discover(html,'https://updates.toasttab.com/?date=2026-08-01','toast')
    assert not any('show_older' in u or 'page=1' in u or u.endswith('?page=2') for u in pages)
    assert 'https://updates.toasttab.com?date=2026-08-01&page=2' in pages

def test_maintenance_and_translations_do_not_inflate_news():
    from radar.competitors.backfill import noise_reason
    base={'title':'A release','url':'https://releasenotes.shift4.com/announcements/release','competitor_id':'shift4','importance':3}
    assert noise_reason({**base,'title':'Canary Q3-R2'})=='maintenance-or-release-preview'
    assert noise_reason({**base,'url':'https://releasenotes.shift4.com/announcements/novidades-promo'})=='translated-release-duplicate'
    assert noise_reason({**base,'routine_bugfix':True})=='routine-bugfix'
    assert noise_reason({**base,'importance':None}) is None

def test_article_headline_is_not_truncated_social_metadata():
    html=b'<meta property="og:title" content="Short truncated head"><main><h1>The complete announcement headline</h1><p>DATE: October 29, 2026</p><p>Bug Fix</p></main>'
    meta=article_metadata(html,{'date':'2026-10-29'})
    assert meta['title']=='The complete announcement headline'
    assert meta['routine_bugfix'] is True

def test_restaurant_scope_excludes_golf_and_retail_only_stories():
    from radar.competitors.backfill import noise_reason
    base={'title':'A golf booking launch','url':'https://example.com/news/a','competitor_id':'lightspeed','importance':3,'event_type':'product_launch'}
    assert noise_reason(base)=='non-restaurant-sector'
    assert noise_reason({**base,'title':'AI for Retail and Hospitality'}) is None
    assert noise_reason({**base,'title':'New Chief Executive for Retail','event_type':'leadership'}) is None

def test_discovery_does_not_replace_an_existing_classified_event():
    from radar.competitors.dedupe import dedupe
    base={'id':'e1','competitor_id':'olo','event_date':'2026-10-20','url':'https://example.com/launch','title':'A new launch'}
    existing={**base,'source_kind':'news','reviewed':True,'summary':'A checked summary'}
    discovered={**base,'source_kind':'newsroom','reviewed':False,'summary':None}
    assert dedupe([discovered,existing])==[existing]

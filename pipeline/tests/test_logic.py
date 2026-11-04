import pytest
from radar.web.signals import detect
from radar.web.menu_prices import extract
from radar.venues.classify import classify
from radar.venues.conflate import conflate
from radar.groups.cluster import cluster
from radar.customers.match import match
from radar.scoring.score import score
from radar.competitors.dedupe import dedupe,canonical
from radar.outreach.generate import guard
from radar.cities.expand import next_city
from radar.config import load

@pytest.mark.parametrize('category,vendor,pattern',[(category,vendor,pattern) for category,vendors in load('signal_patterns.yaml').items() if isinstance(vendors,dict) for vendor,patterns in vendors.items() for pattern in patterns])
def test_patterns_compile(category,vendor,pattern):
    import re
    re.compile(pattern)

@pytest.mark.parametrize('kind,value,html',[
 ('pos','toast','<a href="https://order.toasttab.com/order">Order</a>'),('pos','clover','<a href="https://clover.com/online-ordering">Order</a>'),('pos','lightspeed','<script src="https://lightspeedhq.com/a"></script>'),('pos','ncr_aloha','Aloha online ordering'),('pos','micros','Micros Simphony'),('pos','square','<a href="https://squareup.com/x">Order</a>'),('pos','spoton','<a href="https://order.spoton.com">Order</a>'),('pos','upserve','<a href="https://upserve.com">Order</a>'),('reservations','resy','<iframe src="https://resy.com/x"></iframe>'),('reservations','opentable','<a href="https://opentable.com/x">Book</a>'),('reservations','sevenrooms','<a href="https://sevenrooms.com/x">Book</a>'),('reservations','tock','<a href="https://exploretock.com/x">Book</a>'),('reservations','yelp_res','<a href="https://yelp.com/reservations">Book</a>'),('ordering','olo','<a href="https://olo.com">Order</a>'),('ordering','chownow','<a href="https://chownow.com">Order</a>'),('loyalty','paytronix','Paytronix rewards'),('loyalty','thanx','<a href="https://thanx.com">Rewards</a>'),('loyalty','como','<a href="https://como.com">Rewards</a>'),('loyalty','leat','<a href="https://leat.com">Rewards</a>'),('pay_at_table','meandu','<a href="https://mryum.com">Pay</a>'),('pay_at_table','qodeup','<a href="https://qodeup.com">Pay</a>'),('pay_at_table','toast_order_pay','<a href="https://toasttab.com/x/order-and-pay">Pay</a>'),('sunday_link','sunday_link','<a href="https://sundayapp.restaurant">Pay</a>'),('aloha_pay_at_table','aloha_pay_at_table','Aloha Pay-at-table'),
 *[(k,'yes',t) for k,t in [('private_dining','Private dining'),('large_party','Groups of 10'),('events','Host your event'),('brunch','Brunch menu'),('bar_program','Craft cocktails'),('gift_cards','Gift cards'),('locations_page','Our locations')]]
])
def test_signal_examples(kind,value,html):
    signals=detect(html,'https://example.org')
    assert any(s['type']==kind and s['value']==value for s in signals)
    assert all(len(s['snippet'].split())<=20 for s in signals)

def test_hidden_text_not_semantic():
    assert not any(s['type']=='private_dining' for s in detect('<script>private dining</script>','https://example.org'))
def test_micros_requires_two_hits():assert not any(s['value']=='micros' for s in detect('a micros chip','https://example.org'))
def test_prices():
    result=extract('\n'.join(f'Steak dish ${v}' for v in range(10,30)))
    assert result['n_prices']==20 and result['median_main_price']==23.5 and result['price_band']=='$$'
def test_prices_insufficient():assert extract('Pasta $24')['price_band'] is None
@pytest.mark.parametrize('category,expected',[('italian_restaurant',True),('sports_bar',True),('coffee_shop',False),('fast_food_restaurant',False),('bakery',False),('unknown',False)])
def test_classification(category,expected):assert classify(category,.9)[0]==expected
def test_closed_and_low_confidence():assert not classify('restaurant',.5)[0] and not classify('restaurant',.9,True)[0]
def test_reservations_upgrade():assert classify('ambiguous',.9,reservation=True)[0]
def test_conflation():
    a=dict(name='Alpha Dining',lat=40.7,lng=-73.9,website_domain='alpha.com',sources=['overture']);b=dict(name='Alpha Dining NY',lat=40.7001,lng=-73.9,website_domain='',fsq_place_id='x',sources=['fsq'])
    rows=conflate([a],[b]);assert len(rows)==1 and rows[0]['fsq_place_id']=='x' and len(rows[0]['sources'])==2

def test_group_shared_domain():
    rows=[dict(id='1',name='A',website='https://dining.com/a'),dict(id='2',name='B',website='https://dining.com/b')]
    assert len(cluster(rows))==1

def test_generic_hosts_not_grouped():assert len(cluster([dict(id='1',name='A',website='https://toasttab.com/a'),dict(id='2',name='B',website='https://toasttab.com/b')]))==2

def test_customer_propagates():
    group={'name':'Parent','venues':[{'name':'Known Venue','signals':[]},{'name':'Other','signals':[]}]}
    assert match(group,[dict(brand='Known Venue',parent_group='',source_url='https://example.org')])['status']=='confirmed'

def test_customer_link_and_aloha():
    g=dict(name='X',venues=[dict(name='Y',signals=[dict(type='sunday_link',url='https://example.org')])]);assert match(g,[])['status']=='likely'
    g['venues'][0]['signals'][0]['type']='aloha_pay_at_table';assert match(g,[])['status']=='possible'

def test_excluded_not_scored():assert score({'customer_status':'confirmed'})['qualified'] is False

def test_score_exact():
    g=dict(venues=6,price_band='$$$',sit_down_share=1,pos='toast',private_dining=True,loyalty='thanx',reservations='resy',brunch=True,cities=['New York','Miami'],customer_status='none_found')
    s=score(g);assert s['fit']==97 and s['opportunity']==95.5 and s['total']==96.4
    g['competitor']='meandu';assert score(g)['total']==72.3

def test_unscored():assert score({'has_website':False})['total'] is None

def test_unknown_pos_score_lower():assert score(dict(venues=5,pos=None))['fit']<score(dict(venues=5,pos='toast'))['fit']

def test_dedupe():
    events=[dict(url='https://x.com/a?utm_source=x',title='A new restaurant product',event_date='2026-10-01',competitor_id='toast'),dict(url='https://x.com/a',title='A new restaurant product',event_date='2026-10-02',competitor_id='toast')]
    assert len(dedupe(events))==1

def test_outreach_guard():
    draft=dict(email_body='Paytronix 900',case_study_id='x',why_now=[])
    assert len(guard(draft,{'signals':[]},{'id':'x'}))==2

def test_expansion():
    rules=load('cities.yaml')['rules'];result=next_city([dict(name='Miami',qualified_groups=19)],[dict(name='Houston',market_full_service_establishments=2000)],rules)
    assert result['name']=='Houston' and 'Miami' in result['added_reason']

def test_expansion_unknown_counts():assert next_city([dict(name='Miami',qualified_groups=19)],[dict(name='Houston')],load('cities.yaml')['rules']) is None

def test_eval_requires_review():
    from radar.eval.metrics import metrics
    assert metrics([{'id':'a'}],[{'venue_id':'a','reviewed':'false'}])['n_reviewed']==0

def test_eval_precision_recall():
    from radar.eval.metrics import metrics
    result=metrics([{'id':'a','signals':[{'type':'pos','value':'toast'}]}],[{'venue_id':'a','reviewed':'true','pos':'toast'}])
    assert result['signals']['pos']['precision']==1 and result['signals']['pos']['recall']==1

def test_classification_not_public_transport():assert not classify('public_transport')[0]

def test_digest_drops_invented_references():
    from radar.competitors.digest import validate
    result=validate({'top_moves':[{'text':'made up','event_ids':['fake']},{'text':'real','event_ids':['a']}]},[{'id':'a','competitor_id':'toast'}],[])
    assert len(result['top_moves'])==1 and result['top_moves'][0]['text']=='real'

def test_entrant_approval():
    from radar.competitors.entrants import apply_approvals
    assert apply_approvals([{'id':'a'}],{})[0]['status']=='pending'
    assert apply_approvals([{'id':'a'}],{'a':{'status':'approved'}})[0]['status']=='approved'

def test_page_diff_ignores_nav():
    from radar.competitors.pages import visible_text,compare
    a=visible_text('<nav>Old navigation</nav><main>Same product</main>');b=visible_text('<nav>New navigation</nav><main>Same product</main>')
    assert compare(a,b) is None

def test_pdf_menu_prices():
    from pypdf import PdfWriter
    from pypdf.generic import DictionaryObject,NameObject,DecodedStreamObject
    from io import BytesIO
    from radar.web.menu_prices import extract_pdf
    writer=PdfWriter();page=writer.add_blank_page(width=612,height=792)
    font=DictionaryObject({NameObject('/Type'):NameObject('/Font'),NameObject('/Subtype'):NameObject('/Type1'),NameObject('/BaseFont'):NameObject('/Helvetica')})
    page[NameObject('/Resources')]=DictionaryObject({NameObject('/Font'):DictionaryObject({NameObject('/F1'):writer._add_object(font)})})
    stream=DecodedStreamObject();stream.set_data(('BT /F1 12 Tf 50 750 Td '+''.join(f'(Pasta special ${n}) Tj 0 -20 Td ' for n in range(20,30))+' ET').encode())
    page[NameObject('/Contents')]=writer._add_object(stream);buf=BytesIO();writer.write(buf)
    result=extract_pdf(buf.getvalue());assert result['n_prices']==10 and result['price_band']=='$$$'

def test_budget_reserves_before_spend(monkeypatch,tmp_path):
    import radar.budget as b
    monkeypatch.setattr(b,'WAREHOUSE',tmp_path);monkeypatch.setenv('OPENAI_BUDGET_USD','1')
    b.reserve(.8,'test');assert b.total()==.8
    with pytest.raises(b.BudgetExceeded):b.reserve(.3,'would exceed')
    assert b.total()==.8

def test_budget_rejects_nan(monkeypatch,tmp_path):
    import radar.budget as b
    monkeypatch.setattr(b,'WAREHOUSE',tmp_path)
    with pytest.raises(ValueError):b.reserve(float('nan'),'bad')

def test_generation_dry_run_does_not_call_api(monkeypatch):
    from radar.generation import outreach
    state={'groups':[dict(id='g',name='Group',venues=4,qualified=True,customer_status='none_found',case_study='parched',cities=['New York'],signals=[])]}
    result=outreach(state,dry_run=True)
    assert result['items']==1 and result['dry_run'] is True
    assert 'estimated_usd' in result['plans'][0]['estimate_per_attempt']
    assert state['outreach']=={}

def test_digest_periods_are_valid():
    from radar.generation import periods
    from datetime import date
    rows=periods(date(2026,11,2))
    assert len(rows)==68 and all(start<=end<=date(2026,11,2) for _,start,end in rows)

def test_batch_groups_25_items():
    from radar.competitors.classify import build_requests
    rows=build_requests([{'id':str(i),'title':'Source title'} for i in range(51)])
    assert len(rows)==3 and rows[0]['url']=='/v1/responses'

def test_batch_dry_run_has_no_network():
    from radar.competitors.classify import classify
    result=classify({'events':[{'id':'x','event_type':'unclassified','title':'Toast product'}]},dry_run=True)
    assert result['batch_requests']==1 and result['dry_run'] is True
    assert 'estimated_usd' in result['estimates'][0]

def test_price_source_excludes_wine_and_homepage():
    from radar.web.menu_prices import eligible_url
    assert eligible_url('https://example.org/dinner-menu.pdf')
    assert not eligible_url('https://example.org/wine-menu.pdf')
    assert not eligible_url('https://example.org/')

def test_conflation_preserves_source_objects():
    a=dict(name='Dining Room',lat=40.7,lng=-73.9,sources=[{'dataset':'overture','license':'CDLA-Permissive-2.0'}])
    b=dict(name='Dining Room',lat=40.7,lng=-73.9,sources=['foursquare'])
    result=conflate([a],[b]);assert len(result[0]['sources'])==2

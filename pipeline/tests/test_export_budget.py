"""Boundaries that matter when moving private collection state into a static app."""
import json
import pytest

@pytest.mark.parametrize("approved", [False, True])
def test_public_group_excludes_crawler_text_and_retired_drafts(approved):
    from radar.export.snapshot import public_group
    group={'id':'g','name':'Example','group_evidence':'private crawl body',
           'venue_rows':[{'id':'v','name':'Example','website':'https://example.org','lat':1,'lng':2,'city_id':'nyc','tel':'private','signals':[{'raw':'private'}],'group_evidence':'private'}],
           'signals':[{'type':'pos','value':'toast','url':'https://example.org','snippet':'word '*30,'confidence':.9}]*2,
           'outreach':{'guard_passed':approved,'email_body':'unsafe'}}
    result=public_group(group)
    assert 'private' not in json.dumps(result)
    assert 'outreach' not in result and 'group_evidence' not in result
    assert len(result['signals'])==1 and len(result['signals'][0]['snippet'].split())==20
    assert group['venue_rows'][0]['tel']=='private'  # No mutation of private state.

def test_settled_usage_releases_unused_reservation(monkeypatch,tmp_path):
    import radar.budget as budget
    monkeypatch.setattr(budget,'WAREHOUSE',tmp_path)
    monkeypatch.setenv('OPENAI_BUDGET_USD','1')
    item=budget.reserve(.9,'first')
    budget.settle(item,1000,1000,1,2,'test-model')
    assert budget.total()==pytest.approx(.003)
    budget.reserve(.9,'next')
    assert budget.usage()['pending_reserved_usd']==.9
    assert budget.usage()['input_tokens']==1000

def test_dry_run_cannot_construct_api_client(monkeypatch):
    import radar.llm as llm
    def forbidden(*args,**kwargs):raise AssertionError('Dry run constructed an API client')
    monkeypatch.setattr(llm,'OpenAI',forbidden)
    result=llm.generate('dry-run boundary',{'type':'object'},dry_run=True)
    assert result['configured'] and result['estimated_usd']>=0

def test_expansion_does_not_double_count_multicity_groups():
    from radar.cities.expand import next_city
    result=next_city([{'name':'A','qualified_groups':80},{'name':'B','qualified_groups':80}],
                     [{'name':'C','market_full_service_establishments':500}],
                     {'max_active_cities':7,'min_qualified_groups_per_city':25,'target_total_qualified_groups':150},
                     total_qualified=80)
    assert result['name']=='C' and '80 below 150' in result['added_reason']

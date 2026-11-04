"""Reference validation applies before any generated digest becomes public."""
def validate(digest:dict,events:list[dict],approved_entrants:list[dict])->dict:
    event_ids={e['id'] for e in events};competitor_ids={e['competitor_id'] for e in events};entrant_ids={e['id'] for e in approved_entrants if e.get('status')=='approved'}
    result=dict(digest)
    for key in ['top_moves','trends','so_what_for_sunday']:
        result[key]=[item for item in digest.get(key,[]) if item.get('event_ids') and set(item['event_ids']).issubset(event_ids) and set(item.get('competitor_ids',[])).issubset(competitor_ids)]
    result['new_entrants']=[item for item in digest.get('new_entrants',[]) if item.get('candidate_id') in entrant_ids]
    return result

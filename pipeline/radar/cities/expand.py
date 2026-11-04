def next_city(active:list[dict], candidates:list[dict], rules:dict,total_qualified:int|None=None)->dict|None:
    if len(active)>=rules['max_active_cities']:return None
    low=next((c for c in active if c.get('qualified_groups',0)<rules['min_qualified_groups_per_city']),None)
    total=total_qualified if total_qualified is not None else sum(c.get('qualified_groups',0) for c in active)
    if not low and total>=rules['target_total_qualified_groups']:return None
    known=[c for c in candidates if c.get('market_full_service_establishments') is not None]
    if not known:return None
    city=dict(max(known,key=lambda c:c['market_full_service_establishments']))
    city['added_reason']=f"{low['name']} yielded {low.get('qualified_groups',0)} qualified groups (<{rules['min_qualified_groups_per_city']})" if low else f"Total qualified groups {total} below {rules['target_total_qualified_groups']}"
    city['status']='active';return city

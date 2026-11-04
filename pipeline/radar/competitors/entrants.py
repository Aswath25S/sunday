def apply_approvals(candidates:list[dict],overrides:dict)->list[dict]:
    result=[]
    for row in candidates:
        override=overrides.get(row['id'],{})
        if isinstance(override,str):override={'status':override}
        state=override.get('status','pending')
        if state not in ('pending','approved','rejected'):raise ValueError('Invalid approval status')
        result.append({**row,'status':state,'reviewer_note':override.get('reviewer_note','')})
    return result

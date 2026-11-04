"""Transparent feature similarity against seed-supplied customer profiles."""
def match_proof(group:dict,cases:list[dict])->tuple[str|None,list[str]]:
    profiles={'parched':{'city':'New York','brunch':True},'four-corners':{'city':'Chicago','bar_program':True,'private_dining':True},'lettuce':{'city':'Chicago','large_group':True},'dineamic':{'city':'Chicago','bar_program':True},'parker':{'bar_program':True}}
    best=None;points=-1;reasons=[]
    for case in cases:
        p=profiles[case['id']];score=0;r=[]
        if p.get('city') in group.get('cities',[]):score+=2;r.append('Same city')
        for feature,title in [('brunch','Brunch program'),('bar_program','Bar program'),('private_dining','Private dining')]:
            if p.get(feature) and group.get(feature):score+=1;r.append(title)
        if p.get('large_group') and group.get('venues',0)>=10:score+=1;r.append('Large multi-venue group')
        if score>points and score>0:best=case['id'];points=score;reasons=r
    return best,reasons

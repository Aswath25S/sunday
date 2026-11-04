"""Spatially indexed source conflation; Overture fields take precedence."""
from collections import defaultdict
from math import radians, sin, cos, asin, sqrt, floor, ceil
import json
from rapidfuzz.fuzz import token_set_ratio


def distance(a:dict,b:dict)->float:
    lat1,lat2=radians(a['lat']),radians(b['lat'])
    dlat=lat2-lat1;dlon=radians(b['lng']-a['lng'])
    return 12742000*asin(min(1,sqrt(sin(dlat/2)**2+cos(lat1)*cos(lat2)*sin(dlon/2)**2)))


def conflate(primary:list[dict], secondary:list[dict])->list[dict]:
    result=[dict(v) for v in primary];grid=defaultdict(list);ids={};cell=.005
    def register(row):
        grid[(floor(row['lat']/cell),floor(row['lng']/cell))].append(row)
        for key in ('overture_id','fsq_place_id'):
            if row.get(key):ids[(key,row[key])]=row
    for row in result:register(row)
    for v in secondary:
        target=next((ids[(key,v[key])] for key in ('overture_id','fsq_place_id') if v.get(key) and (key,v[key]) in ids),None)
        if target is None:
            matches=[];y=floor(v['lat']/cell);x=floor(v['lng']/cell)
            radius=max(1,ceil(300/(111320*cell*max(.01,cos(radians(v['lat']))))))
            for iy in range(y-1,y+2):
                for ix in range(x-radius,x+radius+1):
                    for p in grid.get((iy,ix),[]):
                        d=distance(p,v)
                        same_domain=bool(p.get('website_domain') and p.get('website_domain')==v.get('website_domain'))
                        if (d<=75 and token_set_ratio(p['name'].lower(),v['name'].lower())>=85) or (d<=300 and same_domain):matches.append((d,p))
            if matches:target=min(matches,key=lambda pair:pair[0])[1]
        if target is not None:
            for key,value in v.items():
                if not target.get(key):target[key]=value
            target['sources']=list({json.dumps(s,sort_keys=True):s for s in target.get('sources',[])+v.get('sources',[])}.values())
            if v.get('fsq_place_id'):ids[('fsq_place_id',v['fsq_place_id'])]=target
        else:
            row=dict(v);result.append(row);register(row)
    return result

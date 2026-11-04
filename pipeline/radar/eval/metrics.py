"""Only reviewed human labels contribute to accuracy."""
def metrics(venues:list[dict],labels:list[dict])->dict:
    indexed={v['id']:v for v in venues};reviewed=[r for r in labels if str(r.get('reviewed','')).lower() in ('true','1','yes') and r['venue_id'] in indexed]
    result={};errors=[]
    for field in ['pos','reservations','private_dining','loyalty']:
        tp=fp=fn=0
        for row in reviewed:
            if row.get(field,'')=='':continue
            v=indexed[row['venue_id']];predicted={s['value'] for s in v.get('signals',[]) if s['type']==field}
            actual=row[field].lower().strip()
            expected=set() if actual in ('none','no','false','0','—') else {'yes'} if actual in ('true','1') else {actual}
            tp+=len(predicted&expected);fp+=len(predicted-expected);fn+=len(expected-predicted)
            if predicted!=expected and len(errors)<5:errors.append({'venue_id':v['id'],'field':field,'actual':sorted(expected),'predicted':sorted(predicted)})
        result[field]={'precision':tp/(tp+fp) if tp+fp else None,'recall':tp/(tp+fn) if tp+fn else None,'tp':tp,'fp':fp,'fn':fn}
    price_rows=[r for r in reviewed if r.get('price_band')]
    price_accuracy=sum((indexed[r['venue_id']].get('menu_price') or {}).get('price_band')==r['price_band'] for r in price_rows)/len(price_rows) if price_rows else None
    return {'n_reviewed':len(reviewed),'signals':result,'price_band_accuracy':price_accuracy,'example_errors':errors}

def backtest(customer_fits:list[float],all_fits:list[float])->dict:
    from statistics import median
    if not customer_fits or not all_fits:return {'n_customers':0,'median_percentile':None,'share_top_quartile':None}
    percentiles=[100*sum(v<=fit for v in all_fits)/len(all_fits) for fit in customer_fits]
    return {'n_customers':len(customer_fits),'median_percentile':median(percentiles),'share_top_quartile':sum(p>=75 for p in percentiles)/len(percentiles)}

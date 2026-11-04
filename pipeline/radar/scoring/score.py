"""Pure, config-driven scoring. No customer identity enters fit features."""
from radar.config import load

def score(features: dict, local_proof: bool = False) -> dict:
    c = load('scoring.yaml')
    if features.get('customer_status', 'none_found') != 'none_found':
        return dict(fit=None, opportunity=None, total=None, qualified=False, excluded=True)
    if features.get('has_website') is False:
        return dict(fit=None, opportunity=None, total=None, qualified=False, unscored=True)
    n = features.get('venues', 1)
    venue_score = 0 if n == 1 else 40 if n == 2 else 70 if n < 6 else 90 if n < 10 else 100
    pos = features.get('pos')
    fit_values = dict(venues=venue_score, price={'$':15, '$$':70, '$$$':100, '$$$$':85}.get(features.get('price_band'),50), sit_down=features.get('sit_down_share', 1)*100, pos=100 if pos in c['integrated_pos'] else 60 if not pos else 30)
    loyalty = features.get('loyalty')
    cities = len(features.get('cities', [features.get('city')]))
    op_values = dict(private_dining=100 if any(features.get(k) for k in ('private_dining','large_party','events')) else 0, loyalty=100 if loyalty in c['integrated_loyalty'] else 50 if loyalty else 0, reservations=100 if features.get('reservations') else 0, service=100 if features.get('brunch') or features.get('bar_program') else 0, multi_city=0 if cities<2 else 70 if cities==2 else 100)
    fit = sum(fit_values[k]*v for k,v in c['fit'].items())
    opportunity = sum(op_values[k]*v for k,v in c['opportunity'].items())
    multiplier = c['competition_multiplier'] if features.get('competitor') else 1
    proof = c['proof_bonus'] if local_proof else 0
    total = (c['blend']['fit']*fit+c['blend']['opportunity']*opportunity)*multiplier+proof
    return dict(fit=round(fit,1), opportunity=round(opportunity,1), competition_mult=multiplier, proof_bonus=proof, total=round(total,1), qualified=total>=c['threshold'], score_version=c['version'], fit_components=fit_values, opportunity_components=op_values)

"""Import a local OS Places Parquet extract; Portal authentication happens before this step."""
import hashlib
from pathlib import Path

import duckdb

from radar.groups.cluster import domain
from radar.venues.classify import classify

SOURCE_URL = 'https://docs.foursquare.com/data-products/docs/access-fsq-os-places'
REQUIRED_COLUMNS = {'fsq_place_id', 'name', 'latitude', 'longitude', 'date_closed', 'fsq_category_labels'}


def parse(path: Path, city: dict) -> list[dict]:
    west, south, east, north = city['bbox']
    result = []
    with duckdb.connect() as conn:
        columns = {c[0] for c in conn.execute('SELECT * FROM read_parquet(?) LIMIT 0', [str(path)]).description}
        missing = REQUIRED_COLUMNS - columns
        if missing:
            raise ValueError('Foursquare extract is missing required columns: ' + ', '.join(sorted(missing)))
        cursor = conn.execute(
            'SELECT * FROM read_parquet(?) WHERE longitude BETWEEN ? AND ? '
            'AND latitude BETWEEN ? AND ? AND date_closed IS NULL',
            [str(path), west, east, south, north],
        )
        names = [c[0] for c in cursor.description]
        for values in cursor.fetchall():
            row = dict(zip(names, values))
            labels = row.get('fsq_category_labels') or []
            if isinstance(labels, str):
                raise ValueError('fsq_category_labels must be an array, as in the published OS Places schema')
            category = ' '.join(labels)
            ok, reason = classify(category)
            if not ok or not row.get('fsq_place_id') or not row.get('name'):
                continue
            site = (row.get('website') or '').strip()
            if site and not site.startswith(('https://', 'http://')):
                site = 'https://' + site
            result.append(dict(
                id=hashlib.sha256(('fsq:' + row['fsq_place_id']).encode()).hexdigest()[:20],
                fsq_place_id=row['fsq_place_id'], name=row['name'], city_id=city['id'],
                lat=float(row['latitude']), lng=float(row['longitude']),
                website=site, website_domain=domain(site), has_website=bool(site),
                category=category, category_source='foursquare', is_full_service=ok,
                full_service_reason=reason,
                phone_present=bool(row.get('phone_present') or row.get('tel')),
                sources=[SOURCE_URL], signals=[], scanned=False,
            ))
    return result


def download(city: dict) -> Path:
    """Query the authenticated OS Places Iceberg table into a local, contact-free extract."""
    import json, os
    from datetime import datetime, timezone
    import pyarrow as pa
    import pyarrow.parquet as pq
    from pyiceberg.catalog import load_catalog
    from pyiceberg.expressions import And, EqualTo, GreaterThanOrEqual, LessThanOrEqual, IsNull
    from radar.config import RAW
    token = os.getenv('FSQ_ACCESS_TOKEN')
    if not token:
        raise RuntimeError('FSQ_ACCESS_TOKEN is missing from the local .env')
    out = RAW / 'foursquare' / (city['id'] + '.parquet')
    if out.exists():
        return out
    out.parent.mkdir(parents=True, exist_ok=True)
    catalog = load_catalog('fsq', **{'type':'rest','uri':'https://catalog.h3-hub.foursquare.com/iceberg','warehouse':'places','token':token,'header.X-Iceberg-Access-Delegation':'vended-credentials'})
    table = catalog.load_table(('datasets','places_os'))
    west,south,east,north = city['bbox']
    condition = And(EqualTo('country','US'), And(IsNull('date_closed'), And(GreaterThanOrEqual('longitude',west), And(LessThanOrEqual('longitude',east), And(GreaterThanOrEqual('latitude',south),LessThanOrEqual('latitude',north))))))
    arrow = table.scan(row_filter=condition, selected_fields=('fsq_place_id','name','latitude','longitude','date_closed','fsq_category_labels','website','tel')).to_arrow()
    # No telephone values or email fields reach disk or the published snapshot.
    arrow = arrow.append_column('phone_present', pa.array([bool(v) for v in arrow['tel'].to_pylist()])).drop(['tel'])
    temp=out.with_suffix('.partial');pq.write_table(arrow,temp);temp.replace(out)
    manifest={'city_id':city['id'],'source_url':SOURCE_URL,'catalog':'https://catalog.h3-hub.foursquare.com/iceberg','table':'datasets.places_os','snapshot_id':table.current_snapshot().snapshot_id,'fetched_at':datetime.now(timezone.utc).isoformat(),'rows':arrow.num_rows,'bbox':city['bbox'],'licence':'Apache-2.0'}
    out.with_suffix('.metadata.json').write_text(json.dumps(manifest,indent=2))
    return out

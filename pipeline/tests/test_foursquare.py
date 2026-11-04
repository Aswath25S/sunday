from pathlib import Path

import duckdb
import pytest

from radar.sources.foursquare import parse
from radar.venues.conflate import conflate

CITY = {'id': 'nyc', 'bbox': [-74.05, 40.57, -73.83, 40.88]}


def extract(tmp_path: Path) -> Path:
    path = tmp_path / 'places.parquet'
    with duckdb.connect() as conn:
        conn.execute('''CREATE TABLE places (
            fsq_place_id VARCHAR, name VARCHAR, latitude DECIMAL(10,6),
            longitude DECIMAL(10,6), date_closed DATE, fsq_category_labels VARCHAR[],
            website VARCHAR, tel VARCHAR, email VARCHAR)''')
        for id, name, lat, lng, closed, labels in [
            ('open', 'Example Dining', 40.7, -73.9, None, ['Italian Restaurant']),
            ('closed', 'Closed Dining', 40.7, -73.9, '2026-01-01', ['Restaurant']),
            ('outside', 'Distant Dining', 25.7, -80.1, None, ['Restaurant']),
            ('coffee', 'Coffee Shop', 40.7, -73.9, None, ['Coffee Shop']),
        ]:
            conn.execute('INSERT INTO places VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                         [id, name, lat, lng, closed, labels, 'example.com', 'test contact', 'test@example.com'])
        conn.execute('COPY places TO ? (FORMAT PARQUET)', [str(path)])
    return path


def test_import_filters_normalizes_and_removes_contacts(tmp_path):
    rows = parse(extract(tmp_path), CITY)
    assert len(rows) == 1
    row = rows[0]
    assert row['fsq_place_id'] == 'open'
    assert row['website'] == 'https://example.com'
    assert isinstance(row['lat'], float) and isinstance(row['lng'], float)
    assert row['phone_present'] is True
    assert 'tel' not in row and 'email' not in row
    primary = dict(id='overture-id', name='Example Dining', lat=40.7, lng=-73.9, website='', sources=['overture'])
    merged = conflate([primary], rows)
    assert len(merged) == 1 and merged[0]['id'] == 'overture-id'
    assert merged[0]['fsq_place_id'] == 'open'


def test_missing_schema_fails_explicitly(tmp_path):
    path = tmp_path / 'wrong.parquet'
    with duckdb.connect() as conn:
        conn.execute('COPY (SELECT 1 AS unexpected) TO ? (FORMAT PARQUET)', [str(path)])
    with pytest.raises(ValueError, match='missing required columns'):
        parse(path, CITY)

# Foursquare OS Places setup

The supplied token has been verified and the five city extracts have been collected. **FSQ Spatial Desktop is not required.** The local pipeline uses PyIceberg against the free Places OS catalog. It does not use the commercial Places API.

1. Create or sign in to a [Places Portal account](https://places.foursquare.com/).
2. Select the free OS Places dataset and generate an access token.
3. Put `FSQ_ACCESS_TOKEN=your-token` in the root **`.env`**, never `.env.example`, `web/`, or Vercel. The pipeline loads `.env` automatically. Keep OpenAI credentials in the same ignored file.
4. Install pipeline dependencies with `.venv/bin/pip install -e './pipeline[dev]'` if needed.
5. Run `npm run pipeline -- sources foursquare --city nyc`. Repeat with `miami`, `dallas`, `la`, and reference-only `chicago`. A local extract can instead be supplied as a positional Parquet path.
6. Run `npm run pipeline -- web scan-domains`, then `npm run pipeline -- groups prepare`. Cached source files and completed website scans are reused.
7. Run `npm run export:data`, `npm run build`, and `.venv/bin/python scripts/check_export.py`.

The REST catalog is `https://catalog.h3-hub.foursquare.com/iceberg`, warehouse `places`, table `datasets.places_os`. Credentials are supplied in memory and temporary storage credentials are never published. Imports preserve the actual snapshot ID, city box, fetch time and source URL. The downloaded snapshot was `4951497680500188670`.

Parquet extracts retain ID, name, coordinates, categories, website, closure date and a phone-present boolean. They discard telephone values. Overture fields take priority; secondary matches use 75 metres and name similarity ≥85, or the same website domain within 300 metres. Shared-domain proximity can merge neighbouring outlets incorrectly, so counts remain observed records rather than a verified estate size.

Sources: [access instructions](https://docs.foursquare.com/data-products/docs/access-fsq-os-places), [schema](https://docs.foursquare.com/data-products/docs/places-os-data-schema). OS Places is distributed under Apache 2.0; see the Method attribution and bundled licence notice.

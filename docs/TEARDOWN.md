# Teardown

This is a one-time snapshot. There are no scheduled tasks or background collection services.

1. Stop the local web server (Ctrl-C).
2. If you deploy to Vercel, delete its project when the demo is no longer needed, or retain the static site as a portfolio piece. No server environment variables are needed.
3. Revoke any dedicated local OpenAI key after generation is finished.
4. Delete `data/raw/` and `data/warehouse/` when local caches and working state are no longer needed. Preserve the committed, sanitised snapshot in `web/public/data/`.
5. Remove `.venv/` and `web/node_modules/` if reclaiming disk space. They are reproducible dependencies.

The committed site contains no individual contacts or model credentials. Its map requests public OpenFreeMap tiles; browser SQL uses bundled local assets.

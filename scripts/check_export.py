"""Inspect generated static content for accidental local credentials or API routes."""
from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[1]/'web/out'
if not root.exists():raise SystemExit('Run npm run build first.')
from dotenv import dotenv_values
secrets=[v.encode() for k,v in dotenv_values(root.parents[1]/".env").items() if v and ("KEY" in k or "TOKEN" in k)]
errors=[]
for path in root.rglob('*'):
    if not path.is_file():continue
    payload=path.read_bytes()
    if any(secret in payload for secret in secrets):errors.append(str(path.relative_to(root))+": contains a private credential")
    if path.suffix not in {'.html','.js','.json','.txt','.css'}:continue
    content=path.read_text(errors='replace')
    for pattern in [r'\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}',r'OPENAI_API_KEY\s*[:=]\s*["\'][^"\'\s]{8,}',r'https://api\.openai\.com',r'/Users/[^/]+/',r'/api/(?:radar|chat|generate|outreach)']:
        if re.search(pattern,content):errors.append(str(path.relative_to(root))+': matched '+pattern)
if (root/'api').exists():errors.append('An API route was exported')
if errors:
    print('\n'.join(errors));sys.exit(1)
print('Static export check passed: no detected model keys, local paths, model API calls or app API routes.')

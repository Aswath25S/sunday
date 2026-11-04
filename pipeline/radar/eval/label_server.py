"""Local-only human labelling page. Saves reviewed labels, never invents them."""
import csv, html
from http.server import BaseHTTPRequestHandler,HTTPServer
from urllib.parse import parse_qs
from radar.config import ROOT

def serve(port:int=8765):
    path=ROOT/'data/eval/signal_labels.csv'
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            rows=list(csv.DictReader(path.open()))
            row=next((r for r in rows if str(r.get('reviewed')).lower() not in ('true','1')),None)
            if not row:content='<h1>All sampled rows reviewed.</h1>'
            else:
                fields=''.join(f'<label>{html.escape(k)} <input name="{html.escape(k)}" value="{html.escape(row.get(k,""))}" required></label><br>' for k in ['pos','reservations','private_dining','loyalty','price_band'])
                content=f'<h1>Review the website</h1><p>Use “none” when absent.</p><a href="{html.escape(row.get("website",""))}" target="_blank" rel="noreferrer">Open restaurant website</a><form method="post"><input type="hidden" name="venue_id" value="{html.escape(row["venue_id"])}">{fields}<button>Save reviewed labels</button></form>'
            body=('<!doctype html><html><head><title>Table Radar · Label sample</title></head><body style="font:16px system-ui;max-width:650px;margin:50px auto;line-height:2">'+content+'</body></html>').encode()
            self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(body)
        def do_POST(self):
            if self.headers.get('Origin') not in (None,f'http://127.0.0.1:{port}',f'http://localhost:{port}'):
                self.send_error(403);return
            size=int(self.headers.get('Content-Length','0'))
            if size>10000:self.send_error(413);return
            values=parse_qs(self.rfile.read(size).decode());rows=list(csv.DictReader(path.open()))
            for row in rows:
                if row['venue_id']==values.get('venue_id',[''])[0]:
                    for key in ['pos','reservations','private_dining','loyalty','price_band']:row[key]=values.get(key,[''])[0][:100]
                    row['reviewed']='true'
            with path.open('w') as f:
                writer=csv.DictWriter(f,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)
            self.send_response(303);self.send_header('Location','/');self.end_headers()
    print(f'Human labelling: http://127.0.0.1:{port}',flush=True)
    HTTPServer(('127.0.0.1',port),Handler).serve_forever()

"""Local-only preview. Serve the built page and its artwork, never the workspace."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import webbrowser, sys, os
os.chdir(Path(__file__).resolve().parent)
class Web(SimpleHTTPRequestHandler):
    def send_head(self):
        if urlsplit(self.path).path not in ('/','/index.html','/island.js','/island.css',*('/'+p.as_posix() for ext in ('*.png', '*.webp') for p in Path('assets').glob(ext))):
            return self.send_error(404)
        return super().send_head()
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',8765),Web) as server:
        print('Word Evolution Island   http://127.0.0.1:8765/   (Ctrl+C to stop)',flush=True)
        if '--open' in sys.argv:
            webbrowser.open('http://127.0.0.1:8765/')
        server.serve_forever()

"""Run production UI against a disposable local campaign, with known dice."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
key = 'hmk-keepers-ledger-v1'
evidence = Path(os.environ.get('QA_SCREENS', '/tmp/hmk-94426'))
evidence.mkdir(parents=True, exist_ok=True)

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

@contextmanager
def isolated_browser(fixture, hook='', width=1510):
    http = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
    Thread(target=http.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{http.server_port}/'
    try:
        bundle = Path(os.environ.get('QA_BUNDLE', root / 'hmk-app.bundle.js')).read_text().rstrip()
        assert bundle.endswith('})();')
        with sync_playwright() as pw:
            chrome = pw.chromium.launch(executable_path=os.environ['CHROMIUM'],
              args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
            page = chrome.new_page(viewport={'width': width, 'height': 940})
            page.set_default_timeout(5000)
            dialogs, errors = [], []
            def route(r):
                request = r.request
                if not request.url.startswith(url):
                    return r.abort()
                if hook and 'hmk-app.bundle.js?' in request.url:
                    return r.fulfill(body=bundle[:-5] + hook + '})();', content_type='application/javascript')
                return r.continue_()
            page.route('**/*', route)
            page.on('dialog', lambda d: (dialogs.append(d.message), d.accept()))
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script('if(!localStorage.getItem(' + json.dumps(key) + '))localStorage.setItem('
                 + json.dumps(key) + ',' + json.dumps(json.dumps(fixture)) + ');')
            page.goto(url, wait_until='domcontentloaded')
            yield page, dialogs, errors
            chrome.close()
    finally:
        http.shutdown()

def make_fixture():
    fixture = json.loads(subprocess.check_output(
        ['node', str(root/'tools/audit-ency-94424/health-fixture.mjs'), str(root)], text=True))
    actor = fixture['characters'][0]
    actor['hmk']['healthState']['wounds'] = []
    actor['hmk']['injuries'] = []
    fixture['campaignClock']['events'] = fixture['campaignClock']['events'][:1]
    fixture['inventory'] = []
    return fixture, actor

def stored(page):
    return json.loads(page.evaluate('key=>localStorage.getItem(key)', key))

def view(page, name):
    page.locator(f'[data-nav="{name}"]').first.click()

def emit(value):
    print(json.dumps(value, ensure_ascii=False), flush=True)

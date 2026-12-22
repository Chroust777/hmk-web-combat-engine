"""Audit the production UI on a local HTTP server and a disposable Chromium profile."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
import subprocess
expected = sys.argv[2] == "true"
fixture = subprocess.check_output(["node", str(Path(__file__).with_name("health-fixture.mjs")), str(root)], text=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/'
qa=Path(os.environ.get('QA_SCREENS', '/tmp/hmk-ency-audit'))
qa.mkdir(parents=True,exist_ok=True)
key='hmk-keepers-ledger-v1'

def view(page,name):
    page.locator(f'[data-nav="{name}"]').first.click()

def snapshot(page):
    return page.evaluate('key=>localStorage.getItem(key)',key)

with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
    page=chrome.new_page(viewport={'width':1510,'height':910})
    page.set_default_timeout(5000)
    page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
    page.add_init_script('if(!localStorage.getItem('+json.dumps(key)+'))localStorage.setItem('+json.dumps(key)+','+json.dumps(fixture)+');')
    alerts=[]; errors=[]
    page.on('dialog',lambda dialog:(alerts.append(dialog.message),dialog.accept()))
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url,wait_until='domcontentloaded')
    page.locator('.castle-character',has_text='QA pacient').click()
    page.locator('[data-sheet-section=hazards]').click()
    page.locator('[data-wound-treatment=qa-blunt]:visible').click()
    form=page.locator('#hmk-treatment-form:visible')
    form.locator('[name=untreated]').check()
    form.locator('button[type=submit]').click()
    page.wait_for_function('k=>!!JSON.parse(localStorage.getItem(k)).characters[0].hmk.healthState.wounds[0].healing',arg=key)
    state=json.loads(snapshot(page))['characters'][0]['hmk']['healthState']['wounds'][0]['healing']
    assert state['healingRate']==4 and state['infectionPossible']==expected,(state,alerts,errors)
    page.reload(wait_until='domcontentloaded')
    assert json.loads(snapshot(page))['characters'][0]['hmk']['healthState']['wounds'][0]['healing']==state
    assert not errors,errors
    print(json.dumps({'status':'PASS','infectionPossible':expected,'healingRate':4,'tested':'Zdraví & Expozice > bez ošetření > uložení > reload','alerts':alerts},ensure_ascii=False))
    chrome.close()
http.shutdown()

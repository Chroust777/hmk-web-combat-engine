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
fixture=(root/"tools/audit-kuzhai-94417/fixtures/miner.json").read_text()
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
    page.set_default_timeout(5500)
    page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
    page.add_init_script('if(!localStorage.getItem('+json.dumps(key)+'))localStorage.setItem('+json.dumps(key)+','+json.dumps(fixture)+');')
    errors=[]; notices=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('dialog',lambda dialog:(notices.append(dialog.message),dialog.accept()))
    page.goto(url,wait_until='domcontentloaded')
    view(page,'library')
    for tab, name, values in [
        ('melee','Dagger',('11','24')),
        ('ranged','Longbow (Draw 50)',('150','36')),
        ('armour','Leather Cap',('16','0.6')),
        ('shields','Buckler',('30','3','Block 5','Deflect 1')),
    ]:
        page.locator(f'[data-library-tab={tab}]').click()
        page.locator('#search').fill(name)
        row=page.locator('.folio-catalog-entry',has_text=name).first
        row.wait_for()
        cells=row.locator('.folio-catalog-field dd').all_inner_texts()
        assert all(any(value.replace('.',',') in c.replace('.',',') for c in cells) for value in values),(tab,cells)
        if tab=='shields':
            row.get_by_role('button',name='Vzít zdarma').click()
    def saved():return json.loads(snapshot(page))['inventory']
    shield = next(x for x in saved() if x['snapshot']['name']=='Buckler')
    assert all(shield['snapshot']['properties'][key]==value for key,value in {'quality':9,'shieldModifier':5,'deflect':1,'weightLb':3}.items()),shield
    page.locator('.castle-character').first.click()
    page.locator('[data-sheet-section=inventory]').click()
    assert page.get_by_text('Buckler',exact=False).count()>0
    page.reload(wait_until='domcontentloaded')
    assert shield in saved()
    assert not errors,errors
    print(json.dumps({'status':'PASS','catalogue':['Dagger','Longbow (Draw 50)','Leather Cap','Buckler'],'inventory':'Buckler také po reload','notices':notices},ensure_ascii=False))
    chrome.close()
http.shutdown()

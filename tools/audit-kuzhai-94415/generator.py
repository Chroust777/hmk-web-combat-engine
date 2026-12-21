"""One-click configured NPC creation in the production browser application."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json, os, sys
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path(sys.argv[1]).resolve()))
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1366,'height':920})
        errors=[]; notices=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        def dialog(d):
            notices.append(d.message)
            d.accept()
        page.on('dialog',dialog)
        page.goto(url,wait_until='domcontentloaded')
        page.locator('[data-nav=characters]').click()
        page.locator('[data-action=open-generator-config]').click()
        form=page.locator('#hmk-generator-config')
        form.locator('[name=name]').fill('QA Kúzhai · generátor')
        form.locator('[name=kind]').select_option('NPC')
        form.locator('[name=folk]').select_option('Kúzhai')
        form.locator('[name=occupation]').select_option('Clothier')
        form.locator('[name=profile]').select_option('artisan')
        form.locator('[name=description]').fill('Řemeslnice, která pečlivě pracuje s látkou.')
        form.locator('button[type=submit]').click()
        page.wait_for_function("""() => !document.documentElement.hasAttribute('data-hmk-automatic-creation')""",timeout=120000)
        data=page.evaluate("JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1'))")
        character=next((x for x in data.get('characters',[]) if x['name']=='QA Kúzhai · generátor'),None)
        assert character,(notices,errors)
        proof=character['hmk']['creation']
        assert proof['status']=='auto-generated' and character['kind']=='NPC' and character['occupation']=='Clothier', proof['status']
        assert len(proof['voiceProof']['rolls'])==3 and proof['values']['folkLanguageDistribution']
        assert all(proof['completed'].get(str(k)) for k in range(1,15))
        page.locator('[data-nav=characters]').click()
        page.locator('.character-card__open[data-open="'+character['id']+'"]').click()
        page.locator('button[data-sheet-section=projects]').click()
        page.reload(wait_until='domcontentloaded')
        reloaded=page.evaluate("JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1'))")
        assert next(x for x in reloaded['characters'] if x['id']==character['id'])==character
        assert not errors,errors
        print(json.dumps({'status':'PASS','kind':'NPC','folk':character['hmk']['folk'],'job':character['occupation'],'parent':character['hmk']['familyOccupation'],'errors':errors},ensure_ascii=False))
        browser.close()
finally: http.shutdown()

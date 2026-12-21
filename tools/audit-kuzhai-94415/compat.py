"""Reopen two complete, isolated v94.414 saves with the v94.415 application."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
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
        for fixture in sys.argv[2:]:
            old=json.loads(Path(fixture).read_text())
            char=old['characters'][0]
            key='hmk-keepers-ledger-v1'
            page=browser.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            serialized=json.dumps(old,ensure_ascii=False)
            page.add_init_script(f"""if(!localStorage.getItem({json.dumps(key)}))localStorage.setItem({json.dumps(key)},{json.dumps(serialized)});""")
            page.goto(url,wait_until='domcontentloaded')
            page.locator('[data-nav=characters]').click()
            page.locator('.character-card__open[data-open="'+char['id']+'"]').click()
            page.locator('button[data-sheet-section=projects]').click()
            page.reload(wait_until='domcontentloaded')
            changed=page.evaluate("JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1'))")
            assert changed['characters'][0]==char
            assert not errors,errors
            print(json.dumps({'status':'PASS','kind':char['kind'],'parent':char['hmk']['familyOccupation'],'voiceRolls':char['hmk']['creation']['voiceProof']['rolls'],'parentDie':char['hmk']['creation']['values']['wealthProof']['parentDie'],'errors':errors},ensure_ascii=False))
            page.close()
        browser.close()
finally: http.shutdown()

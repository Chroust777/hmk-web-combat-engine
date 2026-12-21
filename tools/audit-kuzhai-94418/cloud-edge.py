"""Two independent Chromium profiles using the production bundle and a simulated private Contents API."""
import ast
import base64
import gzip
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from threading import Thread
import time
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
fixture = Path(sys.argv[2]).resolve()
prepare = next(x.value.value for x in ast.parse((root/'tools/audit-kuzhai-94415/browser.py').read_text()).body
               if isinstance(x, ast.Assign) and any(t.id=='prepare' for t in x.targets if isinstance(t, ast.Name)))
key = 'hmk-keepers-ledger-v1'
record = json.loads(fixture.read_text())
actor = record['characters'][0]
ident = actor['id']
endpoint = 'https://api.github.com/repos/HmkAudit/qa-kuzhai'
contents = endpoint + '/contents/campaigns/hmk-ledger-cloud.json'
remote = {'sha': None, 'content': None, 'puts': 0, 'reads': 0}
evidence = {'mode': 'simulated GitHub Contents API, isolated Chromium profiles'}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

def intercept(route):
    req = route.request
    headers = {'access-control-allow-origin':'*','access-control-allow-methods':'GET,PUT,OPTIONS',
               'access-control-allow-headers':'*','content-type':'application/json'}
    if req.method=='OPTIONS':
        return route.fulfill(status=204, headers=headers, body='')
    if req.url==endpoint:
        code, body = 200, {'private':True,'default_branch':'main'}
    elif req.url==contents and req.method=='GET':
        remote['reads'] += 1
        code, body = (200,{'sha':remote['sha'],'content':remote['content'],'encoding':'base64'}) if remote['sha'] else (404,{})
    elif req.url==contents and req.method=='PUT':
        payload = req.post_data_json
        assert payload.get('sha') == remote['sha']
        remote['puts'] += 1
        remote['sha'] = 'sha'+str(remote['puts'])
        remote['content'] = payload['content']
        time.sleep(0.6)
        code, body = 200, {'content': {'sha':remote['sha']}}
    else:
        code, body = 404, {}
    route.fulfill(status=code, headers=headers, body=json.dumps(body))

def remote_actor():
    envelope = json.loads(base64.b64decode(remote['content']))
    payload = base64.b64decode(envelope['payload'])
    if envelope['encoding']=='gzip-base64':
        payload = gzip.decompress(payload)
    return next(c for c in json.loads(payload)['characters'] if c['id']==ident)

def stored_actor(page):
    return page.evaluate("([key,id])=>JSON.parse(localStorage.getItem(key))?.characters.find(c=>c.id===id)",[key,ident])

def nav(page, name, target=None):
    if target is None:
        page.locator(f'[data-nav="{name}"]').first.click()
    else:
        step_index=page.locator('.folio-creation-index')
        if step_index.get_attribute('open') is None:
            step_index.locator('summary').click()
        step_index.locator(f'[data-creation-step="{target}"]').click()

def credentials(page):
    form = page.locator('#hmk-cloud-connect-form')
    for name,value in [('owner','HmkAudit'),('repo','qa-kuzhai'),('token','qa-contents-api-fake')]:
        form.locator(f'[name="{name}"]').fill(value)
    form.locator('[name=rememberDevice]').uncheck()
    return form

def ready(page):
    page.wait_for_function("document.querySelector('[data-cloud-sidebar]')?.textContent.includes('✓ uloženo')")

def submit(page, action='next'):
    page.locator(f'#creation-step-form button[value="{action}"]').click()

server = ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
        errors=[]
        pages=[]
        for i in range(2):
            ctx = browser.new_context(viewport={'width':1450,'height':930})
            ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
            ctx.route('https://api.github.com/**',intercept)
            page = ctx.new_page()
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.on('dialog',lambda dialog:dialog.accept())
            pages.append(page)
        a,b = pages
        a.add_init_script("if (!localStorage.getItem("+json.dumps(key)+")) localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(record,ensure_ascii=False))+");")
        a.goto(url,wait_until='domcontentloaded')
        nav(a,'backup')
        credentials(a)
        a.locator('[data-cloud-action=create]').click()
        ready(a)
        nav(a,'characters')
        a.locator(f'.character-card__open[data-open="{ident}"]').click()
        a.locator('[data-action=creation-open]').click()
        nav(a,None,9)
        a.locator('#creation-step-form [name=estrangementRoll]').fill('5')
        submit(a)
        assert not stored_actor(a)['hmk']['creation']['values'].get('wealthProof')
        nav(a,None,13)
        nav(a,'backup')
        button = a.locator('[data-cloud-action=refresh]')
        assert button.is_disabled()
        ready(a)
        evidence['refreshEnabledAfterSave'] = button.is_enabled()
        expected = stored_actor(a)
        assert expected==remote_actor() and expected['hmk']['creation']['step']==13
        reads=remote['reads']
        if button.is_disabled():
            nav(a,'characters')
            nav(a,'backup')
        a.locator('[data-cloud-action=refresh]').click()
        a.wait_for_function("document.querySelector('[data-cloud-sidebar]')?.textContent.includes('✓ uloženo')")
        assert remote['reads']>reads,remote['reads']
        b.goto(url,wait_until='domcontentloaded')
        assert stored_actor(b) is None
        nav(b,'backup')
        with b.expect_navigation(wait_until='domcontentloaded'):
            credentials(b).locator('button[type=submit]').click()
        b.locator(f'[data-resume-creation="{ident}"]').first.wait_for(timeout=15000)
        b.locator(f'[data-resume-creation="{ident}"]').first.click()
        assert stored_actor(b)==expected
        b.evaluate(prepare,[expected,{'seed':17},[],1])
        submit(b)
        near = stored_actor(b)
        assert near['hmk']['creation']['step']==14 and near['hmk']['creation']['values'].get('wealthProof')
        b.evaluate(prepare,[near,{'seed':17},[],2])
        submit(b)
        ready(b)
        finished = stored_actor(b)
        assert finished==remote_actor() and all(finished['hmk']['creation']['completed'].get(str(i)) for i in range(1,15))
        b.reload(wait_until='domcontentloaded')
        b.locator(f'.character-card__open[data-open="{ident}"]').wait_for()
        assert stored_actor(b)==finished
        evidence.update(steps=[13,14],savedRevisions=remote['puts'],reads=remote['reads'],sameId=True,wealth=finished['hmk']['wealth'],errors=errors)
        assert not errors,errors
        evidence['status']='PASS' if evidence['refreshEnabledAfterSave'] else 'FAIL'
        print(json.dumps(evidence,ensure_ascii=False))
        assert evidence['refreshEnabledAfterSave'],'Načíst aktualizaci z cloudu zůstalo po dokončení zápisu neaktivní.'
finally:
    server.shutdown()

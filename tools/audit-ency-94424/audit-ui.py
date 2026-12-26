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
mode = sys.argv[2]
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
    chrome=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in ([1510] if mode=='base' else [1510,390,320]):
        page=chrome.new_page(viewport={'width':width,'height':910})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
        page.goto(url,wait_until='domcontentloaded')
        view(page,'encyclopedia')
        before=snapshot(page)
        row=page.locator('.hmk-ency-table tbody th').first
        color=row.evaluate('el=>getComputedStyle(el).color')
        if mode=='base':
            page.screenshot(path=str(qa/'base-desktop.png'))
            assert color=='rgb(223, 195, 150)',color
            print(json.dumps({'phase':'base','rowColor':color,'status':'REPRODUCED'}),flush=True)
            page.close()
            continue
        assert color=='rgb(29, 23, 16)',color
        assert page.locator('.hmk-ency-table thead th').first.evaluate('el=>getComputedStyle(el).color')=='rgb(255, 241, 210)'
        links=page.locator('.hmk-ency-contents a')
        hrefs=links.evaluate_all('(links)=>links.map(link=>link.getAttribute("href"))')
        assert len(set(hrefs))==len(hrefs)
        mobile=width<=1220
        toggle=page.locator('.hmk-ency-toggle')
        for href in hrefs:
            if mobile:toggle.click()
            anchor=page.locator(f'.hmk-ency-contents a[href="{href}"]')
            anchor.click()
            assert page.evaluate('document.activeElement.id')==href[1:],href
            assert anchor.get_attribute('aria-current')=='location'
            assert page.locator('.hmk-ency-contents [aria-current]').count()==1
            if mobile:assert toggle.get_attribute('aria-expanded')=='false'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert page.locator('.hmk-ency-contents').evaluate('el => Math.abs(el.getBoundingClientRect().top) < 70')
        steps=page.locator('.hmk-ency-creation-step')
        assert steps.count()==14
        assert steps.evaluate_all('(items)=>items.every(el=>el.querySelector("table") && el.querySelector(".hmk-ency-source"))')
        if mobile:toggle.click()
        page.locator('.hmk-ency-contents a[href="#hmk-encyklopedie-znameni"]').click()
        target=os.environ.get('QA_ANCHOR','znameni')
        if mobile:toggle.click()
        page.locator(f'.hmk-ency-contents a[href="#hmk-encyklopedie-{target}"]').click()
        if os.environ.get('QA_TARGET_SCREEN'):
            page.screenshot(path=str(qa/f'{target}-{width}.png'))
        if mobile:
            wide=page.get_by_role('region',name='Dílenské postupy',exact=True)
            assert wide.evaluate('el=>el.scrollWidth>el.clientWidth')
            wide.focus()
            assert wide.evaluate('el=>el===document.activeElement')
            wide.evaluate('el=>el.scrollLeft=el.scrollWidth')
            assert wide.evaluate('el=>el.scrollLeft>0')
            wide.evaluate('el=>el.scrollLeft=0')
            lead=wide.locator('tbody th').first
            assert lead.evaluate('el=>getComputedStyle(el).overflowWrap')=='normal'
        page.screenshot(path=str(qa/f'ency-{width}.png'))
        page.locator('[data-ency-search]').fill('physician')
        assert page.locator('[data-ency-skill]:visible').count()>0
        if mobile:
            toggle.click()
            toggle.press('Escape')
            assert toggle.get_attribute('aria-expanded')=='false'
        assert snapshot(page)==before
        assert not errors,errors
        print(json.dumps({'phase':'after','width':width,'links':len(hrefs),'steps':14,'rowColor':color,'status':'PASS','errors':errors}),flush=True)
        page.close()
    chrome.close()
http.shutdown()

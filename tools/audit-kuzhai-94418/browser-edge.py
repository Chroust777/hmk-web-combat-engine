"""Remaining Kúzhai revision paths in production Chromium with isolated saves."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import ast,copy,json,os,sys,traceback
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root=Path(sys.argv[1]).resolve(); work=Path(sys.argv[2]).resolve()
ref=root/'tools/audit-kuzhai-94415/browser.py'
prepare=next(x.value.value for x in ast.parse(ref.read_text()).body if isinstance(x,ast.Assign) and any(t.id=='prepare' for t in x.targets if isinstance(t,ast.Name)))
key='hmk-keepers-ledger-v1'

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source,outputfile)
        except (BrokenPipeError,ConnectionResetError): pass

http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/'

catalog=json.loads((work/'places.json').read_text())
schedule={f"realms-{spec['region']}":('alchemist',spec) for spec in catalog}
schedule.update({f"finish-{spec['region']}":('alchemist',spec) for spec in catalog})
schedule.update({'chain':('alchemist',None),'rolled-chain':('alchemist',None),
                 'karejia-guidance':('alchemist',None),'harn-elder-rejection':('alchemist',None),
                 'inactive-subdie':('alchemist',None),'manual-after-d1000':('alchemist',None)})
cases=schedule
def domain(actor):
    d=copy.deepcopy(actor)
    for k in ('step','skillStage'):
        d['hmk']['creation'].pop(k,None)
    return d

def run(name, fixture, target):
    record=json.loads((work/'fixtures'/f'{fixture}.json').read_text())
    actor=record['characters'][0]; original=actor
    c0=actor['hmk']['creation']; v0=c0['values']; folds=[]
    h0=actor['hmk']; audit=c0['auditEvents']
    notes=[]; errors=[]; notices=[]; clicks=0; stage='open'
    spec={'seed':int(actor['name'].split()[-1]),'region':int(v0.get('regionRoll') or 1),'cls':int(v0['classRoll']),
          'parent':int(v0['parentOccupationRoll']),'job':actor['occupation'],'background':int(v0['backgroundRoll']),
          'estrangement':int(v0['estrangementRoll'])}
    if h0['society']=='Kúzhan':
        spec['cls']=dict(zip(['Larkuz','Tolkuz','Azkuz','Erkuz','Zerkuz','Konkuz','Yankuz'],[1,16,26,46,51,81,100]))[h0['socialClass']]

    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
        mobile=name=='karejia-guidance'
        page=browser.new_page(viewport={'width':390,'height':844} if mobile else {'width':1450,'height':930},
                              reduced_motion='reduce')
        page.set_default_timeout(6800)
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
        page.on('pageerror',lambda error:errors.append(str(error)))
        def dialog(d):notices.append(d.message);d.accept()
        page.on('dialog',dialog)
        def click(loc):
            nonlocal clicks
            node=page.locator(loc).first if isinstance(loc,str) else loc.first
            node.click()
            clicks+=1
        def data():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",key)
        def state():return next(c for c in data()['characters'] if c['id']==actor['id'])
        def progress():return state()['hmk']['creation']
        def field(s):return page.locator('#creation-step-form [name="'+s+'"]')
        def submit(action='next'):click('#creation-step-form button[value="'+action+'"]')
        def commit(action='next'):
            prior=state();n=len(notices);submit(action);after=state()
            assert prior!=after,(stage,action,notices[n:],progress()['step'])
            return after['hmk']['creation']
        def click_index(n):
            steps=page.locator('.folio-creation-index')
            if steps.count() and steps.get_attribute('open') is None:click(steps.locator('summary'))
            click(f'.folio-creation-index [data-creation-step="{n}"]')
        def jump(n):
            if progress()['step']!=n:click_index(n)
            assert progress()['step']==n, (n,progress()['step'])
        def reopen():
            click('[data-nav=characters]')
            if page.locator(f'.character-card__open[data-open="{actor["id"]}"]').count():
                click(f'.character-card__open[data-open="{actor["id"]}"]')
                click('[data-action="creation-open"]')
            else:click(f'[data-resume-creation="{actor["id"]}"]')
        def shot(kind):
            if not os.environ.get('QA_SCREENSHOTS'):return
            shots=work/'screens';shots.mkdir(exist_ok=True)
            page.screenshot(path=str(shots/f'{name}-{kind}.png'))
        def reset_mystery_draft():
            # Restore approved physical evidence when the preparation helper fills
            # untouched fields while arranging only the newly required choices.
            v=progress()['values']
            for proof, fields in [
                ('graceProof',['graceDie','graceAspect']),
                ('psycheProof',['psycheDice','psycheTraitDie1','psycheTraitDie2','psycheTraitChoice1','psycheTraitChoice2'])
            ]:
                if not v.get(proof):continue
                for f in fields:
                    if not field(f).count() or field(f).is_disabled():continue
                    current=v.get(f)
                    if current is None and f=='graceDie':current=v['graceProof']['roll']
                    current=str(current or '')
                    if field(f).evaluate('(el)=>el.tagName')=='SELECT':field(f).select_option(current)
                    else:field(f).fill(current)
        def recover(finish=True, preferred_ritual=None):
            trail=[];last=None;rejected=[]
            for tick in range(160):
                before=state(); c=before['hmk']['creation'];v=c['values']
                if page.locator('[data-sheet-section=overview]').count():
                    assert finish
                    break
                step=c['step'];s=c['skillStage'] if step==12 else None
                if (step,s)!=last:
                    last=(step,s);trail.append(last);rejected=[]
                if step!=12 and step!=14 and c['completed'].get(str(step)):
                    dest=next((i for i in range(step+1,15) if not c['completed'].get(str(i))),14)
                    jump(dest);continue
                if step==14:
                    missing=[i for i in range(1,14) if not c['completed'].get(str(i))]
                    if missing:jump(missing[0]);continue
                    if not finish:break
                    if c['completed'].get('14'):
                        click('[data-creation-leave]');break
                if step==11 and before['hmk'].get('birthRegion')=='Dalkésh':
                    spec['job']=before['hmk']['familyOccupation']
                action,skill=page.evaluate(prepare,[before,spec,rejected,tick])
                if action=='talent-prereq':
                    d=page.locator('#creation-step-form details:has(button[value=talent-prereq])')
                    if d.get_attribute('open') is None:click(d.locator('summary'))
                if step==14:
                    reset_mystery_draft()
                    if preferred_ritual:
                        field('ritualSkill').select_option(preferred_ritual)
                        page.evaluate("""() => {const used=new Set;for (const el of document.querySelectorAll('select[name^=doctrineSubject]:enabled')) {
                          const x=[...el.options].find(o=>o.value&&!used.has(o.value));if (x){el.value=x.value;used.add(x.value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}""")
                assert state()==before,'draft changed persistent save'
                alert_count=len(notices)
                submit(action)
                after=state()
                if after==before:
                    if action=='skill' and skill:rejected.append(skill);continue
                    raise AssertionError(('continuation blocked',last,action,notices[alert_count:],list(c['completed'])))
                rejected=[]
            else:raise AssertionError(('navigation loop',last,notices[-6:]))
            folds.extend(trail)
        def set_birth(region, place=None, rolls=None):
            jump(5)
            field('birthRegion').select_option(region)
            assert field('birthRegion').input_value()==region,(region,field('birthRegion').input_value())
            assert field('venariveRoll').input_value()==''
            field('regionRoll').fill('')
            if rolls:
                field('venariveRoll').fill(str(rolls['venarive']))
                field('regionRoll').fill(str(rolls['realm']))
                for key in ('regionSubRoll','regionTribeRoll','nativeLanguageRoll','regionDialectRoll'):
                    if field(key).is_enabled():
                        field(key).fill(str(rolls.get(key,1)))
            else:
                field('birthplace').select_option(place['realm'])
                for key in ('regionTribeRoll','nativeLanguageRoll','regionDialectRoll'):
                    if field(key).is_enabled():
                        field(key).fill(str(place.get(key,1)))
            for key in ('nativeLanguageChoice','regionCommunityChoice','regionDialectChoice','regionAzeriDialectChoice'):
                if field(key).is_enabled():
                    options=field(key).locator('option')
                    assert options.count()>1,(region,key)
                    field(key).select_option(index=options.count()-1)
            previous=state()
            old=previous['hmk']['creation']
            retired=[k for k in ('regionSubRoll','nativeLanguageRoll','regionDialectRoll','regionTribeRoll')
                     if old['values'].get(k) and field(k).is_disabled()]
            h=commit()
            for key in retired:
                assert not h['values'].get(key),(region,key)
                events=[e for e in h['auditEvents'] if e.get('step')==5 and e.get('field')==key]
                assert events[-1]['type']=='roll-deactivated',(region,key,events[-1])
            assert h['auditEvents'][:len(old['auditEvents'])]==old['auditEvents']
            if place:
                assert state()['hmk']['birthplace']==place['realm'],state()['hmk']['birthplace']
            assert state()['hmk']['birthRegion']==region and h['attributeProof']==c0['attributeProof']
            if previous['hmk']['birthplace']!=state()['hmk']['birthplace']:
                assert not h['completed'].get('6') and not h['values'].get('wealthProof')
                assert not h['values'].get('gmBonusLanguageProof')
            notes.append({'region':region,'realm':state()['hmk']['birthplace'],'society':state()['hmk']['society'],
                          'language':state()['hmk'].get('nativeLanguage'),'input':rolls or 'direct'})
        def set_native():
            set_birth('Kúzhai (Elder Folk)',{'realm':'Ázadmêre Kingdom'})
        def finish_generation():
            h=state()['hmk']
            base={'Feudal':(14,32,'Jeweller'),'Feudal/Imperial':(14,32,'Jeweller'),
                  'Imperial':(16,32,'Jeweller'),'City-State':(16,32,'Jeweller'),
                  'Tributary':(17,32,'Jeweller'),'Viking':(17,32,'Jeweller'),
                  'Chélemby':(15,32,'Jeweller'),'Tribal':(8,50,'Hunter'),
                  'Tribal-Settled':(8,50,'Hunter'),'Kúzhan':(8,3,'Alchemist')}
            cls,parent,job=base[h['society']]
            spec.update(class20=cls,parent=parent,job=job,background=70)
            recover()
            a=state()
            c=a['hmk']['creation']
            assert all(c['completed'].get(str(i)) for i in range(1,15))
            assert c['values']['nativeRitualChoice']=='Sereniel'
            native_ritual=next(skill for skill in a['hmk']['skills'] if skill['name']=='Ritual (Sereniel)')
            assert {'stage':'Native Language / Religion','dp':2} in native_ritual['creationProof']['sources']
            assert c['values'].get('wealthProof')
            notes.append({'completed':True,'realm':a['hmk']['birthplace'],'occupation':a['occupation'],
                          'family':a['hmk']['familyOccupation'],'background':a['hmk']['background']})
            page.reload(wait_until='domcontentloaded');assert state()==a
            reopen()
        try:
            page.add_init_script("if (!localStorage.getItem("+json.dumps(key)+")) localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(record,ensure_ascii=False))+");")
            page.goto(url,wait_until='domcontentloaded')
            reopen()
            stage='edit'
            if name.startswith('realms-'):
                jump(5)
                field('birthRegion').select_option(target['region'])
                actual=field('birthplace').locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)')
                assert set(actual)=={p['realm'] for p in target['places']},(target['region'],actual)
                for place in target['places']:
                    set_birth(target['region'],place)
                    set_native()
                finish_generation()
            elif name.startswith('finish-'):
                # Start with the lexicographically first published Realm in each region.
                # Select a second location with each specific form branch in rolled-chain.
                set_birth(target['region'],target['places'][0])
                finish_generation()
            elif name=='karejia-guidance':
                region=next(r for r in catalog if r['region']=='Karéjia')
                set_birth('Karéjia',region['places'][0])
                jump(5)
                text=page.locator('#creation-step-form').inner_text()
                assert 'rodný Ritual Seréniel (2 DP' in text
                assert 'tři různá náboženství' not in text.casefold()
                shot('karejia-correct')
                jump(6)
                finish_generation()
            elif name=='harn-elder-rejection':
                jump(5)
                field('birthRegion').select_option('Hârn')
                field('regionRoll').fill('2')
                field('regionCommunityChoice').select_option(index=1)
                prior=state()
                submit()
                assert state()==prior and any('Elder Folk použijí vlastní tabulky' in s for s in notices)
                set_birth('Hârn',{'realm':'Káldôr Kingdom'})
                finish_generation()
            elif name=='chain':
                place=next(r for r in catalog if r['region']=='Karéjia')['places'][0]
                set_birth('Karéjia',place)
                finish_generation()
                jump(7)
                old=state()
                field('parentOccupationRoll').fill('40')
                h=commit()
                assert state()['hmk']['familyOccupation']!=old['hmk']['familyOccupation']
                assert not h['values'].get('wealthProof')
                field('backgroundRoll').fill('1')
                if field('backgroundTensRoll').count() and field('backgroundTensRoll').is_enabled():
                    field('backgroundTensRoll').fill('1')
                commit()
                jump(9);field('estrangementRoll').fill('5');commit()
                finish_generation()
                set_native()
                finish_generation()
            elif name=='inactive-subdie':
                set_birth('Tríerzòn',rolls={'venarive':850,'realm':100,'regionSubRoll':1})
                assert progress()['values'].get('regionSubRoll')=='1'
                set_birth('Áltôr',rolls={'venarive':1,'realm':12,'regionTribeRoll':61})
                assert progress()['values'].get('regionTribeRoll')=='61'
                finish_generation()
            elif name=='manual-after-d1000':
                set_birth('Palíthanè',rolls={'venarive':766,'realm':35,'regionDialectRoll':100})
                assert progress()['values']['venariveProof']['roll']==766
                set_native()
                h=progress()
                assert not h['values'].get('venariveProof')
                events=[e for e in h['auditEvents'] if e.get('step')==5 and e.get('field')=='venariveRoll']
                assert events[-1]['type']=='roll-deactivated' and events[-2]['roll']==766
                finish_generation()
            elif name=='rolled-chain':
                for region, v, r, other in [
                    ('Dalkésh',405,10,{'nativeLanguageRoll':2}),
                    ('Ázeryàn',8,98,{'regionSubRoll':1}),
                    ('Ivínia',631,80,{'regionSubRoll':1}),
                    ('Tríerzòn',850,100,{'regionSubRoll':1}),
                    ('Áltôr',1,12,{'regionTribeRoll':61}),
                    ('Hârn',577,84,{'regionTribeRoll':50}),
                    ('Palíthanè',766,35,{'regionDialectRoll':100})]:
                    set_birth(region,rolls={'venarive':v,'realm':r,**other})
                    finish_generation()
                set_native()
                finish_generation()
            stage='finish'
            if page.locator('#creation-step-form').count():recover()
            done=state()
            assert done['id']==original['id'] and all(done['hmk']['creation']['completed'].get(str(i)) for i in range(1,15))
            assert done['hmk']['creation']['auditEvents'][:len(audit)]==audit
            page.reload(wait_until='domcontentloaded');assert state()==done
            click('[data-nav=characters]');click(f'.character-card__open[data-open="{done["id"]}"]')
            click('[data-sheet-section=projects]');assert state()==done
            for k in ('items','inventory','journal','campaignClock'):
                assert data().get(k)==record.get(k),k
            assert not errors,errors
            return dict(case=name,status='PASS',fixture=fixture,target=(target or {}).get('region'),visits=folds,notes=notes,clicks=clicks,alerts=notices)
        except Exception as e:
            shot('failure')
            return dict(case=name,status='FAIL',fixture=fixture,target=(target or {}).get('region'),phase=stage,notes=notes,error=str(e),trace=traceback.format_exc(),visits=folds,clicks=clicks,alerts=notices,errors=errors)
        finally:browser.close()

if __name__=='__main__':
    chosen=set(sys.argv[3:]);assert chosen<=cases.keys(),chosen-cases.keys()
    results=[]
    try:
        with ThreadPoolExecutor(int(os.environ.get('QA_WORKERS','5'))) as pool:
            jobs=[pool.submit(run,n,*s) for n,s in cases.items() if not chosen or n in chosen]
            for j in as_completed(jobs):
                row=j.result();results.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
    finally:http.shutdown()
    raise SystemExit(any(r['status']!='PASS' for r in results))

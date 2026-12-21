"""Revisions of confirmed Kúzhai creation records in an isolated Chromium."""
import ast
from concurrent.futures import ThreadPoolExecutor, as_completed
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import copy
import json
import os
from pathlib import Path
import sys
import traceback
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
evidence_dir = Path(sys.argv[2]).resolve()
ref = root/'tools/audit-kuzhai-94415/browser.py'
prepare = next(x.value.value for x in ast.parse(ref.read_text()).body if isinstance(x,ast.Assign) and any(t.id=='prepare' for t in x.targets if isinstance(t,ast.Name)))
store_key='hmk-keepers-ledger-v1'

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass

http = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
Thread(target=http.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{http.server_port}/'

cases = [
    ('navigation','miner'), ('birthday','miner'), ('trait','miner'),
    ('class','miner'), ('family','armourer'), ('background','miner'),
    ('estrangement','miner'), ('aura','priest'), ('will','priest'), ('voice','npc'),
    ('morality','priest'), ('occupation','alchemist'), ('script','alchemist'),
    ('folkLanguages','alchemist'), ('familyScript','priest'), ('gmBonus','alchemist'),
    ('wealth','miner'), ('mysteries','mage'), ('strength','miner'), ('folk','miner'),
    ('noOp','priest'), ('backgroundLanguage','alchemist'), ('familyWithCity','alchemist'), ('sameBackground','alchemist'), ('veteran','miner'),
]

def clean_cursor(record):
    value=copy.deepcopy(record)
    c=value['hmk']['creation']
    for k in ('step','skillStage'):
        c.pop(k,None)
    return value

def changes(a,b,prefix=''):
    if isinstance(a,dict) and isinstance(b,dict):
        return [r for key in sorted(set(a)|set(b)) for r in changes(a.get(key),b.get(key),prefix+'.'+key)]
    if a==b:return []
    return [(prefix,str(a)[:260],str(b)[:260])]

def case(case_name, fixture):
    fixture_data=json.loads((evidence_dir/'fixtures'/f'{fixture}.json').read_text())
    original=fixture_data['characters'][0]
    name=original['name']
    old=original['hmk']['creation']; oldv=old['values']
    alerts=[]; errors=[]; visits=[]; notes=[]; clicks=0; stage='open'
    spec={'seed':int(name.split()[-1]),'region':oldv['regionRoll'],'cls':oldv['classRoll'],
          'parent':oldv['parentOccupationRoll'],'job':original['occupation'],'background':oldv['backgroundRoll'],
          'estrangement':oldv['estrangementRoll']}
    for field in ('region','cls','parent','background','estrangement'):
        spec[field]=int(spec[field])
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1450,'height':930})
        page.set_default_timeout(6500)
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
        page.on('pageerror',lambda error:errors.append(str(error)))
        def dialog(d): alerts.append(d.message);d.accept()
        page.on('dialog',dialog)
        def click(selector):
            nonlocal clicks
            node=page.locator(selector).first
            node.click()
            clicks+=1
        def state(): return page.evaluate("(name)=>JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1')).characters.find(c=>c.name===name)",name)
        def field(name): return page.locator('#creation-step-form [name="'+name+'"]')
        def submit(action='next'): click('#creation-step-form button[value="'+action+'"]')
        def goto_step(number):
            current=state()['hmk']['creation']['step']
            if current!=number:click(f'[data-creation-step="{number}"]')
            assert state()['hmk']['creation']['step']==number
        def reopened():
            click('[data-nav=characters]')
            click(f'.character-card__open[data-open="{original["id"]}"]')
            click('[data-action="creation-open"]')
        def pick_other(name):
            select=field(name)
            old_value=select.input_value()
            choice=next(x for x in select.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)') if x and x!=old_value)
            select.select_option(choice)
            return choice
        def committed(action='next'):
            prior=state()
            alert_count=len(alerts)
            submit(action)
            after=state()
            assert after!=prior,('commit blocked',case_name,stage,action,alerts[alert_count:])
            return after['hmk']['creation']
        def attrs(key,values):
            if key=='voi':
                click('[data-creation-edit-voice]')
            else:
                page.locator('#creation-attr-name').select_option(key)
                click('[data-creation-select-attr]')
            for i,n in enumerate(values):field(f'die{i}').fill(str(n))
            return committed('voice' if key=='voi' else 'attribute')
        def fill_new_wealth(family=None, own=None):
            field('wealthMethod').evaluate("(el)=>{if(el.tagName==='SELECT'){el.value='dice';el.dispatchEvent(new Event('change',{bubbles:true}));}}")
            for dice,rolls in [('familyDice',family),('occupationDice',own)]:
                if rolls:field(dice).fill(','.join(map(str,rolls)))
        def capture(tag):
            if os.environ.get('QA_SCREENSHOTS')=='1':
                directory=evidence_dir/'screens'
                directory.mkdir(exist_ok=True)
                page.screenshot(path=str(directory/f'{case_name}-{tag}.png'))
        try:
            page.add_init_script("if (!localStorage.getItem("+json.dumps(store_key)+")) localStorage.setItem("+json.dumps(store_key)+","+json.dumps(json.dumps(fixture_data,ensure_ascii=False))+");")
            page.goto(url,wait_until='domcontentloaded')
            reopened()
            stage='edit'
            edit_step={'navigation':9,'birthday':3,'trait':4,'class':6,'family':7,'background':8,
                       'estrangement':9,'aura':10,'will':10,'voice':10,'morality':10,'occupation':11,
                       'script':11,'folkLanguages':12,'familyScript':12,'gmBonus':12,
                       'wealth':13,'mysteries':14,'strength':10,'folk':1,'noOp':11,'backgroundLanguage':12,'familyWithCity':7,'sameBackground':8,'veteran':12}[case_name]
            goto_step(edit_step)
            assert clean_cursor(state())==clean_cursor(original),'Navigation changed confirmed data'
            if case_name=='navigation':
                click('[data-creation-back]')
                assert state()['hmk']['creation']['step']==8
                goto_step(9)
                field('estrangementRoll').fill('')
                click('[data-creation-leave]')
                assert clean_cursor(state())==clean_cursor(original)
                page.reload(wait_until='domcontentloaded')
                reopened()
                assert field('estrangementRoll').input_value()==str(oldv['estrangementRoll'])
                assert clean_cursor(state())==clean_cursor(original)
                goto_step(2)
                assert field('ageGroup').locator('option[value=Mature]').count()==1
                assert field('ageGroup').locator('option[value=Old], option[value=Young]').count()==0
                goto_step(14)
            elif case_name=='birthday':
                field('birthDay').fill('4')
                assert clean_cursor(state())==clean_cursor(original)
                c=committed()
                assert 'sunsignProof' in c['values'] and c['values']['sunsignProof']!=oldv['sunsignProof']
                assert not c['completed'].get('4') and 'Sunsign Skills' not in c['skillDP']
                assert c['values']['wealthProof']==oldv['wealthProof']
                notes.append('new birthday cleared traits and Sunsign DP')
                goto_step(14)
                submit()
                assert not state()['hmk']['creation']['completed'].get('14')
                capture('review-missing')
                goto_step(4)
            elif case_name=='trait':
                field('traitRoll').fill('')
                different=pick_other('sunsignTraits')
                c=committed()
                assert c['values']['sunsignTraits']==different and not c['values'].get('traitRoll')
                assert c['skillDP']==old['skillDP'] and c['values']['wealthProof']==oldv['wealthProof']
            elif case_name=='class':
                field('classDie').select_option('100')
                field('classRoll').fill('16')
                c=committed()
                assert state()['hmk']['socialClass']=='Tolkuz' and not state()['occupation']
                assert not {'parentOccupationProof','wealthProof','occupationProof'}.intersection(c['values'])
                spec.update(cls=16,parent=21,job='Mason',background=20)
            elif case_name=='family':
                old_variant=oldv['familyWeaponcrafterType']
                pick_other('familyWeaponcrafterType')
                c=committed()
                assert c['values']['familyWeaponcrafterType']!=old_variant and 'Family Skills' not in c['skillDP']
                assert not c['values'].get('wealthProof') and state()['occupation']==original['occupation']
            elif case_name=='background':
                field('backgroundRoll').fill('7')
                c=committed()
                assert state()['hmk']['background']=='City'
                assert 'Background Skills' not in c['skillDP'] and c['values']['wealthProof']==oldv['wealthProof']
                assert c['skillDP']['Family Skills']==old['skillDP']['Family Skills']
                spec.update(background=7)
            elif case_name=='sameBackground':
                field('backgroundRoll').fill('25')
                c=committed()
                assert state()['hmk']['background']=='City'
                assert c['skillDP']==old['skillDP'] and c['values']['wealthProof']==oldv['wealthProof']
                assert c['values']['backgroundCityLanguageDistribution']==oldv['backgroundCityLanguageDistribution']
                assert c['values']['startingElixirProof']==oldv['startingElixirProof']
            elif case_name=='estrangement':
                field('estrangementRoll').fill('96')
                c=committed()
                assert state()['hmk']['estrangement']=='Favourite 96'
                assert 'wealthProof' not in c['values'] and c['skillDP']==old['skillDP']
                spec.update(estrangement=96)
                goto_step(13)
                assert field('familyDice').input_value()==''
            elif case_name=='aura':
                c=attrs('aur',[6,6,6,6])
                assert state()['hmk']['attributes']['aur']==16
                assert not c['values'].get('arcaneTalentProof') and state()['hmk'].get('fateML') is None
                assert c['voiceProof']==old['voiceProof']
                assert c['values']['wealthProof']==oldv['wealthProof'],'Aura should leave Ritual Wealth unchanged'
                goto_step(11)
            elif case_name=='will':
                c=attrs('wil',[6,6,6,6])
                assert state()['hmk']['attributes']['wil']==21 and c['values']['arcaneTalentProof']==oldv['arcaneTalentProof']
                assert not c['values'].get('wealthProof'),'Changed Priest circle left old Wealth active'
                goto_step(13)
                assert field('occupationWealthDie').input_value()=='6' and field('occupationDice').input_value()==''
            elif case_name=='familyWithCity':
                field('parentOccupationRoll').fill('13')
                c=committed()
                assert state()['hmk']['familyOccupation']=='Apothecary'
                assert not c['values'].get('backgroundCityLanguageDistribution') and not c['values'].get('wealthProof')
                spec.update(parent=13,background=40)
            elif case_name=='voice':
                c=attrs('voi',[2,3,4])
                assert c['voiceProof']['score']==9 and len(c['voiceProof']['rolls'])==3
                assert c['attributeProof']==old['attributeProof'] and c['values']['wealthProof']==oldv['wealthProof']
                goto_step(14)
            elif case_name=='morality':
                assert oldv.get('startingDoctrineProof'),'Priest fixture missing current Doctrine'
                field('moralityDice').fill('1,2,3,6')
                field('moralityDropDie').select_option('4')
                c=committed()
                assert state()['hmk']['morality']==8 and c['values']['moralityProof']['omittedDie']==4
                assert 'startingDoctrineProof' not in c['values'] and c['values']['wealthProof']==oldv['wealthProof']
                goto_step(14)
            elif case_name=='occupation':
                spec.update(job='Physician')
                action,_=page.evaluate(prepare,[state(),spec,[],20])
                assert action=='next'
                c=committed()
                assert state()['occupation']=='Physician' and c['values']['occupationProof']['name']=='Physician'
                assert 'startingElixirProof' not in c['values'] and 'wealthProof' not in c['values']
                assert c['skillDP']['Family Skills']==old['skillDP']['Family Skills']
            elif case_name=='script':
                selected=pick_other('occupationScriptChoice')
                c=committed()
                assert c['values']['occupationScriptChoice']==selected and c['values']['wealthProof']==oldv['wealthProof']
                assert c['skillDP']['Family Skills']==old['skillDP']['Family Skills']
            elif case_name=='folkLanguages':
                slots=page.locator('[data-hmk-dp-pool=folkLanguageDistribution] select')
                for i,language in enumerate(['Kúzhan','Járin','Járin']):slots.nth(i).select_option(language)
                assert clean_cursor(state())==clean_cursor(original)
                c=committed()
                assert c['values']['folkLanguageDistribution']=='Kúzhan=1; Járin=2'
                assert c['values']['gmBonusLanguageProof']==oldv['gmBonusLanguageProof'] and c['values']['wealthProof']==oldv['wealthProof']
            elif case_name=='familyScript':
                committed()
                committed()
                assert state()['hmk']['creation']['skillStage']==2
                selected=pick_other('familyScriptChoice')
                c=committed()
                assert c['values']['familyScriptChoice']==selected and c['skillDP']['Family Skills']==old['skillDP']['Family Skills']
            elif case_name=='gmBonus':
                field('gmBonusDecision').select_option('declined')
                c=committed('gmbonus')
                assert c['values']['gmBonusLanguageProof']['decision']=='declined'
                assert c['values']['folkLanguageDistribution']==oldv['folkLanguageDistribution']
            elif case_name=='wealth':
                w=oldv['wealthProof']
                new_family=[1]*len(w['familyRolls']);new_own=[1]*len(w['occupationRolls'])
                fill_new_wealth(new_family,new_own)
                c=committed()
                assert c['values']['wealthProof']['wealth']==6 and c['values']['wealthProof']['wealth']!=w['wealth']
                assert c['skillDP']==old['skillDP']
            elif case_name=='mysteries':
                field('graceDie').fill('19')
                field('graceAspect').select_option('')
                before=state()
                submit()
                assert state()==before,'Divine Grace accepted no Aspect'
                assert field('graceAspect').get_attribute('aria-invalid')=='true'
                capture('grace-missing')
                field('graceAspect').select_option(index=1)
                c=committed()
                assert c['values']['graceProof']['grace']==2 and c['values']['startingPvarSpellsProof']==oldv['startingPvarSpellsProof']
            elif case_name=='strength':
                c=attrs('str',[6,6,6,6])
                assert c['attributeProof']['str']['score']==20 and c['values']['wealthProof']==oldv['wealthProof']
                assert c['voiceProof']==old['voiceProof']
                goto_step(14)
            elif case_name=='folk':
                field('folkRoll').fill('')
                field('folk').select_option('Human')
                c=committed()
                assert not c['attributeProof'] and 'folkLanguageDistribution' not in c['values'] and not c['values'].get('wealthProof')
                goto_step(1)
                field('folk').select_option('Kúzhai')
                c=committed()
                assert state()['hmk']['folk']=='Kúzhai' and not c['completed'].get('10')
            elif case_name=='noOp':
                c=committed()
                assert c['completed'].get('14') and c['values'].get('startingDoctrineProof')==oldv['startingDoctrineProof'],('Unchanged occupation discarded Mysteries',changes(old,c)[:30])
                goto_step(12)
                for _ in range(8):committed()
                c=state()['hmk']['creation']
                assert c['completed'].get('14') and c['values'].get('startingDoctrineProof')==oldv['startingDoctrineProof'],'Unchanged Skills discarded Mysteries'
                goto_step(14)
            elif case_name=='veteran':
                for _ in range(6):committed()
                c=state()['hmk']['creation']
                assert c['skillStage']==6
                rounds=c['values']['veteranRoundProof']
                skill,dp=next((k,n) for k,n in rounds[0].items() if n>0)
                field('veteranRound').select_option('1')
                field('skillName').select_option(skill)
                field('skillDP').fill(str(dp-1))
                c=committed('skill')
                assert sum(c['values']['veteranRoundProof'][0].values())==4 and c['values']['veteranRoundProof'][1]==rounds[1]
                before=state()
                submit()
                assert state()==before,'Underfunded Veteran round was accepted'
                capture('round-needs-dp')
                page.reload(wait_until='domcontentloaded')
                assert state()==before
                click('[data-nav=characters]')
                click(f'[data-resume-creation="{original["id"]}"]')
                assert state()['hmk']['creation']['skillStage']==6
                field('veteranRound').select_option('1')
                option_values=field('skillName').locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)')
                fresh=next(k for k in ('Dancing','Swimming','Climbing','Riding','Awareness') if k in option_values and k not in rounds[0])
                field('skillName').select_option(fresh)
                field('skillDP').fill('1')
                c=committed('skill')
                assert c['values']['veteranRoundProof'][0][fresh]==1 and c['values']['veteranRoundProof'][1]==rounds[1]
            elif case_name=='backgroundLanguage':
                for _ in range(3):committed()
                city=page.locator('[data-hmk-dp-pool=backgroundCityLanguageDistribution] select:enabled')
                assert city.count()==3
                for slot in city.all():slot.select_option('Kúzhan')
                c=committed()
                assert c['values']['backgroundCityLanguageDistribution']=='Kúzhan=3' and c['values']['wealthProof']==oldv['wealthProof']
            updated=state()['hmk']['creation']
            assert updated['auditEvents'][:len(old['auditEvents'])]==old['auditEvents'],'Historical proof was modified'
            stage='finalise'
            current=None;rejected=[]
            for tick in range(140):
                before=state(); c=before['hmk']['creation']; v=c['values']
                step=c['step'];s=c['skillStage'] if step==12 else None
                if current!=(step,s):current=(step,s);visits.append(current);rejected=[]
                if step not in (12,14) and c['completed'].get(str(step)):
                    candidates=[i for i in range(step+1,15) if not c['completed'].get(str(i))]
                    goto_step(candidates[0] if candidates else 14)
                    continue
                if step==13 and c['completed'].get('13'):
                    goto_step(14);continue
                if step==14:
                    missing=[i for i in range(1,14) if not c['completed'].get(str(i))]
                    if missing:goto_step(missing[0]);continue
                    if c.get('status')=='review-required' and c['completed'].get('14'):
                        if page.locator('button[data-sheet-section="overview"]').count():break
                        if case_name in ('navigation','trait','noOp'):
                            click('[data-creation-leave]');break
                physical=[]
                if v.get('graceProof'):physical.extend(['graceDie','graceAspect'])
                if v.get('psycheProof'):physical.extend(['psycheDice','psycheTraitDie1','psycheTraitDie2','psycheTraitChoice1','psycheTraitChoice2'])
                frozen={name:field(name).input_value() for name in physical if step==14 and field(name).count()}
                action,skill=page.evaluate(prepare,[before,spec,rejected,tick])
                for field_name,value in frozen.items():
                    control=field(field_name)
                    if control.is_disabled():continue
                    if control.evaluate('(el)=>el.tagName')=='SELECT':control.select_option(value)
                    else:control.fill(value)
                if action=='talent-prereq':
                    summary=page.locator('#creation-step-form details:has(button[value=talent-prereq]) > summary')
                    if summary.locator('..').get_attribute('open') is None:click('#creation-step-form details:has(button[value=talent-prereq]) > summary')
                if step==14 and fixture=='priest' and before['occupation'].startswith('Priest'):
                    field('ritualSkill').select_option('Ritual (Siém)')
                    field('ritualClergy').select_option('yes')
                    page.evaluate("""() => {const panel=document.querySelector('#creation-step-form');const used=new Set; for(const s of panel.querySelectorAll('select[name^=doctrineSubject]:enabled')){const v=[...s.options].find(x=>x.value&&!used.has(x.value));if(v){s.value=v.value;used.add(v.value);s.dispatchEvent(new Event('input',{bubbles:true}));}}}""")
                assert state()==before,(current,changes(before,state())[:30])
                count=len(alerts)
                submit(action)
                after=state()
                if after==before:
                    if action=='skill' and skill:rejected.append(skill);continue
                    raise AssertionError(('continuation blocked',current,action,alerts[count:],list(c['completed'])))
                rejected=[]
                if step==14 and after['hmk']['creation']['completed'].get('14') and page.locator('button[data-sheet-section="overview"]').count():break
            else:raise AssertionError(('Exceeded confirmation budget',current,alerts[-6:]))
            done=state()
            assert all(done['hmk']['creation']['completed'].get(str(i)) for i in range(1,15))
            assert done['id']==original['id']
            if case_name=='aura':
                assert done['hmk']['fateML']==65 and done['hmk']['fatePoints']==original['hmk']['fatePoints']
                assert done['hmk']['creation']['values']['wealthProof']==oldv['wealthProof']
            if case_name=='will':
                assert done['hmk']['creation']['values']['wealthProof']['occupationDie']==6
            if case_name=='morality':
                assert done['hmk']['creation']['values']['startingDoctrineProof']['morality']==8
            page.reload(wait_until='domcontentloaded')
            assert state()==done, 'Refresh changed the confirmed character'
            click('[data-nav=characters]')
            click(f'.character-card__open[data-open="{original["id"]}"]')
            click('[data-sheet-section=projects]')
            assert state()==done
            stored=page.evaluate("JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1'))")
            for key in ('items','inventory','journal','campaignClock'):
                assert stored.get(key)==fixture_data.get(key), ('Unrelated persisted data changed',key)
            old_ledger=fixture_data['globalActionLedger']
            ledger=stored['globalActionLedger']
            assert ledger[:len(old_ledger)]==old_ledger
            assert all(receipt.get('minute') is None and not receipt.get('journalEventIds') and
                       not receipt.get('healthEventIds') for receipt in ledger[len(old_ledger):])
            assert not errors,errors
            return dict(case=case_name,fixture=fixture,status='PASS',clicks=clicks,visits=visits,alerts=alerts,notes=notes)
        except Exception as exc:
            capture('failure')
            return dict(case=case_name,fixture=fixture,status='FAIL',phase=stage,error=str(exc),trace=traceback.format_exc(),clicks=clicks,visits=visits,alerts=alerts,errors=errors)
        finally:browser.close()

if __name__=='__main__':
    selected=set(sys.argv[3:])
    results=[]
    try:
        with ThreadPoolExecutor(int(os.environ.get('QA_WORKERS','4'))) as executor:
            tasks=[executor.submit(case,*item) for item in cases if not selected or item[0] in selected]
            for task in as_completed(tasks):
                result=task.result()
                results.append(result)
                print(json.dumps(result,ensure_ascii=False),flush=True)
    finally:http.shutdown()
    raise SystemExit(any(r['status']!='PASS' for r in results))

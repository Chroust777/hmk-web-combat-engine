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

cases={
 'allLinks':('miner',None),'allLinksMobile':('npc',None),'newWizardGuard':('miner',None),
 'sameSunsign':('miner',None),'twoTraits':('miner',None),
 'sameRealm':('alchemist',None),'sameClass':('alchemist',None),'sameFamily':('alchemist',None),
 'sameEstrangement':('priest',None),'graceLower':('alchemist',None),'psycheLower':('alchemist',None),
 'appearanceStrength':('miner',None),'appearanceRegion':('alchemist','diaspora'),
 'handedness':('miner',None),'gmRestore':('alchemist',None),'optionalPool':('miner',None),
 'wrongWealth':('priest',None),'spellReplace':('mage',None),'talentReroll':('miner',None),
 'clergySwitch':('priest',None),'wealthConfirmedDraft':('miner',None),
 'diceSameFolk':('miner',None),'sameRegionDirect':('miner',None),'invalidBirthDate':('miner',None),
 'cityBudget':('alchemist',None),'staleWealthDraft':('miner',None),'rollButtons':('mage',None),'talentWithdraw':('miner',None),
}
regions={
 'azadmere':('miner',1,'Ázadmêre Kingdom'), 'erdar':('armourer',31,'Êrdar Kingdom'),
 'harhakeim':('npc',81,'Hârhakeim city'), 'kondasgel':('kondasgel',88,'Kóndasgel city'),
 'diaspora':('diaspora',3,'Káldôr Kingdom')
}
for origin,(fixture,_,__) in regions.items():
    for target in regions:
        if origin!=target and (origin!='diaspora' and target!='diaspora' or {origin,target}=={'azadmere','diaspora'}):
            cases[f'{origin}-{target}']=(fixture,target)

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
        mobile=name=='allLinksMobile'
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
            if name=='allLinks':
                node.evaluate("(b)=>{if(!b.getClientRects().length||b.disabled)throw Error('Link unavailable');b.click()}")
            else:node.click()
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
        def keep(*fields):
            for f in fields:assert progress()['values'].get(f)==v0.get(f),f'lost {f}'
        def valid_after():
            assert domain(state())==domain(original)
        def shot(kind):
            if not os.environ.get('QA_SCREENSHOTS'):return
            shots=work/'screens';shots.mkdir(exist_ok=True)
            page.screenshot(path=str(shots/f'{name}-{kind}.png'))
        def pick_other(f):
            v=field(f)
            old=v.input_value()
            nxt=next(x for x in v.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)') if x and x!=old)
            v.select_option(nxt)
            return nxt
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
        def apply_region(to_region):
            _,roll,label=regions[to_region]
            jump(5)
            if to_region=='diaspora':
                field('birthRegion').select_option('Hârn')
                field('regionRoll').fill('')
                field('birthplace').select_option(label)
                spec.update(class20=11,parent=30,job='Jeweller',background=70)
            else:
                field('birthRegion').select_option('Kúzhai (Elder Folk)')
                field('regionRoll').fill(str(roll))
                if h0['society']!='Kúzhan':spec.update(cls=26,parent=30,job='Jeweller',background=70)
            c=commit(); assert state()['hmk']['birthplace']==label
            assert not c['completed'].get('6') and not c['values'].get('wealthProof')
            assert c['attributeProof']==c0['attributeProof']
        try:
            page.add_init_script("if (!localStorage.getItem("+json.dumps(key)+")) localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(record,ensure_ascii=False))+");")
            page.goto(url,wait_until='domcontentloaded')
            reopen()
            stage='edit'
            if name in ('allLinks','allLinksMobile'):
                if mobile and not page.locator('.folio-creation-index').count():raise AssertionError('No mobile step index')
                count=0
                if mobile:
                    for source in [14,6,12]:
                        for target_step in [1,5,12,14]:
                            if source==target_step:continue
                            jump(source);jump(target_step);valid_after();count+=1
                else:
                    graph={i:[j for j in range(1,15) if j!=i] for i in range(1,15)}
                    stack=[14];path=[]
                    while stack:
                        if graph[stack[-1]]:stack.append(graph[stack[-1]].pop())
                        else:path.append(stack.pop())
                    order=path[::-1]
                    jump(order[0])
                    for dest in order[1:]:
                        jump(dest);valid_after();count+=1
                    assert count==182 and len(set(zip(order,order[1:])))==182
                notes.append({'directedLinks':count})
                jump(14)
            elif name=='newWizardGuard':
                click('[data-nav=characters]');click('[data-action=new-character]')
                page.locator('#creation-new-form [name=name]').fill('QA · uzamčené kroky')
                click('#creation-new-form button[type=submit]')
                actor=next(c for c in data()['characters'] if c['name']=='QA · uzamčené kroky')
                assert page.locator('.folio-creation-index [data-creation-step="14"]').count()==0
                assert page.locator('[data-creation-step-row="14"] [aria-disabled=true]').count()==1
                field('folk').select_option('Kúzhai')
                c=commit()
                assert c['step']==2
                jump_selector=page.locator('#creation-jump-select')
                future=jump_selector.locator('option[value="14"]')
                if future.count() and future.is_enabled():
                    click(page.locator('details:has(#creation-jump-select) > summary'))
                    jump_selector.select_option('14')
                    click('[data-creation-jump]')
                    assert progress()['step']==2,'Fallback dropdown opened an unvisited step'
                assert [v for v in field('ageGroup').locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)') if v]==['Mature']
                click('[data-creation-back]')
                assert progress()['step']==1
                assert field('folk').input_value()=='Kúzhai'
                fallback='details:has(#creation-jump-select)'
                if page.locator(fallback).get_attribute('open') is None:
                    click(fallback+' > summary')
                draft=domain(state())
                page.locator('#creation-jump-select').select_option('2')
                assert progress()['step']==1 and domain(state())==draft
                click('[data-creation-jump]')
                assert progress()['step']==2 and domain(state())==draft
                notes.append({'fallbackVisitedStep':2})
                actor=original
                reopen();jump(14)
            elif name=='diceSameFolk':
                jump(1);field('folkRoll').fill('94');c=commit()
                assert c['values']['folk']=='Kúzhai' and c['values']['folkRoll']=='94'
                keep('wealthProof','mysteriesProof','folkLanguageDistribution')
            elif name=='sameSunsign':
                jump(3);field('birthMonth').fill('12');field('birthDay').fill('10');c=commit()
                assert c['values']['sunsignProof']['primary']==v0['sunsignProof']['primary']
                assert c['values']['sunsignProof']['secondary']==v0['sunsignProof']['secondary']
                assert c['completed'].get('4') and c['skillDP']['Sunsign Skills']==c0['skillDP']['Sunsign Skills']
                keep('sunsignTraits','wealthProof','mysteriesProof')
            elif name=='invalidBirthDate':
                jump(3);prior=state();field('birthDay').fill('31');submit()
                assert state()==prior and field('birthDay').get_attribute('aria-invalid')=='true'
                field('birthDay').fill('1');commit()
            elif name=='twoTraits':
                jump(3);field('birthDay').fill('4');commit()
                page.evaluate(prepare,[state(),spec,[],5])
                field('sunsignTraits').select_option(index=1)
                field('traitRollSecondary').fill('')
                field('sunsignTraitSecondary').select_option('')
                prior=state();submit();assert state()==prior
                assert any('druhý Trait' in msg for msg in notices), notices
                jump(14);prior=state();submit();assert state()==prior
                link=page.locator('.folio-creation-revision-link[data-creation-step="4"]')
                assert link.count()==1
                click(link)
                assert progress()['step']==4
                assert field('sunsignTraitSecondary').count()==1
                shot('guided-traits')
            elif name in ('sameRealm','sameRegionDirect'):
                jump(5)
                if name=='sameRealm':field('regionRoll').fill('25')
                else:
                    field('regionRoll').fill('')
                    field('birthplace').select_option(h0['birthplace'])
                c=commit()
                assert state()['hmk']['birthplace']==h0['birthplace']
                assert c['skillDP']==c0['skillDP'] and all(c['completed'].get(str(i)) for i in range(1,15))
                keep('wealthProof','gmBonusLanguageProof','backgroundCityLanguageDistribution','folkLanguageDistribution','startingElixirProof')
            elif name=='sameClass':
                jump(6);field('classDie').select_option('100');field('classRoll').fill('49');c=commit()
                assert state()['hmk']['socialClass']==h0['socialClass'] and c['skillDP']==c0['skillDP']
                keep('parentOccupationProof','wealthProof','startingElixirProof','backgroundCityLanguageDistribution')
            elif name=='sameFamily':
                jump(7);field('parentOccupationRoll').fill('8');c=commit()
                assert state()['hmk']['familyOccupation']==h0['familyOccupation'] and c['skillDP']==c0['skillDP']
                assert str(c['values']['parentOccupationRoll'])=='8'
                keep('wealthProof','startingElixirProof','backgroundCityLanguageDistribution')
            elif name=='sameEstrangement':
                jump(9);field('estrangementRoll').fill('41');c=commit()
                assert state()['hmk']['estrangement']=='Accepted 41'
                keep('wealthProof','startingDoctrineProof')
            elif name=='graceLower':
                jump(14);prior=state();assert field('graceAspect').input_value()
                field('graceDie').fill('14')
                assert state()==prior
                assert field('graceAspect').is_disabled()
                shot('grace-inactive')
                c=commit();assert not c['values'].get('graceAspect') and not state()['hmk'].get('divineAspect')
                keep('startingElixirProof','psycheProof')
            elif name=='psycheLower':
                jump(14);prior=state();assert field('psycheTraitChoice1').input_value()
                field('psycheDice').fill('17')
                assert state()==prior and field('psycheTraitChoice1').is_disabled()
                shot('psyche-inactive')
                c=commit();assert c['values']['psycheProof']['traits']==[]
                keep('graceProof','startingElixirProof')
            elif name=='appearanceStrength':
                jump(10)
                field('heightChoice').select_option(index=1);field('weightExtraChoice').select_option('10')
                click('[data-appearance-save]')
                assert state()['hmk'].get('height') and state()['hmk'].get('weight')
                page.locator('#creation-attr-name').select_option('str')
                click('[data-creation-select-attr]')
                for i in range(4):field('die'+str(i)).fill('6')
                c=commit('attribute')
                assert c['attributeProof']['str']['score']==20
                assert not state()['hmk'].get('height') and not state()['hmk'].get('weight')
                field('heightChoice').select_option(index=1)
                field('weightExtraChoice').select_option('12')
                click('[data-appearance-save]')
                assert state()['hmk'].get('height') and state()['hmk'].get('weight')
                jump(14)
            elif name=='handedness':
                jump(1)
                pick_other('handednessChoice')
                prior=state();click('[data-appearance-save]');updated=state()
                assert updated!=prior and updated['hmk'].get('handedness')
                assert progress()['step']==1 and progress()['values']['wealthProof']==v0['wealthProof']
            elif name=='gmRestore':
                jump(12)
                field('gmBonusDecision').select_option('declined');c=commit('gmbonus')
                assert c['values']['gmBonusLanguageProof']['decision']=='declined'
                field('gmBonusDecision').select_option('granted')
                slots=page.locator('[data-hmk-dp-pool=gmBonusDistribution] select:enabled')
                assert slots.count()==4
                for sl in slots.all():sl.select_option('Hârnic')
                c=commit('gmbonus')
                assert c['values']['gmBonusLanguageProof']==v0['gmBonusLanguageProof']
                keep('folkLanguageDistribution','wealthProof')
            elif name=='optionalPool':
                jump(12)
                for _ in range(5):commit()
                c=progress();assert c['skillStage']==5
                pool=c['skillDP']['Optional Skills'];skill=next(k for k in pool if pool[k]>0)
                field('skillName').select_option(skill);field('skillDP').fill(str(pool[skill]-1));commit('skill')
                prior=state();submit();assert state()==prior
                assert page.locator('.folio-creation-step--invalid[data-creation-step-row="12"]').count()
                field('skillName').select_option(skill);field('skillDP').fill(str(pool[skill]));commit('skill')
                assert progress()['skillDP']['Optional Skills']==pool
            elif name=='wrongWealth':
                jump(13);prior=state()
                field('occupationWealthDie').fill('6');submit();assert state()==prior
                assert page.locator('.folio-creation-step--invalid[data-creation-step-row="13"]').count()
                field('occupationWealthDie').fill('4');c=commit()
                assert c['values']['wealthProof']==v0['wealthProof']
            elif name=='spellReplace':
                jump(14);old_spells=v0['startingPvarSpellsProof']['spells']
                old_ids={r['id'] for r in old_spells}
                options=field('pvarAssistedSpells').locator('option',has_text='Fývria:').filter(has_text='CL 1)').evaluate_all('(xs)=>xs.map(o=>o.value)')
                choice=next(v for v in options if v not in old_ids)
                field('pvarAssistedSpells').select_option(choice)
                c=commit()
                assert {p['id'] for p in c['values']['startingPvarSpellsProof']['spells']}=={choice}
                keep('wealthProof','psycheProof','arcaneResearchProof')
            elif name in ('talentReroll','talentWithdraw'):
                jump(12);commit()
                field('arcaneTalentD20').fill('20')
                required=page.evaluate("""async actor=>{const m=await import('/src/integration/hmk-arcane-talent.js');
                   const c=actor.hmk;try{m.arcaneTalentFromPhysical({aura:c.attributes.aur,folk:c.folk,ageGroup:c.ageGroup,d20:20,d100s:[]});return 0}
                   catch(e){const n=/právě ([0-9]+)/.exec(e.message);if(!n)throw e;return Number(n[1])}}""",state())
                assert required>0
                field('arcaneTalentD100s').fill(','.join(str(30+i) for i in range(required)))
                c=commit('talent')
                assert c['values']['arcaneTalentProof']['d20']==20 and c['values']['arcaneTalentProof']['generated']
                assert c['values']['wealthProof']==v0['wealthProof']
                if name=='talentWithdraw':
                    talent='Talent ('+c['values']['arcaneTalentProof']['generated'][0]+')'
                    while progress()['skillStage']<5:commit()
                    pool=progress()['skillDP']['Optional Skills']
                    donor=next(k for k,n in pool.items() if n>0)
                    field('skillName').select_option(donor);field('skillDP').fill(str(pool[donor]-1));commit('skill')
                    field('skillName').select_option(talent);field('skillDP').fill('1');commit('skill')
                    commit();commit();commit()
                    jump(12);commit()
                    field('arcaneTalentD20').fill('1')
                    field('arcaneTalentD100s').fill('')
                    c=commit('talent')
                    assert c['values']['arcaneTalentProof']['generated']==[] and talent not in c['skillDP']['Optional Skills']
                    assert sum(c['skillDP']['Optional Skills'].values())==4
                    keep('wealthProof')
            elif name=='clergySwitch':
                jump(14);field('ritualClergy').select_option('yes')
                page.evaluate("""() => {const used=new Set; for(const s of document.querySelectorAll('#creation-step-form select[name^=doctrineSubject]:enabled')){
                 const v=[...s.options].find(x=>x.value&&!used.has(x.value));if(v){s.value=v.value;used.add(v.value);s.dispatchEvent(new Event('input',{bubbles:true}));}}}""")
                c=commit()
                assert c['values']['startingDoctrineProof']['clergy'] and c['values']['startingDoctrineProof']['circle']==2
                keep('wealthProof','graceProof')
            elif name=='cityBudget':
                jump(12)
                for _ in range(3):commit()
                assert progress()['skillStage']==3
                pool=c0['skillDP']['Background Skills']
                donor=next(k for k,n in pool.items() if k!='Language' and n>0)
                field('skillName').select_option(donor);field('skillDP').fill(str(pool[donor]-1));commit('skill')
                field('skillName').select_option('Language');field('skillDP').fill('2')
                c=commit('skill');assert c['skillDP']['Background Skills']['Language']==2
                assert not c['values'].get('backgroundCityLanguageDistribution')
                slots=page.locator('[data-hmk-dp-pool=backgroundCityLanguageDistribution] select:enabled')
                assert slots.count()==6
                prior=state();submit();assert state()==prior
                for i,slot in enumerate(slots.all()):slot.select_option('Járin' if i<2 else 'Kúzhan')
                c=commit();assert c['values']['backgroundCityLanguageDistribution']=='Járin=2; Kúzhan=4'
                keep('wealthProof')
            elif name=='staleWealthDraft':
                jump(13)
                assert field('familyDice').input_value()
                commit()
                draft=page.evaluate("Object.keys(sessionStorage).filter(k=>k.includes('creation')||k.includes('folk'))")
                assert any(f'{actor["id"]}::13::' in k for k in draft),('Wealth draft lacked step identity',draft)
                jump(9);field('estrangementRoll').fill('96');commit();spec.update(estrangement=96)
                jump(13);assert field('familyDice').input_value()=='' and field('occupationDice').input_value()==''
                page.reload(wait_until='domcontentloaded');reopen()
                assert progress()['step']==13 and field('familyDice').input_value()==''
                shot('wealth-cleared')
            elif name=='rollButtons':
                tested=[]
                cursors=[(i,0) for i in range(1,15) if i!=12]+[(12,i) for i in range(8)]
                for step,skill_stage in cursors:
                    jump(step)
                    if step==12:
                        if skill_stage==0:
                            assert progress()['skillStage']==0
                        else:commit()
                    prior=state()
                    buttons=page.locator('#creation-step-form [data-hmk-creation-die]:visible')
                    for button in buttons.all():
                        name_field=button.get_attribute('data-hmk-creation-die')
                        target_field=field(name_field)
                        if target_field.is_disabled() or not button.is_visible():continue
                        faces=int(button.get_attribute('data-hmk-die-faces'))
                        click(button)
                        assert 1<=int(target_field.input_value())<=faces and state()==prior,(step,skill_stage,name_field)
                        tested.append([step,skill_stage,name_field,faces])
                    if step==6:
                        class_die=field('classDie')
                        for dice_value in ('20','100'):
                            class_die.select_option(dice_value)
                            button=page.locator('button[data-hmk-creation-die="classRoll"]')
                            assert button.get_attribute('data-hmk-die-faces')==dice_value
                            assert field('classRoll').get_attribute('max')==dice_value
                            click(button)
                            assert 1<=int(field('classRoll').input_value())<=int(dice_value)
                            assert state()==prior
                            tested.append([step,skill_stage,'classRoll switch',int(dice_value)])
                notes.append({'diceButtons':tested})
                assert len(tested)>=7
                jump(14)
            elif name=='wealthConfirmedDraft':
                jump(13)
                field('familyDice').fill('1,1,1,1')
                click('[data-creation-back]')
                c=progress();assert c['step']==12 and c['skillStage']==7
                jump(13)
                assert c['values']['wealthProof']==v0['wealthProof']
                assert field('familyDice').input_value()==v0['familyDice']
            elif target:
                if name=='appearanceRegion':
                    jump(14);field('complexionD100').fill('50');click('[data-appearance-save]')
                    assert state()['hmk'].get('complexion')
                apply_region(target)
                if name=='appearanceRegion':
                    assert state()['hmk'].get('complexion'), 'Kúzhai use the same complexion column in diaspora (p.427)'
                    assert state()['hmk']['appearanceProof']['rolls']['complexionD100']==50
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
            return dict(case=name,status='PASS',fixture=fixture,target=target,visits=folds,notes=notes,clicks=clicks,alerts=notices)
        except Exception as e:
            shot('failure')
            return dict(case=name,status='FAIL',fixture=fixture,target=target,phase=stage,error=str(e),trace=traceback.format_exc(),visits=folds,clicks=clicks,alerts=notices,errors=errors)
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

"""Live trait order and Escape cancellation against the production bundle."""
import json
import os
from pathlib import Path
import subprocess
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
from browser import emit, evidence, isolated_browser, make_fixture, stored, view

fixture,actor=make_fixture()
actor['hmk']['fatePoints']=2
fixture['inventory']=[dict(id='qa-coat',characterId=actor['id'],quantity=1,slot='carried',condition='',
    snapshot=dict(id='qa-coat',name='QA Plášť',category='other',properties=dict(weightLb=2,pricePence=36)))]

app=Path(sys.argv[1]).resolve()
traits=subprocess.check_output(['node','--input-type=module','-e',
    'import {GENERATOR_TRAIT_GROUPS as groups} from "./src/integration/hmk-generator-traits.js";console.log(JSON.stringify(groups))'],
    cwd=app,text=True)
traits=json.loads(traits)
baseline=os.environ.get('QA_BASELINE')=='1'

def run(width):
    with isolated_browser(fixture, hook=' ', width=width) as (page,dialogs,errors):
        view(page,'characters')
        before=stored(page)
        open_traits=page.locator('[data-action=open-generator-config]')
        open_traits.click()
        form=page.locator('#hmk-generator-config')
        report=form.evaluate('''(form,source)=>{
          const cmp=new Intl.Collator('cs').compare;
          return [...form.querySelectorAll('fieldset')].map((set,i)=>{
            const values=[...set.querySelectorAll('[name=trait]')].map(input=>input.value);
            const expected=[...source[i].traits].sort(cmp);
            return {name:set.querySelector('legend').textContent,count:values.length,
              sameValues:JSON.stringify([...values].sort(cmp))===JSON.stringify(expected),
              ordered:JSON.stringify(values)===JSON.stringify(expected)};
          });
        }''',traits)
        assert [x['name'] for x in report]==[x['name'] for x in traits]
        assert all(x['sameValues'] for x in report),report
        if baseline:
            assert not all(x['ordered'] for x in report)
            page.keyboard.press('Escape')
            assert form.is_visible()
            emit({'status':'REPRODUCED','groupsOutOfOrder':sum(not x['ordered'] for x in report),'escapeFromBodyClosed':False})
            return
        assert all(x['ordered'] for x in report),report
        page.keyboard.press('Escape')
        assert form.count()==0
        open_traits.click()
        chosen=form.locator('[name=trait][value="Štíhlý"]')
        chosen.check()
        form.locator('[name=trait][value="Hubený"]').check()
        form.locator('[name=description]').fill('Je to hubený muž, 33 let.')
        preview=form.locator('#generator-semantic-preview p').filter(has_text='Rysy')
        assert 'Štíhlý (výběr), Hubený (výběr)' in preview.inner_text()
        form.locator('[name=description]').press('Escape')
        assert form.count()==0
        open_traits.click()
        assert not chosen.is_checked()
        chosen.check()
        form.locator('[data-generator-reset-traits]').click()
        assert not chosen.is_checked()
        form.get_by_role('button',name='Zrušit',exact=True).click()
        assert form.count()==0 and stored(page)==before
        if width<600:
            assert not errors,errors
            emit({'status':'PASS','width':width,'groups':report,'escapeFromBody':True,'escapeFromField':True})
            return

        page.locator('[data-action=auto-random-character]').click()
        random=page.locator('#hmk-random-name-form')
        random.locator('[name=name]').fill('QA Bez uložení')
        random.locator('[name=name]').press('Escape')
        assert random.count()==0 and stored(page)==before

        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-edit]').click()
        edit=page.locator('#sheet-inline-form')
        edit.locator('[name=sheet_character_name]').fill('QA dočasné jméno')
        edit.locator('[name=sheet_character_name]').press('Escape')
        assert edit.count()==0 and stored(page)==before
        page.locator('[data-sheet-section=inventory]').click()
        page.locator('[data-edit-inv=qa-coat]').click()
        inventory=page.locator('#inventory-edit-form')
        assert inventory.is_visible()
        page.keyboard.press('Escape')
        assert inventory.count()==0 and stored(page)==before

        view(page,'skills')
        page.locator('[data-skill-tab=value]').first.click()
        page.locator('[data-hmk-sv-choice-type=ordinary]').select_option('Jumping')
        page.locator('[data-hmk-sv-open-595=ordinary]').click()
        skill=page.locator('#skill-value-form')
        skill.locator('[name=rollA]').fill('41')
        skill.locator('[data-hmk-skill-accept-93916=rollA]').click()
        skill.locator('[type=submit]').first.click()
        page.locator('[data-fate-invite-use]').click()
        fate=page.locator('dialog.hmk-fate-dialog-93866')
        assert fate.is_visible()
        fate.locator('[name=fateRoll]').fill('5')
        fate.locator('[name=fateRoll]').press('Escape')
        fate.wait_for(state='detached')
        assert stored(page)==before

        view(page,'characters')
        open_traits.click()
        form.locator('[name=name]').fill('QA zastavené generování')
        form.locator('[type=submit]').click()
        progress=page.locator('.hmk-auto-generation-overlay')
        assert progress.is_visible()
        page.keyboard.press('Escape')
        progress.wait_for(state='detached',timeout=20000)
        assert not any(c['name']=='QA zastavené generování' for c in stored(page)['characters'])
        for key in ('characters','journal','inventory'):
            assert stored(page)[key]==before[key],key

        view(page,'characters')
        page.locator('[data-action=new-character]').first.click()
        create=page.locator('#creation-new-form')
        create.locator('[name=name]').fill('QA Ověření Esc')
        create.locator('[type=submit]').click()
        creation=page.locator('#creation-step-form')
        assert creation.is_visible()
        created=stored(page)
        creation.locator('[name=folk]').select_option('Kúzhai')
        page.locator('[data-creation-leave]').last.focus()
        page.keyboard.press('Escape')
        assert creation.count()==0 and stored(page)==created
        assert not errors and len(dialogs)==1 and 'Generování bylo zastaveno' in dialogs[0],(errors,dialogs)
        emit({'status':'PASS','width':width,'groups':report,'escapeFromBody':True,'escapeFromField':True,
            'random':True,'automaticGeneration':True,'sheet':True,'inventory':True,'fate':True,'manualCreation':True})

for width in ([1510] if baseline else [1510,390]):
    run(width)

"""Drive the production creation screen with the Azadmere cards in Chromium."""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
# Same HTTP/bootstrap and localStorage reader as the prior isolated audits.
from browser import emit, evidence, isolated_browser, make_fixture, stored, view

cases={
 'hazmadul':(4,'Hazmadul III Tarazakh','Kúzhai','random','',215,('král',),('Podsaditý','Rozvážný','Přirozený vůdce')),
 'nodra':(5,'Nodra Tarazakh','Kúzhai','warrior','',163,('královna','velení Rear Guard'),('Vytrvalý','Tichý','Disciplinovaný')),
 'khazar':(6,'Khazar Tarazakh','Kúzhai','social','Mercantyler',111,('korunní princ',),('Vytrvalý','Diplomatický','Analytický')),
 'fadrini':(11,'Fadrini Tarazakh','Kúzhai','scholar','Bureaucrat',300,('královská pokladnice',),('Křehký','Pečlivý','Dobrá paměť')),
 'elda':(15,'Elda Jerthier','Human','artisan','Apothecary',33,(),('Pracovitý','Čestný','Šikovné ruce')),
 'darek':(16,'Darek Garibath','Kúzhai','social','Mercantyler',104,(),('Manipulativní','Lstivý','Pečlivý')),
 'falen':(17,'Falen Urthil','Kúzhai','scholar','Scribe',79,(),('Nenápadný','Pečlivý','Dobrá paměť')),
 'morrin':(53,'Morrin Grimhald','Kúzhai','explorer','Alchemist',None,(),('Klidný','Venkovan','Miluje přírodu')),
 'child':(80,'Sethyl Tynnan','Human','scholar','',12,(),('Zvídavý','Učenlivý')),
 'dragon':(340,'Zuthwyrm','','random','',None,(),()),
}
mode=sys.argv[2]
key=sys.argv[3]
assert mode in ('before','description','card','checks','legacy')
fixture,qa=make_fixture()
if mode=='legacy':fixture=json.loads((evidence/'baseline-save.json').read_text())

def read_card(number):
    import fitz
    with fitz.open(os.environ['QA_NPC_PDF']) as source:
        page=source[number-1]
        heading,=page.search_for('Volný popis postavy pro generátor dle rysů')
        description=' '.join(page.get_text(clip=fitz.Rect(315,heading.y1+1,578,min(heading.y1+115,785))).split())
        trait_headings=page.search_for('Zaškrtávací rysy')
        if not trait_headings:return description,[]
        raw_traits=' '.join(page.get_text(clip=fitz.Rect(315,trait_headings[0].y1,558,heading.y0)).split())
        traits=[word.strip() for group in raw_traits.split('•') if ':' in group
                for word in group.split(':',1)[1].split(';') if word.strip()]
        return description,traits

with isolated_browser(fixture, hook=' ' if mode=='before' else '',width=390 if key=='hazmadul-mobile' else 1480) as (page,dialogs,errors):
    view(page,'characters')
    if mode=='legacy':
        actor=next(c for c in fixture['characters'] if c['name']=='Elda Jerthier')
        page.locator(f'.castle-character[data-open="{actor["id"]}"]').click()
        assert page.locator('.journal-book--overview').count()==1
        assert not page.locator('[data-generator-biography]').count()
        page.reload(wait_until='domcontentloaded')
        reloaded=stored(page)
        assert next(c for c in reloaded['characters'] if c['id']==actor['id'])==actor and not errors
        emit({'status':'PASS','case':'legacy','reload':True,'unchanged':True})
        sys.exit(0)

    def form_open():
        page.locator('[data-action="open-generator-config"]').first.click()
        form=page.locator('#hmk-generator-config')
        form.locator('[name=name]').fill('QA '+key)
        form.locator('[name=kind]').select_option('NPC')
        return form

    if mode=='checks' and key=='manual':
        page.locator('[data-action=new-character]').first.click()
        form=page.locator('#creation-new-form')
        form.locator('[name=name]').fill('QA ruční tvorba')
        form.locator('[name=kind]').select_option('NPC')
        form.locator('[type=submit]').click()
        step=page.locator('#creation-step-form')
        step.locator('[name=folk]').select_option('Human')
        step.locator('button[value=next]').click()
        step.locator('[name=ageGroup]').select_option('Young')
        step.locator('button[value=next]').click()
        actor=next(c for c in stored(page)['characters'] if c['name']=='QA ruční tvorba')
        assert actor['hmk']['creation']['step']==3 and actor['hmk']['ageGroup']=='Young'
        assert 'autoGeneration' not in actor['hmk']['creation']['values'] and not errors
        emit({'status':'PASS','case':key,'steps':[1,2],'dialogs':dialogs})
        sys.exit(0)

    if mode=='checks':
        form=form_open()
        preview=form.locator('#generator-semantic-preview')
        description=form.locator('[name=description]')
        assert description.get_attribute('maxlength')=='3000'
        checks=[
         ('otec má 96 let a já mám 33 let; v TR 720 jsem cestoval 40 let.',('33 let',),('96 let','720 let','40 let')),
         ('33 let, 42 let. Kúzhai.',('rozporné údaje','33 / 42 let'),()),
         ('Kúzhai. Human.',('více původů',),()),
         ('Byl pastevec, dnes je správce. Není profesionální vrah.',('Dřívější povolání · Herder','Titul a funkce · správce'),('Povolání · Herder','Assassin')),
         ('Narodila se v Azadmere. Žije v Karasatu. Pracuje v Arinchone. Cestovala do Kaldoru.',
          ('rodiště / původ – Azadmere','bydliště – Karasatu','pracoviště – Arinchone','navštívené místo – Kaldoru'),()),
         ('Kuzhai, 39–45 let.  Mluví výborně harnsky.',('Kúzhai','39–45 let','Hârnic'),()),
         ('„Je to král.“ Praktická a čistá. Je jí asi 42 let.',('asi 42 let',),('Titul a funkce','Slings','Script')),
        ]
        for text,expected,rejected in checks:
            description.fill(text)
            actual=preview.inner_text()
            assert all(x in actual for x in expected) and not any(x in actual for x in rejected),(text,actual)
        description.fill('Čistá. '+' '*(3000-len('Čistá. ')-len('33 let'))+'33 let')
        assert len(description.input_value())==3000 and '33 let' in preview.inner_text()
        description.fill('Kúzhai, 34 let.')
        form.locator('[name=folk]').select_option('Human')
        assert 'podle výběru ve formuláři' in preview.inner_text()
        if key=='cancel':
            before=stored(page)
            form.locator('[type=submit]').click()
            page.locator('[data-auto-generation-stop]').click()
            page.locator('.hmk-auto-generation-overlay').wait_for(state='detached',timeout=65000)
            after=stored(page)
            for k in ('characters','journal','inventory'):
                assert before[k]==after[k],k
            assert not errors,errors
            emit({'status':'PASS','case':key,'formChecks':len(checks)+2,'rollback':True,'dialogs':dialogs})
            sys.exit(0)
        if key=='random':
            form.locator('[data-action=cancel-editor]').click()
            page.locator('[data-action=auto-random-character]').first.click()
            form=page.locator('#hmk-random-name-form')
            form.locator('[name=name]').fill('QA '+key)
            form.locator('[name=kind]').select_option('NPC')
        if key=='override':
            description.fill('Kúzhai; 55 let. Vede skladové počty.')
            form.locator('[name=occupation]').select_option('Apothecary')
            form.locator('[name=profile]').select_option('explorer')
            form.locator('[name=trait][value="Pracovitý"]').check()
        if key in ('empty','checkbox'):
            description.fill('')
            form.locator('[name=folk]').select_option('')
            if key=='checkbox':form.locator('[name=trait][value="Pracovitý"]').check()
    else:
        lookup=key.removesuffix('-mobile')
        number,name,folk,profile,job,age,roles,traits=cases[lookup]
        form=form_open()
        form.locator('[name=name]').fill(name)
        description,printed_traits=read_card(number)
        form.locator('[name=description]').fill(description)
        if mode=='card':
            if folk:form.locator('[name=folk]').select_option(folk)
            form.locator('[name=profile]').select_option(profile)
            if job:form.locator('[name=occupation]').select_option(job)
            offered=set(form.locator('[name=trait]').evaluate_all('(inputs)=>inputs.map(x=>x.value)'))
            assert set(traits)<=offered,traits
            traits=tuple(dict.fromkeys(trait for trait in (*printed_traits,*traits) if trait in offered))
            for trait in traits: form.locator(f'[name=trait][value="{trait}"]').check()
            emit({'stage':'traits','case':key,'checked':traits,'unavailable':sorted(set(printed_traits)-offered)})
        preview=form.locator('#generator-semantic-preview').inner_text()
        emit({'stage':'preview','mode':mode,'case':key,'text':preview})
        if mode!='before':
            if age is not None:assert str(age) in preview,(key,preview)
            assert all(role in preview for role in roles),(key,preview)
            if lookup=='elda':assert 'Apothecary' in preview and 'Herblore' in preview and 'Slings' not in preview and 'Script' not in preview,preview
            if lookup=='darek':assert 'Assassin' not in preview,preview

    name=form.locator('[name=name]').input_value()
    before=stored(page)
    form.locator('[type=submit]').click()
    page.locator('.hmk-auto-generation-overlay').wait_for(state='detached',timeout=67000)
    saved=stored(page)
    actors=[x for x in saved['characters'] if x['name']==name]
    assert not errors,errors
    if mode=='before':
        if key=='elda':(evidence/'baseline-save.json').write_text(json.dumps(saved,ensure_ascii=False))
        emit({'status':'OBSERVED','case':key,'dialogs':dialogs,'actors':len(actors),'result':[
            {'job':x['occupation'],'folk':x['hmk']['folk'],'ageGroup':x['hmk']['ageGroup'],
             'semantic':x['hmk']['creation']['values']['autoGeneration']['semantic']} for x in actors]})
        sys.exit(0)
    if mode!='checks' and lookup in ('child','dragon'):
        assert not actors and saved['characters']==before['characters'],(key,actors)
        assert any(('dětskou NPC' if lookup=='child' else 'Bestiář') in d for d in dialogs),dialogs
        assert form.count()==1
        emit({'status':'PASS','case':key,'mode':mode,'blockedWithGuidance':True,'dialogs':dialogs})
        sys.exit(0)

    assert len(actors)==1,(key,actors,dialogs)
    actor=actors[0]
    h=actor['hmk']
    creation=h['creation']
    assert creation['status']=='auto-generated' and all(creation['completed'].get(str(s)) for s in range(1,15)),creation['status']
    generated=creation['values']['autoGeneration']
    semantic=generated['semantic']
    assert page.locator('.journal-book--overview').count()==1
    if mode!='checks':
        bio=semantic['biography']
        assert (bio['age'] or {}).get('value')==age and set(roles)<=set(bio['offices']),semantic
        assert h['folk']==folk,(key,h['folk'])
        assert h['ageGroup']=='Mature' and not creation['values'].get('ageRoll'),creation['values']
        wanted_job={'hazmadul':'Clanhead (Royal)','nodra':'Man-at-arms','fadrini':'Mercantyler',
                    'elda':'Apothecary','darek':'Mercantyler','khazar':'Mercantyler','falen':'Scribe'}.get(lookup)
        if mode=='card' and lookup=='morrin':wanted_job=job
        if mode=='card' and lookup=='fadrini':assert any('Bureaucrat' in d and 'Mercantyler' in d for d in dialogs)
        if wanted_job: assert actor['occupation']==wanted_job,(lookup,actor['occupation'],wanted_job)
        if lookup=='fadrini':assert bio['age']['kind']=='approximate' and 'účty a evidence' in bio['experience']
        if lookup=='morrin':assert bio['age']['kind']=='unknown'
        if lookup=='hazmadul':
            assert any(x['language']=='Hârnic' and x['applied'] for x in bio['languages']),bio
            assert any('Hârnic' in x['name'] and x['ml']>0 for x in h['skills']),h['skills']
        if lookup=='elda':assert any(x['name']=='Herblore' and x['ml']>0 for x in h['skills'])
        if lookup=='falen':
            assert 'runové zápisy' in bio['experience'] and {'name':'Runic','applied':True} in bio['scripts'],bio
            assert any('Runic' in skill['name'] and skill['ml']>0 for skill in h['skills']),h['skills']
        if mode=='card':assert set(traits)<=set(generated['preferences']['traits'])
        visible=page.locator('.journal-book--overview').inner_text()
        assert all(role in visible for role in roles) and ((bio['age'] or {}).get('label') or '') in visible
    else:
        assert (semantic is None)==(key=='random')
        if key=='checkbox':assert 'Pracovitý' in generated['preferences']['traits']
        if key=='override':
            assert h['folk']=='Human' and h['ageGroup']=='Old' and not creation['values'].get('ageRoll')
            assert actor['occupation']=='Apothecary' and semantic['biography']['age']['value']==55
            assert 'Pracovitý' in generated['preferences']['traits']
            assert any('přednost' in warning for warning in semantic['generatorWarnings'])
    if key=='hazmadul-mobile':
        page.screenshot(path=str(evidence/'hazmadul-mobile.png'))
    page.reload(wait_until='domcontentloaded')
    view(page,'characters')
    reloaded=stored(page)
    page.locator(f'.castle-character[data-open="{actor["id"]}"]').click()
    assert page.locator('.journal-book--overview').count()==1
    if mode!='checks' and bio.get('age'):
        assert bio['age']['label'] in page.locator('.journal-book--overview').inner_text()
    assert next(x for x in reloaded['characters'] if x['id']==actor['id'])==actor
    assert next(x for x in reloaded['characters'] if x['id']==qa['id'])==next(x for x in before['characters'] if x['id']==qa['id'])
    emit({'status':'PASS','case':key,'mode':mode,'folk':h['folk'],'ageGroup':h['ageGroup'],'job':actor['occupation'],
          'bio':semantic.get('biography') if semantic else None,'attributes':h['attributes'],'reload':True,'dialogs':dialogs})

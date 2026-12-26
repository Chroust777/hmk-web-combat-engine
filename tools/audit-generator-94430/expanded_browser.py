"""Drive the deployed forms and reopen the saved sheet in Chromium."""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
from browser import emit, evidence, isolated_browser, make_fixture, stored, view

cases={
 'koru':(52,'Mercantyler','156 let',{'hair':'Auburn'}),
 'jurist':(44,'Litigant',None,{}),
 'dock':(71,'Bureaucrat','24 let',{}),
 'ostler':(95,'Ostler','věk výslovně neurčen',{}),
 'timberwright':(144,'Timberwright',None,{}),
 'hideworker':(151,'Hideworker',None,{}),
 'tentmaker':(164,'Tentmaker',None,{}),
 'lexigrapher':(166,'Lexigrapher',None,{}),
 'taeldan':(175,'Apothecary',None,{}),
 'dregald':(197,None,'45 let',{}),
 'chapel':(212,None,None,{}),
 'reeve':(260,'Tenant Officer (Reeve)','39 let',{}),
 'priest':(130,'Priest (Laráni)','47 let',{}),
 'birth-and-looks':(None,'Apothecary','33 let',{'complexion':'Light','hair':'Auburn','eyes':'Blue','handedness':'Left'}),
 'wrong-birth':(None,None,'35 let',{}),
 'child-by-birth':(308,None,None,{}),
 'spirit':(326,None,None,{}),
 'historical':(235,None,None,{}),
 'situational':(345,None,None,{}),
}
key=sys.argv[2]
number,job,age,looks=cases[key]
cards={item['page']:item['text'] for item in json.loads(Path(os.environ['QA_CORPUS']).read_text())}
description=cards[number] if number else {
 'birth-and-looks':'Human, žena, 33 let, apotékářka. Narodila se v Kaldoru. Pracuje v Habe. '
  'Je levák, má modré oči, kaštanové vlasy a světlou pleť. Mluví výborně hârnsky.',
 'wrong-birth':'Human, muž, 35 let. Narodil jsem se v Azadmere. Žije v Kaldoru.',
}[key]
blocked={'child-by-birth':'dětskou NPC','spirit':'Bestiář','historical':'historickou nebo zemřelou','situational':'konkrétní scénu'}
fixture,_=make_fixture()
with isolated_browser(fixture,width=390 if key=='birth-and-looks' else 1500) as (page,dialogs,errors):
    view(page,'characters')
    page.locator('[data-action=open-generator-config]').first.click()
    form=page.locator('#hmk-generator-config')
    form.locator('[name=kind]').select_option('NPC')
    name='QA '+key
    form.locator('[name=name]').fill(name)
    form.locator('[name=description]').fill(description)
    preview=form.locator('#generator-semantic-preview')
    expect=preview.inner_text()
    if key=='birth-and-looks':
        assert all(x in expect for x in ('Káldôr Kingdom','Oči · Blue','rodiště')),expect
    if key=='chapel':assert 'Priest' not in expect,expect
    if key=='dock':assert 'Dřívější povolání · Herder' in expect and '\nPovolání · Herder' not in expect,expect
    if key=='child-by-birth':assert '706' in expect,expect
    before=stored(page)
    form.locator('[type=submit]').click()
    page.locator('.hmk-auto-generation-overlay').wait_for(state='detached',timeout=67000)
    saved=stored(page)
    if key in blocked:
        assert all(saved[k]==before[k] for k in ('characters','journal','inventory'))
        assert blocked[key] in ' '.join(dialogs) and not errors,(dialogs,errors)
        emit({'status':'PASS','case':key,'page':number,'blocked':blocked[key]})
        sys.exit(0)
    actors=[x for x in saved['characters'] if x['name']==name]
    assert len(actors)==1,(key,dialogs,errors)
    actor=actors[0]
    h=actor['hmk']; c=h['creation']; semantic=c['values']['autoGeneration']['semantic']; bio=semantic['biography']
    assert c['status']=='auto-generated' and all(c['completed'].get(str(s)) for s in range(1,15)),(key,dialogs)
    assert job is None or actor['occupation']==job,(key,job,actor['occupation'],dialogs)
    assert age is None or bio['age']['label']==age,(key,age,bio['age'])
    for prop,value in looks.items():
        assert h[prop]==value and h['appearanceProof']['methods'][prop]=='choice',(key,h['appearanceProof'])
        assert c['values']['appearancePreferences'][prop+'Choice']==value
    if key=='birth-and-looks':
        assert h['birthplace']=='Káldôr Kingdom' and not c['values'].get('regionRoll'),c['values']['regionProof']
        assert bio['attributes']['gender']=='žena'
        assert any(p['kind']=='pracoviště' and p['name']=='Habe' for p in bio['places'])
        page.screenshot(path=str(evidence/'looks-mobile.png'))
    if key=='wrong-birth':
        assert any(p['kind']=='rodiště / původ' and p['name']=='Azadmere' for p in bio['places'])
        assert h['birthplace']!='Ázadmêre Kingdom'
    if key=='koru':
        assert any(l['language']=='Hârnic' and l['accent'] and l['applied'] for l in bio['languages']),bio['languages']
    if key=='dock':
        assert bio['cultures']==['Járin'] and bio['formerOccupations']==['Herder']
    if key=='taeldan':
        assert bio['languages']==[{'language':'Taeldan','proficiency':None,'applied':False}]
    if key=='reeve':assert 'reeve' in bio['offices']
    if key=='priest':assert semantic['declaredFaith']=='Laráni'
    assert bio['details'] and not errors
    page.reload(wait_until='domcontentloaded')
    view(page,'characters')
    page.locator(f'.castle-character[data-open="{actor["id"]}"]').click()
    chapter=page.locator('.journal-book--overview')
    assert chapter.count()==1 and (age is None or age in chapter.inner_text())
    panel=chapter.locator('[data-generator-biography]')
    panel.locator(':scope > summary').click()
    assert panel.get_attribute('open') is not None
    assert next(x for x in stored(page)['characters'] if x['id']==actor['id'])==actor
    emit({'status':'PASS','case':key,'page':number,'occupation':actor['occupation'],'actualBirthplace':h['birthplace'],
          'age':bio['age'],'categories':bio['categories'],'appearance':bio['appearanceUse'],'reload':True,'dialogs':dialogs})

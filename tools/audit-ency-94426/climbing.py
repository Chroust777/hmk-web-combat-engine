from browser import emit, evidence, isolated_browser, make_fixture, stored, view

fixture, actor=make_fixture()
actor['hmk']['advancement']={'skillMLBonus':{'Survival':42,'Climbing':25}}
for name,ml,group in [('Climbing',60,'Physical'),('Survival',70,'Nature')]:
    actor['hmk']['skills']=[x for x in actor['hmk']['skills'] if x['name']!=name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':ml,'sb':12,'group':group})

with isolated_browser(fixture) as (page,dialogs,errors):
    def skill(name):
        view(page,'skills')
        page.locator('[data-skill-tab=value]').first.click()
        page.locator('[data-hmk-sv-choice-type=ordinary]').select_option(name)
        page.locator('[data-hmk-sv-open-595=ordinary]').click()
        form=page.locator('#skill-value-form')
        return form

    def submit(form,roll=5):
        d100=form.locator('[name=rollA]')
        d100.fill(str(roll))
        form.locator('[data-hmk-skill-accept-93916=rollA]').click()
        d10=form.locator('[name=roll10A]')
        if d10.is_visible() and d10.is_enabled():
            d10.fill('1')
            form.locator('[data-hmk-skill-accept-93916=roll10A]').click()
        form.locator('button[type=submit]').click()
        fate=page.locator('[data-fate-invite-skip]')
        if fate.count() and fate.is_visible():
            fate.click()

    form=skill('Survival')
    form.locator('[name=climbAid]').select_option('pitons')
    form.locator('[name=anchorName]').fill('QA skalní stěna')
    form.locator('[name=anchorFeet]').fill('30')
    form.locator('[name=anchorMinutes]').fill('10')
    submit(form)
    pitons=next(x for x in stored(page)['journal'] if x.get('skillTestProof',{}).get('climbingAid',{}).get('kind')=='pitons')
    assert pitons['skillTestProof']['climbingAid']['requiredMinutes']==10
    bonus=pitons['skillTestProof']['climbingAid']['bonus']
    assert 0<bonus<=5,pitons
    form=skill('Climbing')
    form.locator('[name=srActivityA]').select_option('climbing-difficult')
    form.locator('[name=pitonSource]').select_option(pitons['id'])
    form.locator('[name=ropeAid]').check()
    submit(form)
    final=stored(page)
    result=next(x['skillTestProof'] for x in final['journal'] if x.get('skillTestProof',{}).get('climbingFatigue'))
    assert result['climbingAid']['bonus']==bonus+2,result
    assert result['secondaryRollResult']['success'] and result['climbingFatigue']['added']==max(0,result['climbingFatigue']['pf']-5),result
    page.screenshot(path=str(evidence/'climbing.png'))
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['journal']==final['journal']
    assert not errors,errors
    emit({'status':'PASS','pitonBonus':bonus,'combinedBonus':bonus+2,
      'endurance':result['secondaryRollResult'],'fatigue':result['climbingFatigue'],'reload':True,'dialogs':dialogs,'errors':errors})

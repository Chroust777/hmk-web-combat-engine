"""Live workbench checks against an isolated copy of the Ledger."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import advance, chain, emit, hook, isolated_browser, make_fixture, skill_test, stored, view

fixture, actor = make_fixture()
actor['hmk']['height'] = '72 in'
actor['hmk']['advancement'] = {'skillMLBonus':{'Jumping':35,'Fishing':38}}
for name, group in [('Jumping','Physical'),('Fishing','Nature')]:
    actor['hmk']['skills'] = [s for s in actor['hmk']['skills'] if s['name'] != name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':70,'sb':12,'group':group})

with isolated_browser(fixture, hook) as (page, dialogs, errors):
    def open_skill(name, kind='ordinary'):
        view(page,'skills')
        page.locator('[data-skill-tab=value]').first.click()
        page.locator(f'[data-hmk-sv-choice-type={kind}]').select_option(name)
        page.locator(f'[data-hmk-sv-open-595={kind}]').click()
        return page.locator('#skill-value-form')

    def last_proof(kind):
        return next(x['skillTestProof'] for x in reversed(stored(page)['journal'])
                    if x.get('skillTestProof',{}).get('type')==kind)

    def skill_with_roll(form, roll):
        primary=form.locator('[name=rollA]')
        primary.fill(str(roll))
        form.locator('[data-hmk-skill-accept-93916=rollA]').click()
        d10=form.locator('[name=roll10A]')
        if d10.count() and d10.is_visible() and d10.is_enabled():
            d10.fill('1')
            form.locator('[data-hmk-skill-accept-93916=roll10A]').click()
        form.locator('button[type=submit]').first.click()
        fate=page.locator('[data-fate-invite-skip]:visible')
        if fate.count(): fate.first.click()

    for mode in ('horizontal','vertical'):
        form=open_skill('Jumping')
        skill_with_roll(form,5)
        jump=page.locator('form[data-jumping-distance]').first
        jump.locator('[name=mode]').select_option(mode)
        if mode=='horizontal':
            jump.locator('[name=runUp]').fill('10')
        else:
            assert jump.locator('[name=heightIn]').input_value()=='72'
        jump.locator('[type=submit]').click()
        result=last_proof('jumping-distance')['calculation']
        if mode=='horizontal':
            assert result['bonus']==2 and result['distance']==min(result['sv']+7,result['remaining']),result
        else:
            assert result['distance']==6+min(result['sv']/2,result['remaining']),result
        emit({'area':'Jumping','result':result})

    form=open_skill('fishing','timed')
    page.locator('[data-hmk-fishing-start-590]').click()
    start=stored(page)['campaignClock']['minute']
    assert form.locator('[type=submit]').first.is_disabled()
    advance(page,start+240)
    form=open_skill('fishing','timed')
    work=page.locator('form[data-hmk-fishing-work-93910]')
    work.locator('[name=gmConfirmed]').check()
    work.locator('[type=submit]').click()
    skill_with_roll(form,5)
    catch=page.locator('form[data-hmk-fishing-catch]').first
    source=last_proof('secondary-mastery-value-test')
    sv=(source.get('a') or source.get('result'))['sv']
    assert sv>=5,source
    catch.locator('[name=technique]').select_option('net')
    catch.locator('[name=offshore]').check()
    catch.locator('[name=conditionsMode]').select_option('gm')
    catch.locator('[name=gmCondition]').select_option('Average')
    for name in ('periodConfirmed','baseSVConfirmed'):
        box=catch.locator(f'[name={name}]')
        if box.is_enabled(): box.check()
        assert box.is_checked()
    chain(catch,[5]*4)
    catch.locator('[type=submit]').click()
    result=last_proof('fishing-catch')
    assert result['physicalFoodDice']==[5]*4 and result['conditions']['tn']==5,result
    assert result['foodDays']==4*(2*min(5,sv-4)+4),result
    assert result['totalFishPounds']==6*result['foodDays'] and result['ediblePounds']==3*result['foodDays'],result
    final=stored(page)
    assert final['campaignClock']['minute']==start+240
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['journal']==final['journal']
    assert not errors,errors
    emit({'area':'Fishing','workedMinutes':240,'result':result,'reload':True,'status':'PASS'})

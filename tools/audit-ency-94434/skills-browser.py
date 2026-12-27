"""Use the published workbench to check Balance, Gymnastics and Jumping."""
import os
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
from browser import emit, isolated_browser, make_fixture, stored, view

fixture,actor=make_fixture()
actor['hmk']['fatePoints']=0
actor['hmk']['advancement']={'skillMLBonus':{'Acrobatics':45,'Jumping':42},'skillDP':{'Acrobatics':{'Optional Skills':1}}}
for name in ['Acrobatics','Jumping']:
    actor['hmk']['skills']=[s for s in actor['hmk']['skills'] if s['name']!=name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':70,'sb':12,'group':'Physical'})
baseline=os.environ.get('QA_BASELINE')=='1'

with isolated_browser(fixture, hook=' ' if baseline else '') as (page,dialogs,errors):
    def skill(name):
        view(page,'skills')
        page.locator('[data-skill-tab=value]').first.click()
        page.locator('[data-hmk-sv-choice-type=ordinary]').select_option(name)
        page.locator('[data-hmk-sv-open-595=ordinary]').click()
        return page.locator('#skill-value-form')

    def main_roll(form, value):
        form.locator('[name=rollA]').fill(str(value))
        form.locator('[data-hmk-skill-accept-93916=rollA]').click()
        form.locator('[type=submit]').first.click()

    def last(kind):
        return next(x for x in reversed(stored(page)['journal']) if x.get('skillTestProof',{}).get('type')==kind)

    def follow(source, activity, roll, tech):
        form=page.locator('form[data-skill-critical-form]:visible').filter(has=page.locator(f'input[name=origin][value="{source}"]'))
        form.locator('[name=activity]').select_option(activity)
        form.locator('[name=technique]').select_option(tech)
        form.locator('[data-hmk-chain-value-93918]').fill(str(roll))
        form.locator('[data-hmk-chain-accept-93918]').click()
        form.locator('[type=submit]').click()
        return last('critical-followup')['skillTestProof']

    form=skill('Acrobatics')
    context=form.locator('[name=acrobaticsContext]')
    if baseline:
        context.select_option('gymnastics')
        main_roll(form,41)
        result=last('secondary-mastery-value-test')['skillTestProof']
        assert result['gymnasticsMovement']['difficultSourcesAdded']==1,result
        emit({'status':'REPRODUCED','svFormOfferedGymnasticsManeuver':True,'balanceChoiceVisible':False,
              'svRollAppliedDifficultMovement':True})
        sys.exit(0)

    assert context.locator('option[value=gymnastics]').evaluate('option=>option.disabled'),context.evaluate('e=>e.outerHTML')
    main_roll(form,41)
    outcome=last('secondary-mastery-value-test')['skillTestProof']
    assert outcome['acrobaticsContext']=='acrobatics-performance' and 'gymnasticsMovement' not in outcome
    assert page.locator('form[data-skill-balance-movement]:visible').count()==0

    page.locator('[data-skill-tab=secondary]').first.click()
    for roll,level,difficult in [(41,'S',1),(5,'CS',0)]:
        restart=page.locator('[data-hmk-skill-start-new-93928]:visible')
        if restart.count(): restart.first.click()
        maneuver=page.locator('#skill-secondary-form')
        maneuver.locator('[name=primary]').select_option('Acrobatics')
        maneuver.locator('[name=acrobaticsContext]').select_option('gymnastics')
        main_roll(maneuver,roll)
        outcome=last('secondary-mastery-test')['skillTestProof']
        assert outcome['a']['level']==level and outcome['gymnasticsMovement']['difficultSourcesAdded']==difficult,outcome
        emit({'area':'Gymnastics','result':level,'difficultMovement':difficult})

    # Both one-turn balance options use their respective width bands.
    for name,value,width,will_roll in [('Acrobatics','acrobatics-balance',3,None),('Agility','agility-balance',4,None)]:
        form=skill(name)
        form.locator('[name=acrobaticsContext]').select_option(value)
        main_roll(form,41)
        initial=last('secondary-mastery-value-test')
        balance=page.locator('form[data-skill-balance-movement]:visible')
        balance.locator('[name=width]').fill(str(width))
        adjusted=initial['skillTestProof']['a']['sv']-(4-width if name=='Acrobatics' else 0)
        if adjusted in (3,4):
            will_roll=1
            balance.locator('[name=willRoll]').fill(str(will_roll))
        balance.locator('[type=submit]').click()
        proof=last('balance-movement')['skillTestProof']
        stars=1 if will_roll else min(5,max(0,adjusted-4))
        assert [proof['originId'],proof['adjustedSV'],proof['moveStars'],proof['moveFeet']]==[
            initial['id'],adjusted,stars,min(5*stars,proof['halfMove'])],proof
        emit({'area':'Balance','skill':name,'sv':initial['skillTestProof']['a']['sv'],'width':width,
              'adjusted':adjusted,'will':will_roll,'feet':proof['moveFeet']})

    form=skill('Acrobatics')
    form.locator('[name=acrobaticsContext]').select_option('acrobatics-balance')
    main_roll(form,100)
    origin=last('secondary-mastery-value-test')
    result=follow(origin['id'],'acro-balance',41,'Agility')
    assert result['result']['level']=='S'
    balance=page.locator('form[data-skill-balance-movement]:visible')
    balance.locator('[name=width]').fill('2')
    h=balance.locator('[data-balance-will]')
    if h.is_visible(): balance.locator('[name=willRoll]').fill('1')
    balance.locator('[type=submit]').click()
    balance_proof=last('balance-movement')['skillTestProof']
    assert balance_proof['nextTurnNoMove'] and balance_proof['originId']==origin['id'],balance_proof
    emit({'area':'Balance','original':'CF','recovery':'S','nextTurnNoMove':True})

    for goto_roll,success in [(41,True),(99,False)]:
        form=skill('Jumping')
        main_roll(form,100)
        origin=last('secondary-mastery-value-test')
        assert page.locator('form[data-jumping-distance]:visible').count()==0
        result=follow(origin['id'],'jumping-sv',goto_roll,'Agility')
        assert result['jumpingResolution']['mayLeap']==success,result
        distance=page.locator('form[data-jumping-distance]:visible')
        if success:
            assert distance.is_visible()
            distance.locator('[name=runUp]').fill('10')
            distance.locator('[type=submit]').click()
            jump=last('jumping-distance')['skillTestProof']
            assert jump['sourceId']==origin['id'] and jump['calculation']['sv']==origin['skillTestProof']['a']['sv']
        else:
            assert distance.count()==0
            saved=next(c for c in stored(page)['characters'] if c['id']==actor['id'])
            assert saved['hmk']['healthState']['posture']['prone']
        emit({'area':'Jumping','original':'CF','followup':result['result']['level'],'mayLeap':success})

    final=stored(page)
    page.reload(wait_until='domcontentloaded')
    assert stored(page)==final and not errors and not dialogs,(errors,dialogs)
    emit({'status':'PASS','unchangedOriginalRolls':True,'reload':True,'errors':errors})

"""Live Weather Lore and regional wind forms in the normal character project view."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, hook, isolated_browser, make_fixture, stored

fixture, actor=make_fixture()
actor['hmk']['advancement']={'skillMLBonus':{'Survival':35}}
actor['hmk']['skills']=[x for x in actor['hmk']['skills'] if x['name']!='Survival']
actor['hmk']['skills'].append({'id':'qa-survival','name':'Survival','ml':70,'sb':12,'group':'Nature'})
with isolated_browser(fixture, hook) as (page,dialogs,errors):
    page.locator('.castle-character',has_text='QA pacient').click()
    page.locator('[data-sheet-section=projects]').click()
    page.locator('[data-character-project-discipline]').select_option('work:Weather Lore')

    def last():
        return next(x['calendarFieldCraft'] for x in reversed(stored(page)['journal']) if x.get('calendarFieldCraft'))

    picker=page.locator('[data-character-project-procedure]')
    form=page.locator('form[data-field-craft=forecast]')
    outcomes=[]
    for level, roll, readings, extension in [
        ('CF',100,{},()),('F',99,{'wind':'N'},()),
        ('S',21,{'temperature':'Cool','precipitation':'Dry','wind':'NW'},()),
        ('CS',5,{'temperature':'Cool','precipitation':'Dry','wind':'NW'},(2,3)),
    ]:
        picker.select_option('forecast')
        form.locator('[name=skill]').select_option('Survival')
        form.locator('[name=subject]').fill('QA '+level)
        form.locator('[name=d100]').fill(str(roll))
        assert form.locator('[data-forecast-watches]').is_visible()==(level=='CS'),form.inner_text()
        assert form.locator('[data-forecast-readings]').is_visible()==(level!='CF'),form.inner_text()
        for name,value in readings.items(): form.locator(f'[name={name}]').fill(value)
        for i,value in enumerate(extension,1): form.locator(f'[name=watch{i}]').fill(str(value))
        form.locator('button[type=submit]').click()
        result=last()
        assert result['task']=='forecast' and result['result']['sl']==level,(result,dialogs,errors)
        assert result['result']['watches']==(5 if level=='CS' else 1)
        outcomes.append({'level':level,'readings':readings,'hours':0 if level=='CF' else result['result']['watches']*4})

    picker.select_option('wind')
    wind=page.locator('form[data-field-craft=wind]')
    data={'subject':'QA hranice WF','force':'100','direction':'12','duration1':'1','duration2':'3','duration3':'4'}
    for field,value in data.items(): wind.locator(f'[name={field}]').fill(value)
    wind.locator('button[type=submit]').click()
    result=last()
    proof=result['result']
    assert result['task']=='wind' and (proof['force'],proof['direction'],proof['hours'])==(4,'NW',8),result
    original=stored(page)
    page.evaluate('window.qaOverview()')
    forecast=page.locator('section',has=page.get_by_role('heading',name='Platné předpovědi Weather Lore'))
    assert 'QA CS' in forecast.last.inner_text() and '20 h' in forecast.last.inner_text()
    page.reload(wait_until='domcontentloaded')
    assert stored(page)==original and not errors and not dialogs,(errors,dialogs)
    emit({'status':'PASS','forecasts':outcomes,'regionalWind':proof,'reload':True,'errors':errors})

from browser import emit, evidence, isolated_browser, make_fixture, stored

for subject, kind, scope, cost, duration, weight in [
    ('Glassworking','glassworking','vial4oz',1_666_667,960,0.25),
    ('Woodworking','woodworking','barrel10',1_000_000,2400,30),
]:
    fixture, actor = make_fixture()
    actor['hmk']['advancement']={'skillDP':{subject:{'Optional Skills':6}}}
    actor['hmk']['skills']=[x for x in actor['hmk']['skills'] if x['name']!=subject]
    actor['hmk']['skills'].append({'id':'qa-craft','name':subject,'group':'Craft','sb':12,'ml':60})
    hook="""window.qaOverview=()=>{view='calendar';calendarLanding=false;calendarCreating=false;activeCalendarSection='overview';render()};"""
    with isolated_browser(fixture, hook) as (page, dialogs, errors):
        page.wait_for_function('typeof window.qaOverview === "function"')
        def projects():
            page.locator('.castle-character',has_text='QA pacient').click()
            page.locator('[data-sheet-section=projects]').click()
            page.locator('[data-character-project-discipline]').select_option('work:'+subject)

        projects()
        form=page.locator('form[data-hmk-project-start-591]:visible')
        form.locator('[name=scope]').select_option(scope)
        form.locator('[name=projectName]').fill('QA '+scope)
        form.locator('button[type=submit]').click()
        data=stored(page)
        start=next(x for x in data['journal'] if x.get('calendarSkillProjectStart591'))
        plan=start['calendarSkillProjectStart591']
        now=data['campaignClock']['minute']
        assert plan['baseDueMinute']-now==duration,plan
        assert start['calendarProjectCash']['deltaUnits']==-cost,start
        assert not stored(page)['inventory']
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('typeof window.qaOverview === "function"')
        assert stored(page)['journal']==data['journal']
        page.evaluate('window.qaOverview()')
        clock=page.locator('#campaign-advance-form')
        days, mins=divmod(duration,1440)
        hours, mins=divmod(mins,60)
        for label,value in [('days',days),('hours',hours),('minutes',mins)]:
            clock.locator(f'[name={label}]').fill(str(value))
        if clock.locator('[name=reason]').count(): clock.locator('[name=reason]').fill('Dokončení zkušební zakázky')
        clock.locator('button[type=submit]').click()
        assert stored(page)['campaignClock']['minute']==now+duration,(dialogs,errors)
        projects()
        record=page.locator(f'[data-character-project-record="{start["id"]}"]')
        record.get_by_role('button',name='Provést Success Value').click()
        skill=page.locator('#skill-value-form')
        skill.locator('[name=rollA]').fill('5')
        skill.locator('[data-hmk-skill-accept-93916=rollA]').click()
        skill.locator('button[type=submit]').click()
        if page.locator('[data-fate-invite-skip]').count():
            page.locator('[data-fate-invite-skip]').click()
        assert len([x for x in stored(page)['journal'] if x.get('calendarSkillProjectSV591',{}).get('startId')==start['id']])==1,(dialogs,errors,skill.inner_text()[-500:])
        projects()
        handoff=record.locator('[data-project-product-handoff]')
        assert handoff.locator('[name=confirmed]').get_attribute('type')=='hidden'
        handoff.locator('button[type=submit]').click()
        final=stored(page)
        receipt=next(x['calendarProjectProduct'] for x in final['journal'] if x.get('calendarProjectProduct'))
        assert receipt['startId']==start['id'] and receipt['weightLb']==weight,receipt
        item=next(i for i in final['inventory'] if i['id']==receipt['inventoryId'])
        assert item['snapshot']['properties']['weightLb']==weight and item['quantity']==1,item
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('typeof window.qaOverview === "function"')
        assert stored(page)['inventory']==final['inventory']
        projects()
        assert record.locator('[data-project-product-handoff]').count()==0
        record.screenshot(path=str(evidence/(scope+'.png')))
        assert not errors,errors
        emit({'status':'PASS','project':kind,'scope':scope,'costD':cost/1_000_000,'minutes':duration,
              'weightLb':weight,'inventoryCount':len(final['inventory']),'reload':True,'dialogs':dialogs,'errors':errors})

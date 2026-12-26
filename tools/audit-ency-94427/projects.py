import sys
from support import advance, chain, emit, entries, evidence, hook, isolated_browser, make_fixture, skill_test, stored

kind, scope=(sys.argv[2:4] or ['brewing','ale'])
subject='Brewing' if kind=='brewing' else 'Fletching'
fixture, actor=make_fixture()
skills=[subject]+(['Woodworking','Metalcraft'] if kind=='fletching' else [])
critical=len(sys.argv)>5 and sys.argv[5]=='CF'
subject_dp=(1 if kind=='brewing' else 5) if critical else 6
actor['hmk']['advancement']={'skillDP':{x:{'Optional Skills':subject_dp if x==subject else 6} for x in skills},'skillMLBonus':{subject:0 if critical else 30}}
for name in skills:
    actor['hmk']['skills']=[x for x in actor['hmk']['skills'] if x['name']!=name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':60,'sb':12,'group':'Craft'})
with isolated_browser(fixture, hook) as (page,dialogs,errors):
    page.on('console',lambda msg: emit({'console':msg.text}) if msg.type=='error' else None)
    count_clicks="document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('button'))sessionStorage.qaClicks=Number(sessionStorage.qaClicks||0)+1},true)"
    page.evaluate(count_clicks)
    page.add_init_script(count_clicks)
    def clicks(): return page.evaluate('Number(sessionStorage.qaClicks||0)')
    def projects():
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=projects]').click()
        page.locator('[data-character-project-discipline]').select_option('work:'+subject)

    page.locator('.castle-character',has_text='QA pacient').click()
    page.locator('[data-sheet-section=provisions]').click()
    page.locator('[data-provision-assure=yes]:visible').click()
    projects()
    form=page.locator('form[data-hmk-project-start-591]:visible')
    form.locator('[name=scope]').select_option(scope)
    form.locator('[name=projectName]').fill('QA '+scope)
    if kind=='brewing':
        if scope=='spirits': form.locator('[name=spiritMonths]').select_option('3')
        chain(form,[1]*{'ale':2,'wine':4,'mead':6,'spirits':2}[scope])
    else:
        form.locator('[name=workshop]').select_option('3')
    form.locator('button[type=submit]').click()
    data=stored(page)
    start=next(x for x in data['journal'] if x.get('calendarSkillProjectStart591'))
    plan=start['calendarSkillProjectStart591']
    now=data['campaignClock']['minute']
    assert not data['inventory']
    if kind=='brewing':
        expected={'ale':(1200,2,2),'wine':(1800,80,18),'mead':(600,30,10),'spirits':(1200,96,92)}[scope]
        assert (plan['earliestMinute']-now,plan['craftAgingDays'],-start['calendarProjectCash']['deltaUnits']/1e6)==expected,plan
        assert plan['craftReadyMinute']==now+expected[0]+expected[1]*1440
    else:
        assert plan['fletching996']['workMinutes']==1200,plan
        assert start['calendarProjectCash']['deltaUnits']==-2_000_000,start
    emit({'plan':plan,'dialogs':dialogs})
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['journal']==data['journal']
    advance(page,plan['earliestMinute'])
    projects()
    record=page.locator(f'[data-character-project-record="{start["id"]}"]')
    record.get_by_role('button',name='Provést Success Value').click()
    skill=page.locator('#skill-value-form')
    skill_test(page,skill,100 if critical else 5)
    proof=next(x['skillTestProof']['a'] for x in stored(page)['journal'] if x.get('calendarSkillProjectSV591',{}).get('startId')==start['id'])
    if critical: assert proof['level']=='CF',proof
    else: assert proof['sv']>=6,proof
    emit({'sv':proof['sv'],'roll':proof['roll']})
    projects()
    if critical and kind=='brewing':
        assert proof['sv']<=0 and 'Nepoužitelná várka' in record.inner_text(),proof
        advance(page,plan['craftReadyMinute'])
        projects()
        assert record.locator('[data-project-product-handoff]').count()==0
        assert page.locator('[data-hmk-brew-ready-600]:visible').count()==0
        page.reload(wait_until='domcontentloaded')
        assert not stored(page)['inventory'] and not entries(page,'calendarSkillBrewReady600')
        assert not errors,errors
        emit({'status':'PASS','project':'brewing','scope':scope,'outcome':'unusable',
              'clicks':clicks(),'sv':proof['sv'],'reload':True,'errors':errors})
        sys.exit(0)
    if kind=='brewing':
        finish=page.locator('[data-hmk-brew-ready-600]:visible')
        assert finish.locator('[type=submit]').is_disabled()
        assert not entries(page,'calendarSkillBrewReady600')
        advance(page,plan['craftReadyMinute'])
        projects()
        if scope=='wine':
            finish.locator('[name=workshopTN]').select_option('3')
            stars=min(5,proof['sv']-4)
            chain(finish,[1 if i%2==0 else 10 for i in range(stars)])
        finish.locator('[type=submit]').click()
        price=entries(page,'calendarSkillBrewReady600')[0]['price995']['priceD']
        if scope=='wine': assert price==20+5*((stars+1)//2),price
        else: assert price=={'ale':8,'mead':15,'spirits':120}[scope],price
    else:
        alloc=page.locator('[data-fletching-finish=roll]:visible')
        if critical:
            assert 3<=proof['sv']<=4,proof
            assert alloc.locator('[name=timeStars]').count()==0
        else:
            alloc.locator('[name=timeStars]').select_option('1')
            chain(alloc,[1]*(min(5,proof['sv']-4)-1))
        alloc.locator('[type=submit]').click()
        outcome=entries(page,'calendarSkillFletchingAllocation996')[0]['outcome']
        assert outcome['dueMinute']==now+(3480 if critical else 1920),outcome
        finish=page.locator('[data-fletching-finish=complete]:visible')
        assert finish.locator('[type=submit]').is_disabled()
        advance(page,outcome['dueMinute'])
        projects()
        finish.locator('[type=submit]').click()
        assert len(entries(page,'calendarSkillFletching996'))==1
    assert not stored(page)['inventory']
    handoff=record.locator('[data-project-product-handoff]')
    if kind=='brewing':
        handoff.locator('[name=weightLb]').fill('50')
    else:
        head=sys.argv[4] if len(sys.argv)>4 else 'bodkin'
        handoff.locator('[name=projectileHead]').select_option(head)
        if handoff.locator('[name=weightLb]').count(): handoff.locator('[name=weightLb]').fill('1.2')
    handoff.locator('button[type=submit]').click()
    final=stored(page)
    assert entries(page,'calendarProjectProduct'),(dialogs, handoff.locator('output').all_text_contents(), handoff.inner_text())
    receipt,=entries(page,'calendarProjectProduct')
    item,=final['inventory']
    assert receipt['inventoryId']==item['id']
    if kind=='brewing':
        assert item['quantity']==1 and item['snapshot']['properties']['weightLb']==50
        assert item['snapshot']['properties']['pricePence']==price
    else:
        assert item['quantity']==12 and receipt['projectileHead']==head
        properties=item['snapshot']['properties']
        assert properties['headType']==head and properties['pricedQuantity']==12,properties
        assert (properties['workshopImpactModifier'],properties['pricePerDozenPence'])==((0,12) if critical else (1,36)),properties
        assert abs(properties['weightLb']*item['quantity']-1.2)<1e-8
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['inventory']==final['inventory']
    projects()
    assert record.locator('[data-project-product-handoff]').count()==0
    record.screenshot(path=str(evidence/(scope+'-'+(head if kind=='fletching' else 'batch')+('-CF' if critical else '')+'.png')))
    assert not errors,errors
    emit({'status':'PASS','clicks':clicks(),'project':kind,'scope':scope,'receipt':receipt,'inventory':item,'reload':True,'dialogs':dialogs,'errors':errors})

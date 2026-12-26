from browser import emit, evidence, isolated_browser, make_fixture, stored, view

fixture,_=make_fixture()
with isolated_browser(fixture,width=390) as (page,dialogs,errors):
    before=stored(page)
    view(page,'encyclopedia')
    toggle=page.locator('.hmk-ency-toggle')
    for section,caption,length in [('komplety','Souhrny Armour Suits · HMK 113–116',12),
                                    ('predani','Glassworking · HMK 73',10),
                                    ('plavani','Úprava SV podle Wind Force · HMK 86',4)]:
        toggle.click()
        page.locator(f'.hmk-ency-contents a[href="#hmk-encyklopedie-{section}"]').click()
        table=page.get_by_role('region',name=caption,exact=True)
        if section=='predani':
            page.get_by_text('Glassworking · 10 výrobků',exact=True).click()
        assert table.is_visible() and table.locator('tbody tr').count()==length
        table.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth===window.innerWidth')
        page.screenshot(path=str(evidence/('mobile-'+section+'.png')))
    assert stored(page)==before and not dialogs and not errors
    emit({'status':'PASS','width':390,'tables':['Armour Suits','Glassworking','Swimming'],
          'storeUnchanged':True,'errors':errors})

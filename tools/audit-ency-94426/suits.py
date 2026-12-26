from browser import emit, evidence, isolated_browser, make_fixture, stored, view

# Independently read from the four printed summary blocks, HMK 113–116.
expected = [
 ('Clothing',113,100,0,0,'f1',5,4), ('Heavy Clothing',113,240,0,0,'f3',10,7),
 ('Quilted Coat',113,400,5,0,'f4',20,7), ('Kûrbúl Cuirass',114,500,5,0,'f4',20,9),
 ('Scale Byrnie',114,700,10,0,'f5',30,7), ('Mail Byrnie',114,800,5,0,'f4',20,7),
 ('Gambeson',115,800,10,0,'f6',30,9), ('Scale Habergeon',115,950,15,5,'f6',40,11),
 ('Mail Habergeon',115,1100,10,0,'f5',30,8), ('Mail Hauberk',116,2000,25,10,'f6',60,11),
 ('Kûrbúl & Mail',116,2500,40,15,'f8',80,16), ('Plate & Mail',116,3200,40,20,'f9',90,17),
]
fixture, actor = make_fixture()
with isolated_browser(fixture) as (page, dialogs, errors):
    view(page,'library')
    page.locator('[data-library-tab=suits]').click()
    for name,printed,price,enc,per,area,weight,parts in expected:
        row=page.locator(f'[data-library-suit="{name}"]')
        assert all(cell in row.inner_text().splitlines() for cell in [str(enc),f"PER −{per}",area,f"{price} d",f"{weight} lb"]),name
        assert f'str. {printed}' in row.locator('.library-source-inline').inner_text()
        assert row.locator('.library-suit-parts li').count()==parts
        assert row.locator('[data-library-part-id]').count()==parts,(name,row.inner_text())
        row.locator('button[value=free]').click()
        inventory=[item for item in stored(page)['inventory'] if item.get('printedSuitName')==name]
        assert len(inventory)==parts,(name,dialogs)
        assert len({item['id'] for item in inventory})==parts
        assert {item['slot'] for item in inventory}=={'carried'}
        assert {item['characterId'] for item in inventory}=={actor['id']}
    end=stored(page)['inventory']
    assert len(end)==sum(row[-1] for row in expected)
    page.locator('[data-library-suit="Clothing"] details summary').click()
    page.locator('[data-library-suit="Clothing"]').screenshot(path=str(evidence/'armour-suit.png'))
    page.locator('[data-library-suit="Clothing"] [data-library-part-id]').first.click()
    assert page.locator('[data-library-item]').filter(has_text='Cloth Vest').first.is_visible()
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['inventory']==end
    assert not errors,errors
    emit({'status':'PASS','suits':len(expected),'components':len(end),'componentLink':'Cloth Vest',
          'separateInventoryCopies':True,'reload':True,'dialogs':dialogs,'errors':errors})

# Try the exact set with no other carried armour competing for slots.
with isolated_browser(fixture) as (page, dialogs, errors):
    view(page,'library')
    page.locator('[data-library-tab=suits]').click()
    page.locator('[data-library-suit="Plate & Mail"] button[value=free]').click()
    page.locator('.castle-character',has_text='QA pacient').click()
    page.locator('[data-sheet-section=inventory]').click()
    page.locator('[data-outfit-action=armour]').click()
    equipped=stored(page)['inventory']
    assert len(equipped)==17 and all(x['slot']=='worn' for x in equipped),(equipped,dialogs)
    assert 'Zbroj 40' in page.locator('body').inner_text(),dialogs
    page.screenshot(path=str(evidence/'armour-equipped.png'))
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['inventory']==equipped
    assert not errors,errors
    emit({'status':'PASS','equip':'Plate & Mail','enc':40,'worn':len(equipped),'reload':True,'errors':errors})

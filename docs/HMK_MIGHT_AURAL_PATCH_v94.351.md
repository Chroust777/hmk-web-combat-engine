# HMK Keeper’s Ledger · Might při Aural Shock · v94.351

Rozdílový patch na v94.350. Audit proběhl v lokálním Chromium s izolovanými daty kampaně. Patch nebyl nasazen.

Pokud během aktivního posílení Might nastal Aural Shock, Kalendář skryl potvrzení konce posílení a zároveň vyžadoval jeho zápis před posunem k zotavení. V nové verzi lze zapsat konec již spuštěného posílení po potvrzení všech uplynulých pětisekundových kol. V době Aural Shock neposkytuje Might bonus k STR a vznik nového posílení zůstává uzamčený. Ukončení odečte 1 AS právě jednou a herní čas zůstává v aktuální minutě. Původní potvrzení skutečného počtu kol platí dál. Pravidlová reference je HMK 1.2 str. 190, 270 a 273.

| Živý scénář | Výsledek |
| --- | --- |
| Might vypit a aktivován | AS 10 a +4 STR. Chronicle Spread ukázal účinné STR. |
| Erudition CF během Might | Aural Shock 1, bonus +4 STR se pozastavil. Vedlejší účinek Might má samostatný potvrzený HP d6. |
| Obnova stránky během Aural Shock | Pozastavení, účinky a doklady se zachovaly. V Kalendáři zůstal dostupný konec již spuštěného posílení. |
| Pokus potvrdit jen 9 z 10 kol | Zápis odmítnut. AS, žurnál a čas beze změny. |
| Potvrzených 10 kol | AS 10 → 9. Druhý zápis konce ani nové posílení nebyly dostupné. |
| Aural Recovery v Kalendáři | Po jednom dni prošel Will d100 5. Původní posílení se znovu neaktivovalo. Nové šlo vyvolat na 9 kol a stav přežil obnovu. |

Obě lahvičky pocházely ze staršího živého výrobního průchodu. Jejich vypití, hody, evidence kol, posun času, zotavení a opětovná aktivace proběhly v aplikaci. Úprava se týká uzavírání Might a nepřenáší závěry na Ghostsight.

Z přesného obsahu patche prošel také upgrade kampaně uložené v zablokovaném stavu ve v94.350. Starší žurnálové záznamy zůstaly totožné. Samostatná regrese prošla i běžným ukončením Might bez Aural Shock.

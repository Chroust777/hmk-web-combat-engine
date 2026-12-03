# Cestování · Cold Water Shock, Coma a návrat postavy · v94.377

Patch se rozbalí přes kořen aplikace v94.376. Obsahuje plánovač cestování, sestavení aplikace, verzi stránky a aktualizaci záznamu auditu.

## Opravené navádění

Ve v94.376 byla postava po zotavení z Coma stále v doložené poloze na zemi. Cestovní plánovač ji správně zablokoval jako průvodce, ale v rozbalovacím seznamu byla obecná nezpůsobilost a vysvětlení pouze ve vlastnosti title. Na řádku chyběla rada, jak pokračovat.

Nově každá nepovolená volba obsahuje konkrétní důvod. Pokud pro daný řádek není žádná způsobilá postava, text se zobrazí také pod výběrem. Postava, u níž je jedinou překážkou poloha na zemi, má v této situaci návod na otevření formuláře Zdraví & Expozice → Ručně nastavit Shock stav postavy (GM) → potvrzení skutečného vstání. Vstání vyžaduje samostatný zdravotní zápis.

## Živá regrese

| Scénář | Ověřený výsledek |
| --- | --- |
| Nasazená v94.376 | Otevření izolované testovací kampaně, čtyři postavy a dvě zvířata, Cloud ✓ a uložený čas 09:15. |
| Ledová voda | Původní cestovní Endurance S. Nato doložené ponoření, potvrzené 3d6 a samostatný Endurance CF, UNC v minutě ukončení cestovního intervalu. Po deseti minutách potvrzený Shock Reroll CF. Počáteční Coma HR a nový d10 se otevřely teprve po CF. |
| Extended Shock → Coma | Splatný Extended Shock Course čtyři hodiny po Shock Rerollu. Úspěch odstranil Extended Shock, současná Coma a UNC zůstaly i po obnově. |
| Tři výsledky Coma | Při prvním splatném Course samostatné větve HR 5 → zotavení, HR 1 → KIA a HR 3 → HR 5 s povinným novým d10. V pokračující větvi byla po obnově vidět další kontrola za jeden den. Dřívější půlnoční povinnost Thirst zablokovala přímý posun za její termín. |
| Souběžná Cold Exposure | Při původním cestovním Endurance CF prošla samostatná expozice, kožní kontrola a zahájení Warming. Vedlejší postup nepřepsal akutní UNC ani splatný Shock Reroll. |
| Návrat po zotavení | Dokončený Coma Course zachoval polohu na zemi. Opravený plánovač zobrazil její důvod a návod na otevření zdravotního formuláře. Po skutečném potvrzení vstání a obnově kampaně byl obnoven výběr průvodce. Potvrzen jeden následující patnáctiminutový interval. |

Klinické běhy pracují se skutečnými ovládacími prvky aplikace a kontrolovanými hodnotami hodů v samostatných kampaních. Pravidlové odkazy HMK 1.2 str. 169, 179 a 185. Nasazenou verzi ověřuje první řádek tabulky. Opravené sestavení v94.377 běželo v izolované kopii.

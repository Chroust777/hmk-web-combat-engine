# Cestování · souběh Injury Morale a ošetření · v94.375

Návazný patch pro v94.374. GM režim odpovídá v94.374. Audit stále používá jednu izolovanou kampaň a nejvýše jeden otevřený cestovní interval.

## Nález na nasazeném webu v94.374

V kampani „QA Cesty · audit čtyř postav“ se po obnově načetl druhý uzavřený interval se zraněním a otevřeným Injury Mishap. Při pokusu zahájit nový interval se správně zobrazil důvod blokace a přímý odkaz na chybějící d100. Injury Mishap CF a Injury Morale CF postupně prošly. U prázdného ABE následoval fokus a červené označení chybějící hodnoty. Uložení CF nabídlo rys za 2 PSY. Vybrán a potvrzen Nervous.

Výběr léčitele zobrazil nezpůsobilého zraněného jako zakázanou volbu. Prázdný d100 při Treatment získal fokus a aria-invalid. Potvrzený hod zahájil Napravení od 09:00 do 09:15. Tlačítko pro posun na konec oznámilo dřívější splatnost Nervous v 09:10, kterou bylo nutno ručně vyhledat v Kalendáři. Po posunu na 09:10 prošel nástup rysu. Po uložení d6 ale přísný kampanový kalendář odmítl i posun na 09:15. Deník ukládal skutečnou minutu plánu bez identifikátoru kampaně, takže ji projekce kalendáře odfiltrovala.

## Opravy

- Nový plán d6 a následný Will zapisují původní přesnou minutu i identifikátor aktivní kampaně spolu s výsledkem.
- Starší plán v94.374 použije již uloženou minutu pouze tehdy, když ho odpovídající časovaný doklad cestovního Injury Morale spolehlivě spojí se stejnou postavou a kampaní. Ověřená vazba nemění původní deník, časy ani hody.
- Pokud dokončení časovaného ošetření předchází splatný cestovní Psyche, původní tlačítko nabídne posun jen k této kontrole. V termínu otevře a zvýrazní příslušný krok ve Zdraví a expozici. Ošetření zůstane otevřené a pokračuje vlastním termínem.

## Živá lokální regrese

| Scénář | Ověřený výsledek |
| --- | --- |
| Přísný kampanový kalendář v94.375, nový plán i import plánu ve formátu v94.374 | Injury Morale CF → Nervous → současné Napravení → potvrzený posun pouze na 09:10 → potvrzení projevu → zaměření d6 → posun na 09:15 → dokončení původního ošetření. Jediný doklad o dokončení, skutečné ošetření rány a shoda stavu po obnově stránky. |
| Čtyři postavy, vůl v postroji s károu, druhý kůň vedený pěšky | Doplnění průvodce, celé skupiny a počasí, zákaz duplicitního přiřazení postavy do souběžné skupiny, pořízení zvířat ve Stáji, chybějící vodič označen na konkrétním poli, naklikaná kára a postroj. Drover Animalcraft CS → Survival CF → Equipment Hazard → Lost Time → čtyři END → potvrzení ponechané poškozené Padded Cap → jeden zápis intervalu a obnova. |
| Čtyři postavy, vůl s károu a druhý kůň s jezdcem | Tentýž scénář s konkrétním jezdcem a doplněným sedlem. Podle dostupných ML společný Drover vyžádal Riding. Uložení zahrnulo obě zvířata i přepravní doklad, čas se posunul až po společném potvrzení. |

| Tracking CF a navazující pochod | Potvrzena identita stopy. Tracking d100 = 100 uložil CF bez Spoor. V dalším pochodu smíšeným lesem se uplatnil jeden bezplatný Bearing bez dalšího Direction d10. Oba intervaly postupně uzavřeny a ověřeny po obnově. |

Strojová regrese staršího plánu zahrnuje oddělení postav a kampaní, zachování skutečné minuty a přednost případného explicitního překladu historické časové osy.

## Otevřené body

Nasazená v94.374 zůstala otevřená u ošetření a Psyche Recovery. Stav cloudové synchronizace na konci hlásil chybu přenosu. Poslední rozpracované změny jsou doloženy v otevřeném prohlížeči, jejich vzdálené uložení zůstává nepotvrzené. v94.375 je ověřena v lokálním prohlížeči. Na nasazení zbývá opakování téhož kroku po aktualizaci, kontrola stavu po načtení z privátního repozitáře a další scénáře dopravy, stopování, zásob, počasí, expozice, veterinární péče a všech zbývajících kombinací CF. Tento patch celý audit neuzavírá.

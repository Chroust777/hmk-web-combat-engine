# HMK Keeper’s Ledger – cestování a zdravotní následky postav

Každý bod má předem dané kritérium dokončení. Před testem zkontrolovat existující výsledky a živě projít jen chybějící scénáře v jedné izolované kampani, vždy s jedním otevřeným intervalem. Ve stejném průchodu ověřit navazující tlačítka, fokus a zvýraznění, potvrzení hodu, zápis, návrat a uložení po obnovení. Oznámit výsledek a uzavření bodu před přechodem k dalšímu. Uzavřený bod otevřít jen při reprodukci chyby nebo změně, která ovlivní jeho chování. Při opravě vydat ZIP bez nasazení a ověřit číslo verze v index.html, app.js a zobrazené aplikaci.

- **Uzavřeno v94.318.** Přelom dne se dvěma skupinami. Intervaly 23:45–00:00 a 00:00–00:15, jeden posun času za interval, nové počasí po půlnoci, čtyři skupinové zápisy zachované po obnovení stránky. Scénář travel-midnight-318.py.
- **Bod 1 uzavřen ve v94.318.** V prohlížeči byl ze zkušebního uloženého úseku vozem založen pěší pochod s jiným členem i průvodcem. Zachované měřítko a typ cesty, zrušená znalost terénu po výměně průvodce, čerstvý Survival a END, samostatný interval včetně zápisu po obnovení. Scénář travel-reuse-318.py.
- **Bod 2 uzavřen ve v94.318.** V prohlížeči prošly dva třicetiminutové intervaly se skutečným vozem z testovací Stáje. Mezi nimi Healing přes Kalendář snížil G4 na S2 a vrátil pohyblivost jedné postavě. Po změně rozdělení rolí měla pěší postava vlastní END, druhý pacient zůstal bez END. Hmotnost pacientů 350 → 185 lb. Celková zátěž vozu 550 → 585 lb, protože dřívější jezdec (200 lb s výstrojí) přesedl na vůz. Starší zápis zůstal beze změny. Nový zápis se zachoval po obnovení. Scénář travel-patient-recovery-318.py.
- **3. Mezery v následcích cestování a počasí u postav.** Jednou srovnat doložené scénáře s pravidly HMK pro příčiny, zóny, typy zranění, ochranu a následky. Zafixovat seznam nepokrytých případů. Živě ověřit jen ty, včetně CF, navazující léčby a koncového stavu až po uzdravení nebo smrt, kde to větev připouští. U sdílených postupů ověřit logiku jednou a u konkrétních zón prokázat správné vstupní hodnoty.
  - **Suchozemské výsledky Endurance (Survival) v extrémním počasí uzavřeny.** HMK str. 149 a 185. Cold Exposure F (sucho HR5, déšť HR4, Warming a zotavení na HR6) je doloženo ve v94.313. Cold CF s omrzlinami a Heat CF se spálením jsou doloženy ve v94.315. V aktuální v94.318 Heat F založilo samostatné HR5, Advance CF snížil HR na 3 a dva patnáctiminutové Course po Compress dovedly stav na HR6, bez spálení a dalších termínů po obnovení. Čtyři živé výsledky S/CS potvrdily příspěvek k únavě úměrný skutečným minutám a absenci zdravotních termínů. Scénáře heat-failure-recovery-318.py, cold-success-318.py a heat-success-318.py.
  - **Nehoda bez rány uzavřena ve v94.319.** Agility CS odvrátila pád bez dalších fyzických hodů. Při Agility F plátová zbroj na hrudníku pohltila Impact 5 při AV 6. Obě větve uzavřely původní termín bez Shocku a léčby a dovolily založení dalšího intervalu. Opravena poloha tlačítka návratu, které je u výsledku v navazujícím formuláři. Balíček ověřen po rozbalení v Chromium.
  - **Anatomické pokrytí uzavřeno ve v94.319.** Podle HMK 148, 167 a 185 porovnáno všech 100 kombinací ZD/LD cestovní nehody v obou větvích Agility F/CF, padesát kombinací pleti a d10 pro Sunburn a 2 400 kombinací větru, doby a F AV pro Frostbite. Živý průchod doplnil čtyři chybějící stranové lokace omrzlin (levé rameno, levý loket, pravá ruka, levé stehno), jejich vlastní termíny a uložení. Sunburn živě prošel všech 24 míst v jednom intervalu, přičemž odlišné hody na obou rukou uložily samostatné rány M1 a S2. V obou větvích prošla i GM volba bez vystavené kůže: bez kožních hodů nebo Shocku, samostatný Exposure Course zůstal v Kalendáři. Kontrola nevyžádala patch.
  - **Souběh ran jednoho pacienta ověřen ve v94.319.** U dvou spálení S2 na opačných rukou zákroky proběhly postupně. Levou ránu ošetřil jeden léčitel s CF a HR2, pravou druhý s CS a HR5. Uprostřed pravého ošetření proběhl a uzavřel se samostatný Heat Exposure Course; původní hod na pravou ránu přežil obnovení. Healing CF levé rány vyvolal infekci, která dočasně pozastavila i pravý Healing. Dva Infection Course CS obnovily oba samostatné termíny, obě rány se poté zhojily a zůstaly tak po obnovení. Scénář sunburn-parallel-care-319.py. Bez změny aplikace.
  - **Souběžné zákroky u různých pacientů ověřeny ve v94.319.** Jeden živý třicetiminutový interval založil dvě nezávislé spáleniny S2. V minutě 945 začali dva různí léčitelé dva zákroky a obsazený léčitel byl při výběru pro druhého pacienta neaktivní. Oba termíny byly splatné v minutě 955. Po dokončení druhého jako prvního zůstal první původní d100 100, původní termín i vazba na pacienta uložená přes obnovení. Dokončení bez nového hodu vytvořilo odpovídající HR2 a HR5 a dva samostatné Healing termíny; oba zůstaly po dalším obnovení. Scénář two-patient-care-319.py. Bez změny aplikace.
  - **Úmrtí při souběhu zákroků ověřeno ve v94.319.** Jeden živý interval založil dvě nezávislé spáleniny. Po samostatných Heat Exposure Course běžely dva časované zákroky splatné v minutě 1425. Fatální Course CF snížil HR prvního pacienta z 2 na 0. Kalendář zrušil právě jeho zákrok a odstranil jeho budoucí zdravotní termíny, zatímco druhému přetrval původní d100 5 a splatné dokončení v téže minutě. Po obnově šel zákrok dokončit bez nového hodu. Healing a Exposure Course druhého zůstaly samostatně evidované. Scénář two-patient-fatal-care-319.py. Bez změny aplikace.
  - **Úmrtí léčitele ověřeno ve v94.319.** Léčitel zahájil časované ošetření druhého pacienta pět minut před smrtelným Infection Course (HR1 → HR0). Aplikace zrušila rozpracovaný zákrok s důvodem úmrtí léčitele, neaplikovala jeho d100 100 a zachovala pacientovu otevřenou ránu i její Healing. Po obnově stránky byl zemřelý léčitel neaktivní v nabídce, náhradník zahájil vlastních deset minut s novým d100 5. Dokončení uložilo HR5 a správný Healing termín, oba údaje přežily další obnovení. Scénář healer-fatal-care-319.py. Bez změny aplikace.
  - **Závěr cíleného bloku pro lidi.** Doloženy cestovní nehody se zraněním i bez něj, lidská anatomická matice, Cold/Heat Exposure, omrzliny a spálení, krvácení až Blood Shock a STN, odložený Grim Wound, navazující Treatment a Healing, infekce i amputace a Cold Water Shock s Extended Shock a Coma. Pokrytí zahrnuje zotavení, smrt, souběh ran jednoho i více lidí a oddělení zdravotních termínů při úmrtí pacienta nebo léčitele. Pro již doložené scénáře byly použity výsledky původních průchodů, nové okrajové případy ověřeny ve v94.319. Veterinární ošetření je další samostatný blok.

## Veterinární ošetření ve Stáji

- **Kalendář → Stáj → Treatment → Healing a Infection Course ověřeno ve v94.319.** Dva oddělené živé průchody s jediným třicetiminutovým intervalem v každé testovací kampani. Kalendář po cestovní nehodě otevřel zraněného koně mezi dvěma zvířaty, správnou ránu a výběr léčitele. Nezpůsobilý léčitel byl neaktivní. Physician ML72 a Index 7 zůstaly zachované a základní veterinární postih −10 se díky Animalcraft snížil na −5 (HMK 82). Časované ošetření zachovalo původní d100 80 i konec 08:45 po obnově. Po Treatment CF přešel Healing CF u správné rány na Infection Course HR4. V zotavovací větvi se infekce vrátila na HR6, dva Healing CS zhojily ránu S3. V druhé větvi dva denní CF snížily HR4 → HR2 → HR0, stav úmrtí odstranil další termíny koně. Oba koncové stavy prokázány po obnovení. Scénáře veterinary-calendar-319.py a veterinary-fatal-319.py. Bez změny aplikace.
- **Cestovní Shock → zotavení → Treatment ověřeno ve v94.319.** U dvou živých průchodů zranění hlavy S3 vedlo k UNC po dokončení intervalu v 08:30. Kalendář po obnově zachoval ošetření pozastavené a v 08:40 otevřel splatný Shock Reroll správného koně ve Stáji se zaměřeným d100. V přímé větvi CS obnovil schopnost ošetření, dokončeného v 08:55. V druhé větvi F založil Extended Shock HR5. Treatment zůstal pozastavený až do úspěšného Course po čtyřech hodinách v 12:40, dokončení ve 12:55. Obě větve uložily ošetření CS a přesný Healing termín stejné rány, ověřený po obnovení. Scénáře veterinary-shock-319.py a veterinary-extended-shock-319.py. Bez změny aplikace.
- **Zotavovací větev po CF Shock Rerollu ověřena ve v94.319.** Cestovní zranění hlavy S3 vedlo ke stavu UNC. V 08:40 Kalendář zaměřil d100 ve Stáji a po potvrzení CF průvodce vyžádal d10 pro první Coma Course. Extended Shock i Coma měly HR4 a samostatné termíny, které přežily obnovu stránky. Extended Shock Course CS v 12:40 zpřístupnil ošetření původní rány jiným léčitelem i při trvajícím bezvědomí (HMK 179–180). Treatment skončil ve 12:55 a uložil vlastní Healing. Následující den v 08:40 Kalendář otevřel d100 správného Coma Course. CS ukončil bezvědomí a po obnově zůstal uložený původní Healing termín. Scénář veterinary-coma-319.py. Bez změny aplikace.
- **Smrtelná větev Coma uzavřena ve v94.319.** Po cestovní nehodě a ošetření původní rány zůstal v Kalendáři budoucí Healing. První Coma CS zotavovací větve je doložen předchozím scénářem. V samostatné smrtelné větvi první CF (den 2 v 08:40) snížil HR4 na HR2, vyžádal potvrzení d10 a po obnovení zachoval bezvědomí, další termín i Healing. Druhý CF (den 3 v 08:40) ukončil Course při HR0 bez dalšího d10. Stáj ukázala úmrtí správného koně a zdravý stav druhého koně. Kalendář odstranil budoucí Healing zemřelého, přičemž záznam o ošetření zůstal v ráně. Stav úmrtí a absence budoucích povinností přetrvaly po obnovení. Scénář veterinary-fatal-coma-319.py. Bez změny aplikace.
- **Akutní péče od existujícího zvířecího Bleederu po Blood Shock ověřena ve v94.319.** Dva živé průchody na izolované kopii se založenou testovací ranou hlavy G5 Blunt s cestovním původem. V 08:05 Kalendář otevřel správného koně a správné d100 ve Stáji. Blood Loss 56 proti ML50 (HMK 178) přidal 2 BP. Kalendář poté otevřel výběr léčitele, označil nezpůsobilého jako nepřístupného a uložil pětiminutové ošetření do 08:10. Po obnovení otevřel správný Physician d100. Veterinární −5 a Cauterisation +30 daly z ML72 hodnotu EML97. Výsledek S vyžádal jeden další Blood Loss (3 BP), CS jej přeskočil (2 BP). Obě větve zastavily krvácení, uložily kauterizaci a po obnovení otevřely okamžitý Blood Shock Reroll u správného koně. CS ukončil Shock a zachoval krevní ztrátu. Scénář veterinary-bleeding-319.py. Bez změny aplikace.
- **Cestovní Compound Injury → Bleeder u koně opraveno a uzavřeno ve v94.320.** Ve v94.319 starší G4 znemožnila Agility a formulář neumožnil pokračovat. Ve v94.320 GM potvrdil automatický CF bez d100 (HMK 170) a pokračoval hody nové nehody. V živém testu s připravenou starší G4 na hlavě a novým zraněním v 08:30 se krvácení připojilo ke starší ráně zhoršené na G5. Nová rána S3 byla uložena zvlášť. Tlačítko návratu do Cestování bylo přímo u výsledku. Po obnově Kalendář v 08:35 otevřel původní ránu správného koně a zaměřil Blood Loss d100. Uložený hod naplánoval další interval na 08:40. Při neúspěšném Compound hodu d10 10 zůstala starší rána G4 bez Bleederu. Regrese s běžným Agility d100 prošla až k uložení Treatment a Healing termínu. Číslo v94.320 potvrzeno v index.html, app.js, titulku, navigaci i patičce. Ověřeno na kopii po rozbalení ZIP, bez nasazení.
- **Smrtelná větev opakovaného Blood Loss CF u koně uzavřena ve v94.320.** Dvě připravené cestovní krvácející rány u dvou koní v jedné izolované kampani. Kalendář při každém hodu otevřel ve Stáji správného koně a správnou ránu, zaměřil d100 a vyžádal potvrzení hodnoty. První CF v 08:05 dal 3 BP a UNC. Po obnovení přetrval termín 08:10 i budoucí Blood Loss Regeneration. Druhý CF dosáhl 4 BP a KIA, uzavřel krvácení a odstranil další termíny a aktivní hody zemřelého. Stav přežil obnovu stránky. Druhý kůň měl beze změny svůj splatný hod, který se dal dokončit a naplánoval další interval na 08:15. Scénář veterinary-fatal-bleeding-320.py. Bez změny aplikace.
- **Blood Loss Regeneration u přeživšího koně uzavřena ve v94.320.** V prohlížeči byl ze založeného cestovního Bleederu získán stav 3 BP a ukončen Blood Shock. Zhojení rány bylo připravenou podmínkou samostatného testu regenerace. Minutu před prvním desetidenním termínem byly hod i zápis zamčené, v termínu Kalendář otevřel správného koně ve Stáji a zaměřil d100. CF 10. den zachoval 3 BP a přeskočil 20. den. S 30. den snížil ztrátu na 2 BP a slabost z anémie z 15 na 10. CS 40. den snížil obě na nulu a Kalendář odstranil další kontrolu. Z END10 a ostatní slabosti 5 vyšlo EML45. Anémie, Windedness ani Weariness hod neovlivnily (HMK 181). Po každém obnovení zůstal uložený počet BP i správný další termín nebo ukončení řady. Scénář veterinary-blood-regeneration-320.py. Bez změny aplikace.
- **Denní Grim Wound u koně opraven a ověřen ve v94.321.** Živý časovaný zákrok na připravené cestovní ráně boku G4 skončil CF, založil Grim Wound a otevřel krvácení od konce zákroku. Krvácení zastavilo CS při kauterizaci. Ve v94.320 splatný formulář ponechal zvířecí Location Shock prázdný a zaměřil jej místo d100. Ve v94.321 použil ověřenou anatomii plemene a zónu rány (Location Shock 4) i odpovídající Shock EML 52. Pět denních CS vyvolalo STN a každý samostatný Shock Reroll prošel ve Stáji po potvrzení další akce. Pátý den snížil Healing CS ránu z G4 na S2, ukončil Grim Wound a zachoval běžný Healing termín. V oddělené smrtelné větvi denní CF dosáhl Shock Index 10 a budoucí povinnosti koně zmizely i po obnovení. Kontrolní lidský průchod ověřil historický Grim Shock před obnoveným Healing. Ověřeno na kopii po rozbalení ZIP, verze v94.321 v index.html, app.js, titulku, navigaci i patičce. Bez nasazení.
- **Grim Wound → UNC → Extended Shock a Coma u koně ověřeno ve v94.321.** Zákrok CF na připravené cestovní ráně boku G4 a zastavení následného krvácení proběhly v prohlížeči. První denní Grim Shock F v 08:00 způsobil UNC s indexem 9. Kalendář po obnově otevřel splatný Shock Reroll stejného koně v 08:10. CF zpřístupnil a vyžádal potvrzení d10. Oba průběhy vznikly s HR4 pod zdrojem původního Grim Shock a se správným ID rány. Extended Shock Course byl splatný v 12:10, Coma následující den v 08:10. Zápisy přežily obnovu. CS ukončil Extended Shock při trvajícím bezvědomí. Mezitím šel vyřídit další Grim Shock v 08:00 bez změny zdroje, HR nebo termínu Coma a bez nového Rerollu. CS v 08:10 ukončil Coma; Grim Wound i další běžný Healing zůstaly v Kalendáři. Scénář veterinary-grim-coma-321.py. Bez změny aplikace.
- **Souběžné Heat Exposure u dvou koní ověřeno ve v94.321.** Živý třicetiminutový interval v jedné kampani skončil v 08:30 a založil dva samostatné zdravotní postupy ze stejného zdroje, oba po CF s HR4. První souběžné kontroly byly ve 12:30, druhé v 16:30. Po dvou CF první kůň dosáhl HR0 a Kalendář odstranil jeho budoucí povinnosti. Druhý kůň měl beze změny svůj stav i splatnou kontrolu v 16:30. Po obnovení ho Kalendář otevřel ve Stáji se zaměřeným d100. Po vyvedení z horka založil nový patnáctiminutový termín a CS v 16:45 ukončil expozici při HR6. Po posledním obnovení zůstalo uložené zotavení druhého i úmrtí prvního. Scénář veterinary-paired-weather-321.py. Bez změny aplikace.
- **Převzetí cestování po úmrtí a zotavení koní ověřeno ve v94.321.** Původní interval měl dva koně. Po živém dokončení obou větví Heat Exposure a obnově stránky nový plán automaticky zařadil pouze zotaveného. Stejný výběr se obnovil po vypnutí a opětovném zapnutí převzetí. Nový interval 16:45–17:00 prošel novými cestovními hody a byl uložen právě jednou. Uložený zdravotní přehled patřil jedinému skutečně jedoucímu koni a vlastník se shodoval se Stájí. Po obnovení zůstaly oba intervaly, původní záznam stále obsahoval oba koně a nový pouze zotaveného. Scénář veterinary-travel-reuse-321.py. Bez změny aplikace.
- **Vlhký Cold Exposure, výstroj a Warming u koní ověřeny ve v94.321.** Jeden živý třicetiminutový interval v přerušované plískanici. U dvou koní stejného plemene byl stejný Hazard d6 6. Při GM potvrzené výstroji AV +2 měl chráněný kůň celkové AV6, bez Endurance a zdravotního termínu. Výstroj AV +1 dala celkové AV5, otevřela Endurance a F při vlhkých podmínkách založil HR4. Po vyvedení z chladu se termín posunul z 12:30 na 10:30. Warming S v 10:30 zvýšil HR na 5 a CS ve 12:30 ukončil expozici při HR6. Kalendář pokaždé zaměřil správný d100, prázdný hod neuložil a stav i termíny přežily obnovu. Scénář veterinary-cold-warming-321.py. Bez změny aplikace.
- **Trvalé omezení po zhojení cestovní rány koně ověřeno ve v94.321.** Živá cestovní nehoda založila ránu boku S3 a ošetření F dalo HR4 s možností Permanent Impairment. Devět skutečných Healing Rolls proběhlo ve Stáji přes termíny v Kalendáři. Do 15. dne bylo trvalé omezení 0, ve 20. dni dosáhlo 5. Agility se při S3 stále počítala s vyšším postihem −10. CS 25. den změnil ránu na M1 a zafixoval datum, od něhož se trvalé omezení dál nezvyšovalo. Ve 40. dni bylo stále 5, CS 45. den ránu zhojil a odstranil další Healing. Po obnově stránky zůstal skutečný postih Agility −5. Odpovídá HMK str. 182. Scénář veterinary-permanent-321.py. Bez změny aplikace.
- **Souběžné veterinární ošetření dvou koní stejného vlastníka ověřeno ve v94.321.** Na dvou připravených cestovních ranách boku S3 proběhly dva živé časované zákroky od 08:00 do 08:15. Obsazený léčitel byl pro druhého koně viditelný a nešel vybrat; druhý léčitel ošetření zahájil. Oba původní hody i identita zákroků přežily obnovu. Kalendář zaměřil správný zákrok i tlačítko Dokončit ošetření. Druhý zákrok šel uzavřít jako první (CS, HR6); první zůstal uložený a po další obnově šel dokončit původním hodem (F, HR4) v téže minutě. Samostatné Healing povinnosti o pět dnů později zůstaly přiřazené správným ranám i po obnovení. Scénář veterinary-parallel-treatment-321.py. Bez změny aplikace.
- **Přerušení jednoho ze dvou souběžných veterinárních ošetření ověřeno ve v94.321.** Dva koně stejného vlastníka a dvě připravené cestovní rány S3. V 08:05 byl první léčitel uveden do bezvědomí jako testovací vstup. Kalendář zaměřil přerušení jen jeho zákroku. Původní d100 81 zůstal v historii bez účinku. Druhý zákrok šel dokončit v 08:15 s původním d100 5. Třetí léčitel zahájil náhradní zákrok v 08:05 s novým d100 5 a dokončil jej v 08:20. Po obnově přetrvaly záznamy o přerušení i dokončení a obě Healing povinnosti zůstaly přiřazené správným ranám. Scénář veterinary-interrupted-treatment-321.py. Bez změny aplikace.
- **Integrita ZIP ověřena.** Archivy v94.320 a v94.321 prošly kontrolou integrity a všechny položky jsou bajtově totožné s odpovídajícími testovanými kopiemi. Verze se shodují v index.html a app.js.

## Závěrečné ověření auditu cestování a cestovních zdravotních následků

1. **Zvířecí anatomie a hranice zranění uzavřeny ve v94.321.** Srovnání s HMK str. 148, 166–170, 352, 355 a 357 zahrnulo 14 profilů zvířat a tabulky B, C, D, E, I, J. Vyčerpáno 16 800 kombinací d10 zóny, d10 lokality, d6 Impact a Agility F/CF, celkem 53 280 ověření výsledného zdravotního stavu při zahrnutí všech úrovní Shock. Pokryto 2 640 minutí, 2 000 pohlcených zásahů a 12 160 zásahů M1 až G5. V prohlížeči prošly chybějící rozdílné větve: pes krysař při ZD 8 minul, vůl pohltil Impact 6 hodnotou AV6, sokol měl G5 pravého křídla s vlastním krvácením splatným v 08:35. Návrat do Cestování a právě jeden uložený výsledek přežily obnovu u všech tří. Dříve doložené zlomeniny zahrnují blok běžného Healing při HR2 a zhojení při HR4. Scénáře veterinary-anatomy-321.mjs a veterinary-anatomy-boundary-321.py. Bez změny aplikace.
2. **Závěrečný živý průchod uzavřen ve v94.321.** V prohlížeči prošel čistý start v94.321 i postupné rozbalení v94.320 a v94.321 na izolovanou rozehranou kampaň z v94.319. Po každé aktualizaci přetrval starší interval 08:00–08:30 i splatnost obou Healing Rolls v den 6 v 08:30. Starší lidská rána byla připraveným vstupem a koňská rána vznikla živě po cestovní nehodě. Kalendář otevřel Zdraví & Expozici u člověka a Stáj u koně, v obou případech se správnou ránou a zaměřeným d100. Po potvrzení hodů se lidská rána zhojila, koňská klesla na M1 a její další kontrola zůstala na den 11 v 08:30. Čerstvé cestovní hody a potvrzení nového intervalu 08:30–08:45 ponechaly právě jeden zápis každého intervalu i po obnově. Závěrečné otevření kopie s původním balíkem aplikace potvrdilo shodu uložených dat. Verze ověřena v index.html, app.js, titulku, navigaci i patičce. Scénář final-travel-upgrade.py. Bez změny aplikace a bez nasazení.
3. **Audit uzavřen.** Domluvené kontroly cestování, počasí a navazujících zdravotních postupů u postav a zvířat mají zaznamenaný výsledek. Rozdílné postupy byly prověřeny živými průchody a kombinace pro sdílené tabulky výpočtovou kontrolou. V tomto rozsahu nezůstala žádná otevřená kontrola ani potvrzená neopravená chyba.

## Cestovní kronika, Obory a Projekty, Alchymie a situační hody

Kontroly proběhly v Chromium na izolovaných kampaních z kopie po rozbalení v94.325. Výchozí verzí byla v94.324. ZIP v94.325 má ověřenou integritu a shodné číslo verze v index.html, app.js, titulku, navigaci a patičce.

### 1. Cestovní kronika v Notes & Logbook

- **Filtr dne doplněn ve v94.325.** Volba „Pouze den X“ je dostupná v osobním zápisníku a v historii GM. Oba pohledy sdílejí volbu během otevřené relace. Den zahrnuje intervaly, které do něj skutečně zasahují. Konec přesně v 00:00 se počítá k předchozímu intervalu a druhý den zobrazí až úsek začínající v 00:00 nebo interval, který po 00:00 pokračuje.
- **Ověření.** Dvě skupiny dokončily intervaly 23:45–00:00 a 00:00–00:15 s rozdílným denním počasím. Po obnově stránky prošel výběr dne, přechod z GM do Notes, fokus po změně, počasí u času, skrytí a obnova filtrovaného zápisu i návrat na všechny dny. Hranice intervalu pokračujícího přes 00:00 byla navíc ověřena výpočtem. Při dalším průchodu prošla shoda textu ve dvou pohledech, editace, obnova, ruční poznámka s herním časem, GM oprávnění k mazání hodů a statistiky S/CS/F/CF a hvězdiček. Historie byla prověřena na šířkách 360 a 390 px.
- **Rozsah změny vyprávění.** Z textu o setkání zmizel odkaz na kroniku samotnou. Tento průchod ověřil zobrazování vyprávění a skutečné cestovní podklady. Celkový počet vět a míra opakování napříč generátorem nebyly měřeny.

### 2. Obory, Projekty a Alchymie

- **Obory a Projekty.** Ověřeno otevření 62 postupů ve 29 oborech bez aktivního červeného kroku a s 42 neaktivními tlačítky „Zrušit přípravu“ u prázdných formulářů. Ověřena dostupnost postupu při nedostatečném ML/DP, odemčení Ceramics při získání 1 DP, podmínky Engineering i přímý vstup přes Skill Tests a blokace nepřipravené Alchemy. Kontrola vzhledu zahrnula celý řádek Weaponcraft, 116 modrých tlačítek a 41 dvojic zahájení a zrušení. Faeriecraft ověřil podmínku Ælrhin i živý průchod přes Jewelcraft včetně přerušení a návratu.
- **Výroba a peníze.** Prošly start a zrušení přípravy u Brewing, přechod od návrhu mlýna k dokončené stavbě přes Kalendář, Ceramics se dvěma samostatnými výsledky CF a CS a čtyři stupně výsledku Cookery. Odečet, kontrola nedostatku peněz, zlomkové ceny, vrácení ceny jednoho z rozpracovaných kusů a obnova stránky prošly v hotovostních scénářích. Součástí byly Mineralogy, Ceramics, Jewelcraft, Construction, Cookery a Perfumery.
- **Alchymie podle HMK str. 268.** Ověřena kapacita 15 samostatných zahájení pro pět elixírů (Mindsalve, Fireshield, Poison, Quiescence a Healing), vlastní hody trvání 10 + 3d6 dní, potvrzení dílny, přerušení a náhrada dávky. Kalendář zpřístupnil Preparation Roll až v termínu. Prošel výpočet s Alchemy, Herblore, Mineralogy, Mathematics SR a samostatnými Augmentation d10. Dvě dávky splatné v téže minutě dokončily vlastní d100 42 a 43 a získaly AS7 a AS6. Identita obou výsledků přetrvala po obnovení. V tomto bloku nebyla potřebná úprava aplikace.

### 3. Situační hody

- **Legerdemain proti Awareness a Discourse (HMK str. 68 a 77).** Ověřeny úspěšný a neúspěšný trik s odhalením i bez něj, obě orientace zadání, rozstřel po shodě d100 a opakovaný shodný d10. Po obnovení zůstal uložen původní test. Rozprava použila rozdílné Law ML obou účastníků a správně ukázala vítěze i shodu SV. Krátká Persuasion měla vlastní vyhodnocení.
- **Vystoupení, lezení a čich (HMK str. 66–68, 77, 81 a 84).** U Dancing, Musician, Singing a Legerdemain prošly jednotlivé stupně modifikátorů od −20 do +25, návaznost na doložený Charm a vypršení za hodinu. Osazení 60 ft jistících skob vyžadovalo 20 minut, úspěch přidal bonus jinému lezci a lano další +2 SV. Prošly hranice SV4 a SV6 pro lano s uzly a bez uzlů. Pasivní čich použil nejvyšší způsobilé ML a aktivní čich Perception. Čich fungoval u jednotlivého i opposed hodu.
- **Conspiracy a Kinship (HMK str. 34 a 139–140).** U Intrigue prošly modifikátory sítě a jazyka, překlad, pomocník, hvězdičky a správné pořadí dalších hodů po CF. Kalendář po obnově otevřel navazující test konkrétního pokusu. Ověřeny úspěšná záchrana, odmítnutí dalšího pokusu a odhalení. Kinship prošel všemi čtyřmi výsledky, zapsal postih −10 po CF, držel jej do úspěchu a umožnil doložený Fate. Chybějící Estrangement neotevřelo hod. V tomto bloku nebyla potřebná úprava aplikace.

## Závěr harmonogramu a podrobný průchod výrobou · v94.326–v94.327

### Cestovní kronika

- **Jazykový bod uzavřen ve v94.326.** Při stejných vstupech vzniklo v 18 432 zkoušených kombinacích 243 různých vět oproti 209 ve v94.325. V 240 po sobě jdoucích deštivých lesních scénách klesl celkový počet bezprostředních opakování vět o terénu a srážkách z 201 na nulu. V prohlížeči prošly Pepa u otěží, Michal jedoucí na voze a Hatatitla v zápřahu. Text v osobním zápisníku a historii GM byl shodný. Ověřeny datum, počasí, role postav a nápověda u dovedností. Situační testy uzavřené ve v94.325 jsou v předchozí části záznamu.

### Výroba, inventář a návazné hody

- **278 výrobků a základních receptů prošlo přes S, F, CS a CF.** Z 1 112 průchodů skončilo 450 prodejem přímo vyrobeného kusu. Dalších 249 ověřilo ruční vložení a prodej shodného katalogového předmětu. U těchto 249 se kvalita ani identita zakázky nepřenáší. Zbylých 413 průchodů skončilo výstupem v samostatném postupu nebo bez použitelného kusu. Prodej byl potvrzen v aplikaci a u běžného inventáře se kontrolovalo současné odebrání položky a připsání sjednané ceny.
- **Kvalita dílny a nástrojů.** Výpočtová kontrola 176 dílenských receptů pokryla 65 230 kombinací včetně TN 1–5, Tool Quality +0 až +3, pokud je volitelná, rozdílného přidělení hvězd a obou odlišných výsledků CF. Výroba zámků potvrdila dopad vady i dodatečný čas 2d6 dní. Samostatně prošlo 250 výpočtů vína a všech pět kvalit vinařské dílny živě. U čtyř druhů nápojů byly ověřeny podmínky zrání, cena a u neúspěšné dávky správné ukončení.
- **Alchymie a byliny.** V prohlížeči prošlo všech 35 nabízených elixírů přes S, F, CS i CF. Do existující lahvičky bylo uloženo 122 výsledků, zbylých 18 dávek znehodnotil následek CF. Dále prošlo 12 druhů bylinných přípravků přes všechny čtyři výsledky. U 36 vznikla použitelná dávka v lahvičce a 12 skončilo bez použitelné dávky. U Alchymie byly ověřeny samostatné augmentace, volitelný Mathematics a po CF větve Will včetně Aural Recovery. Vlastní receptura prošla S a CS s postihem −3 k Preparation SV. Druhá postava tuto recepturu převzala a dokončila S s postihem −1. Obě verze šly uložit do lahvičky.
- **Další postupy.** Perfumery prošlo 32 průchody nad osmi výrobky, včetně 23 potvrzených prodejů. Jewelcraft prošel 44 scénáři materiálu, kamene a ocenění. Shipwright prošel 48 scénáři typu lodi a způsobu stavby. Engineering ověřil 64 průchodů nad 16 novými návrhy a Construction 80 průchodů nad 20 novými typy staveb. Menší mlýn už byl doložen ve v94.325. Dále byly ověřeny Agriculture, Weather Lore, Timbercraft, Embalming a Writing, kopírování a čtení. U Writing byl živě ověřen CF dopisu → Will F → prodloužení o 50 %. U Cookery vedl CF s nulovým SV přes podání nejedlého pokrmu k hodu strávníka. F a CF způsobily nevolnost, S a CS nikoli. Trapping a Fishing prošly čtyřmi výsledky. Po Fishing CF vedly výsledky původního d100 100 a 95 ke zvláštnímu testu Dexterity a Agility. CF obou těchto testů založil v Kalendáři krok zranění. Animalcraft prošel po 180 denních lekcích výsledky S, F a CS. Po CF s d3 = 1 se výcvik uzavřel až po dalších 30 potvrzených lekcích, bez získaných MB.
- **Předání výrobku do inventáře.** Některé výsledky nemají přímý inventární doklad. Patří sem nápoj po zrání v Brewing, oceněný šperk v Jewelcraft a hotová loď v Shipwright. U katalogových protějšků byla zkoušena práce s katalogovým předmětem. Chování vyrobeného kusu v inventáři je doloženo jen tam, kde předání existuje. Nebyly zkoušeny všechny kombinace osob a podmínek při pozdějším použití hotových výrobků ani individuální účinek po podání každého z 35 elixírů.

### Opravené chyby ve v94.327

1. **Kalendář → dílenská zakázka nebo Engineering.** Po předchozím vyhodnocení mohl Kalendář zobrazit Skill Tests bez formuláře d100 aktuální zakázky. Odkaz nyní otevírá konkrétní rozpracovanou zakázku a obnoví formulář pro její hod. Opravu potvrdily opakované průchody původně zasažených zakázek včetně zámku Complexity 1 a šestnácti návrhů Engineering s CF.
2. **Fishing → potvrzení úlovku.** Formulář úlovku se mohl objevit dvakrát a uložení úlovku z časovaného rybolovu selhalo kvůli kontrole platné jen pro původní SV. Úlovek nyní navazuje jedním formulářem na správný původní hod a ukládá se jednou. Ověřeno S 8, F 6, CS 10 a CF 0 jednotek potravy.
3. **Prodej alchymistické lahvičky.** Plná lahvička zobrazí důvod hned při pokusu o prodej z inventáře. Po vyprázdnění se prodej úspěšně potvrdí, odstraní prázdný kus a připíše cenu právě jednou. Převod plné lahvičky jiné postavě v kampani je nadále dostupný.
4. **Regrese ZIP.** ZIP byl rozbalen na izolovanou kopii v94.325. Všech šest položek odpovídá bajtově testované verzi. V prohlížeči prošly historie hodů a kroniky v osobních Notes i GM, oprávnění, filtry, opětovné načtení a šířky 360 a 390 px. Testy probíhaly bez nasazení.

## Revize pokrytí a předání výrobků · v94.328

- **Předání hotového výrobku.** Nová vazba na původní zakázku v Brewing, Glassworking, Hideworking, Jewelcraft, Lockcraft, Metalcraft, Textilecraft a Woodworking. 102 voleb × S/F/CS/CF, celkem 408 živých průchodů a 306 skutečných prodejů. Přeneseno SV a kvalita, u zámků i dosažená Complexity a cena. U vína přešla konečná cena z potvrzení zrání. Po prodeji a načtení nelze stejný výsledek vyzvednout znovu. Vyrobená skleněná lahvička prošla naplněním a použitím Mindsalve i návratem na prázdnou hmotnost.
- **Podmínky.** Zopakována kontrola 63 voleb v 30 oborech včetně informačních záložek Herblore na dvou profilech. U Writing, Scribing a Reading se po vyprázdnění volby předlohy už neukazuje dřívější požadavek a zahájení je neaktivní. Shipwright zobrazuje ML po postihu za zvolený styl. Faeriecraft zobrazuje řemeslné předpoklady i v náhledu bez formuláře.
- **Alchymie.** Po podání nebo aplikaci živě prošlo 23 dostupných elixírů. U Weakness byl opraven odmítnutý zápis na vytvořené postavě, jejíž odvozené dovednosti se po změně STR dříve nepřepočítaly. Regrese z rozbaleného ZIPu potvrdila snížení STR, navazující přepočet, zachování Shock ML a odebrání skutečně spotřebované lahvičky. Aqua, Dreamwalk, Equipoise, Formfix, Ghostsight, Might, Passion, Shout, Soulbuffer, Sustenance, Traumashield a Wakefulness mají výrobu, ale přímo ověřenou absenci akce pro automatické vyhodnocení účinku.
- **Otevřené okraje rozsahu HMK.** Samostatné otevírání zámků (str. 78), úplný Mercantilism s odbornostmi a trhy (str. 80), předání některých dílenských výrobků mimo výše uvedené obory se všemi jejich vlastnostmi a návazný převod či prodej dokončených plavidel. Shipwright ukládá stavbu a násobitele potvrzené GM. Vydání HMK 1.2 u této dovednosti odkazuje na neotištěnou tabulku násobitelů. Úplná shoda všech rutin příručky s aplikací zůstává nepotvrzená.
- **Distribuce.** ZIP v94.328 zahrnuje osm položek včetně změn od v94.325. Porovnány bajty finálního balíku po rozbalení a ověřena verze v aplikaci. Doplňující zpráva HMK-zprava-revize-v94.328.md uvádí výsledky podle oborů a elixírů.

## Lockcraft · otevírání zámků · v94.329

- **Postup podle HMK str. 7 a 78.** Obory a Projekty → Lockcraft → Otevírání zámku. Postava musí mít dostupné Lockpicks. U zámku ve scéně se zadá jeho označení a Complexity 1–9. U vyrobeného zámku v inventáři se použije dosažená Complexity z dokladu o výrobě.
- **Hod a opakování.** Complexity × 10 a −20 ML za každý předchozí CF stejné postavy u stejného zámku se odečítají před výpočtem EML. Při upraveném ML ≤ 0 nelze začít. Na EML mají vliv doložená únava a příslušná omezení. Po potvrzení d100 se zadá 3d6 pro dobu. CS ji zkrátí na polovinu kol s běžným zaokrouhlením. Záznam ukládá kola a sekundy. Minutový kalendář se při zápisu neposouvá.
- **Ověření.** V prohlížeči prošly CF, F, S i CS, požadavek na Lockpicks, kumulace tří CF a blokování při ML ≤ 0 po obnovení stránky. U jiného zámku se postih neuplatnil. Prošel živý postup od výroby zámku přes otevření až po prodej s uchováním historie. Výpočtové zkoušky potvrdily oddělení historie podle postavy a kampaně, zohlednění dalších modifikátorů a odmítnutí změny potvrzeného záznamu. ZIP je kumulativní od v94.325 a byl prověřen po rozbalení.
- **Otevřené body.** Úplný Mercantilism, zbývající návaznosti dílenských výrobků a plavidel a 12 dosud neautomatizovaných účinků elixírů.

## Mercantilism · trhy, ocenění a obchod · v94.330

- **Postup podle HMK str. 33, 61, 73 a 80.** Obory a Projekty → Mercantilism. Evidence trhu umožňuje zapsat název a známou MKT 1–9. Ocenění zboží, znalost trhu a znalost trasy ukládají d100, EML, SL, SV a případné zjištění GM. Podle vztahu k domácí kultuře se na ML použije 0 / −10 / −20 / −40 / −60. Hod pod nulovým upraveným ML je blokovaný.
- **Odbornosti podle HMK str. 80, 92 a 414.** Nabídka obsahuje všech 21 tištěných odborností a dovoluje vlastní název. GM zapisuje již získané ML odbornosti. Při známém SB je strop SB × 7. Výběr odbornosti použije její ML pro konkrétní hod. Rozdělování DP či XP do odborností aplikace tímto postupem nepočítá.
- **Odhad a skutečný obchod.** GM může doplnit odhad ceny zboží. MKT ani SV samy neurčují cenu, množství ani změnu hotovosti. Nákup a prodej používají dosavadní katalog a inventář. Posudek uchovává verzi údajů o trhu a případné odbornosti z doby hodu.
- **Ověření.** V prohlížeči prošly všechny čtyři úrovně výsledku, kulturní postihy, nulová hranice ML, změna MKT po obnovení stránky se zachováním původního posudku, nákup z katalogu a následný prodej s přesnými změnami hotovosti. Výpočtová kontrola potvrdila strop odbornosti, započtení dalšího postihu EML a odmítnutí nepříslušné odbornosti, cizí kampaně, zastaralého trhu či změněné historie. Z finálního rozbaleného ZIPu prošel i Lockcraft. Balík je kumulativní od v94.325.
- **Otevřené body.** Automatizovaný rozvoj odborností přes DP/XP, zbývající návaznosti dílenských výrobků a plavidel a 12 dosud neautomatizovaných účinků elixírů.

## Historie Skill Checků · v94.331

- **Uzavřeno.** GM může trvale odebrat jednotlivý hod z Historie Skill Checků v Notes & Logbook i v GM historii. Dříve odstraněné hody zůstávají mimo přehled a položka pro jejich obnovení byla odstraněna. Hody zůstávají doložené pro pravidla a statistiku.
- **Ověření.** Lokální prohlížeč přes ZIP patche. U společného cestovního intervalu prošlo smazání jednotlivých END hodů bez dopadu na další hody, druhou postavu nebo uloženou epizodu. Prošlo smazání samostatného hodu, ochrana hráčského režimu a zachování skrytí starších záznamů. S připravenými výsledky S, CS, F a CF se po smazání a obnovení stránky nezměnil žádný počet ani součet nebo rozložení SV hvězdiček. Scénář logbook-delete-331.py.

## Dílenské výrobky a plavidla · v94.332

- **Předání dílenských výrobků uzavřeno v kontrolovaném rozsahu.** Rozpracovaný výrobek vyžaduje původní SV, potvrzené Masterwork hody nebo vadu a dokončení v termínu. Ze zakázky lze předat stejný vyrobený kus. Ukládají se použitelné vlastnosti z výsledku dílny, například WQ, dosah, Draw, modifikátor Impact, Pull, výsledek AQ/AV u Padded Swaddle a doložená prodejní hodnota. Šípy a střely do kuše evidují skutečný typ hrotu, 12 kusů a změřenou hmotnost sady. Padded Swaddle má výsledek výroby a vlastní inventární doklad. Aplikace nemá doložené jeho anatomické pokrytí pro automatické vybavení jako zbroj.
- **Další fyzické výstupy.** V inventáři se eviduje nákres, várka chleba, skutečná výtěžnost mlýna dle GM a dva druhy výrobků Mineralogy. U Mineralogy se přenáší velikost várky, úroveň výsledku a SV jako TN. Ověřen je inventář a prodej, použití obsahu výrobku je mimo tento průchod. Případná výrobní vada neurčuje sama skutečnou prodejní cenu.
- **Ověření dílny.** 83 voleb × S, F, CS a CF. Ze 332 průchodů skončilo 330 předáním skutečného výsledku a potvrzeným prodejem. U nákresu a chleba vedl CF s nulovým SV k uzavření bez předatelného kusu. Dalších pět průchodů s CF a SV 4 ověřilo delší práci a předání výrobku bez vady. V testech se střídaly dílny TN 1–5. Po prodeji a načtení položku nelze vydat znovu. Regrese z rozbaleného ZIPu pokryla také víno, skleněnou lahvičku a Historii Skill Checků.
- **Plavidla.** Všech 10 typů, 12 platných kombinací typu a stylu, každá se S, F, CS a CF. Všech 48 průchodů prošlo přes potvrzení termínu, dokončení, jednorázový zápis k doloženému kotvišti a prodej za ručně potvrzenou cenu. V rozbaleném ZIPu prošlo také předání druhé postavě, zachování kotviště a identity v inventáři po obnovení, oddělení při přepnutí kampaně a prodej novým vlastníkem. Výpočtové testy odmítly předčasné a duplicitní předání, změnu uloženého dokladu, neoprávněnou změnu vlastníka a opětovné vydání prodaného plavidla.
- **Doložená pravidla a distribuce.** Výrobní náklad plavidla a skutečný příjem z prodeje se vedou samostatně. Násobitele času a nákladu potvrzuje GM, protože příslušná tabulka v dodaném HMK 1.2 chybí. ZIP obsahuje 16 souborů kumulativně od v94.325. Porovnány bajty po rozbalení, ověřena verze a testováno lokálně bez nasazení.

## Alchymie · použití posledních 12 elixírů · v94.333

Po v94.333 má všech 35 kanonických elixírů použití nebo podání evidované v aplikaci. Toto vydání doplňuje dříve otevřených 12 položek. Účinek se váže ke skutečné dávce, příjemci a inkrementům v deníku. Typický průchod je vytvoření dávky, naplnění skutečné lahvičky, hod na vypití, jednorázové vyprázdnění lahvičky a navazující účinek. Následující tabulka uvádí rozsah jednotlivých návazností.

| Elixír | Průchod a návaznost |
|---|---|
| Aqua | Automatická denní potřeba vody klesá po dobu účinku na čtvrtinu. Voda se eviduje i jako částečný výdej ze skutečné nádoby a dílčí zbytek zůstává v inventáři. |
| Dreamwalk | Tělo zůstává nečinné, dokud není potvrzen návrat. Spirit d100 zaznamená Reembodiment, Weariness a případné STN. Větev CF přidává Aural Shock až po návratu. |
| Equipoise | Úspěšný skutečný Fate Roll otevře d10 proti AS. Hod upraví přínos původního Fate a odečte 1 nebo 2 AS. Po neúspěšném Fate se další d10 nehází. |
| Formfix | GM zadá doložené F nebo CF seslání či invokace. Formulář spočítá d10, případné zlepšení o jeden stupeň a spotřebu AS. |
| Ghostsight | Přepnutí perspektivy, limit astrálních kol, potvrzené pozorování Spirit Sensing a návrat se spotřebou 1 AS. |
| Might | Výslovně zahájené posílení STR o 4, skutečná kola, konec posílení a odečet AS. Strength test a ENC čtou aktivní posílení. |
| Passion | Trait určený při přípravě se promítne jako Disorder. U staré dávky GM potvrzuje původní volbu. CF uchovává skutečný d10, vylosovaný Impulse a jeho PSY. |
| Shout | Vybraní skuteční příjemci do 30 ft, Shock d100 proti SHK 6, ztráta sluchu s HR5 a potvrzený Healing. Navazující Shock Reroll vede přes Zdraví a Expozici. |
| Soulbuffer | Odečte dříve získaný nebo nově přidaný Aural Shock při pobytu v těle, úbytek AS a odpovídající Weakness. |
| Sustenance | Automatická denní výživa čerpá doloženou dávku. Aktivní den spotřebuje 1, potvrzený klidový den ½. |
| Traumashield | Ke skutečnému Shock Rollu zadanému GM dopočítá d10, snížení původního SHK a spotřebu AS. |
| Wakefulness | Platné dny chrání před záznamem spánkové deprivace za pokryté 24hodinové období. Dosavadní zotavení Weariness lze provést. |

- **Ověření.** 48 živých průchodů vypitím, 12 elixírů × S/F/CS/CF. Prošel skutečný záznam dávky a návrat použité lahvičky na prázdnou hmotnost. U vybraných elixírů prošly navazující akce, spotřeba AS a zápis výsledku. Doloženy též Aqua a Sustenance v uzávěrce dne, opakovaný odběr ¼ galonu ze skutečné vody výpočtovým testem, automatický Equipoise v dialogu Fate, absorpce existujícího Aural Shocku při Soulbuffer a Shout se skutečnou druhou postavou, Shockem, zotavením i Healing sluchu. Ve společné kampani prošla také skutečná kombinace Aqua a Equipoise CF. Uložila Aural Shock 5 a vedlejší účinek Aqua +30 Weariness.
- **Rozsah.** Formfix a Traumashield výsledky počítají z hodu zadaného GM. Ghostsight eviduje pozorování potvrzené GM. Passion předává doložený trait a intenzitu do přehledu účinků. U Might jsou automaticky zapojené Strength a ENC. Ostatní kontextové použití posílení a úplné napojení Formfix a Traumashield do všech možných vyvolávajících postupů zůstávají mimo ověřený rozsah. Aqua, Sustenance a další účinky v jiných kombinacích s Profusion/Physic nebyly živě vyčerpány pro všechny dvojice a pořadí.
- **Další bod harmonogramu.** Mercantilism – automatizace rozvoje odborností přes DP/XP.
- **Předání.** Aktualizovaný harmonogram a dosavadní záznam auditu je součástí tohoto ZIPu pod cestou `docs/HMK-plan-a-zaznam-auditu.md`. Aplikace byla testována lokálně.

## Mercantilism · rozvoj odborností a potvrzení ve formulářích · v94.334

- **DP a XP uzavřeny v rozsahu Mercantilism.** Obory a Projekty → Mercantilism → Rozvoj odbornosti přes DP a XP. Bod původně věnovaný obecnému Mercantilism nad SM 5 lze přesměrovat k jedné odbornosti. Odebere jeden obecný Mastery Boost a přidá dva po sobě jdoucí Mastery Boosts odbornosti. Výchozí ML nové odbornosti je obecné ML po přesměrování daného bodu. Přidělený bod i změnu ML dokládá deník. Tvorba postavy uchovává své původní alokace. Strop odbornosti je SB × 7 (HMK str. 92).
- **XP.** Za ukončené sezení lze zapsat příděl 10 XP, jednou podle názvu nebo čísla pro tuto postavu a kampaň. Zlepšení stojí aktuální Index obecného Mercantilism (nejméně 1 XP). Přidává až +2 ML vybrané odbornosti při SM 5. Na Mercantilism připadá nejvýše jedno zlepšení z posledního přídělu a zbytek se sčítá s dalšími příděly. Zůstatek slouží pouze Mercantilism. Dříve doloženou odbornost lze nadále zaznamenat ručně. Zápis zlepšení váže výsledek na předchozí doklad a příděl (HMK str. 80, 413–414).
- **Potvrzení ve formulářích.** Povinná zaškrtávátka „GM potvrzuje…“ a obdobné formulace v Oborech a Projektech převzalo tlačítko příslušného formuláře. Podmínky jsou dohledatelné u zápisu. Volitelné údaje, které ovlivňují výsledek, zůstaly volbami, např. znalost návrhu Karúnè a započtení Secondary Modifier u Trappingu.
- **Ověření.** Lokální prohlížeč prošel 36 oborů a 74 obrazovek včetně 54 výběrů postupu. Živý test s připravenou alokací původních DP změnil obecné Mercantilism z ML 80 na 75 a založil Ceramics ML 84 (75 + 5 + 4). Po útratě 7 XP se Ceramics zvýšilo na ML 86. Hodnota i zbývající 3 XP zůstaly uložené po obnovení stránky. Druhé sezení dovolilo zlepšit jinou odbornost. Výpočtové testy pokryly čerpání přes dva příděly při ceně 11 XP, hranici SB × 7, odmítnutí duplicitního sezení, izolaci postav a kampaní a ochranu potvrzených dokladů. Regrese zahrnula čtyři výsledky ocenění, evidenci trhu, nákup a prodej, dílenské předání tří výrobků, tři typy plavidel a přípravu, naplnění a vypití Aqua, Equipoise a Might.
- **Otevřené kontroly.** Nadále platí rozsah a popsané zbývající návaznosti alchymie z v94.333. K ověření zbývají další použití posílení Might a kombinace Aqua, Sustenance, Physic a Profusion v rozdílném pořadí.
- **Předání.** Kumulativní ZIP od v94.325 obsahuje průběžný harmonogram a výsledky v `docs/HMK-plan-a-zaznam-auditu.md`. Testováno lokálně po rozbalení.

## Atlas · K4 · v94.335

- Na žádost uživatele dočasně pozastaven audit Alchymie; otevřené body v94.333–334 zůstávají beze změny. Atlas rozšířen o K4 stejným způsobem jako K5: originální vektorové PDF, samostatná legenda, stejná kalibrace a sektorový výřez, sdílené nástroje a navigace. Registr map a validace kampaně zobecněny; mlha synchronizována v kódu pro oba sektory se zachováním starých dat. Původní mapové soubory nezměněny.
- PASS: syntaxe JS, 50 převodů, měřítko, hranice, validace a migrace staršího snapshotu, vizuální kontrola PDF a legendy. Živé testy blokovány prohlížečem a nedostupným CDN; interakce, skutečné vykreslování PDF.js, synchronizace mlhy a zápisy v produkci nejsou potvrzeny. Podrobnosti a reprodukční testy v `docs/HMK_ATLAS_PATCH_v94.335.md` a `tools/test-atlas-94335.*`. Bez nasazení.

## Atlas · K6 · v94.336

- Navázáno na atlasový patch v94.335. Do Atlasu doplněn sektor K6 stejným způsobem jako K4/K5: originální vektorové PDF, samostatná legenda, stejná kalibrace, shodný detailní viewport a rozšířená společná logika Atlasu bez zásahu do ostatních modulů.
- PASS: syntaxe JS, 75 převodů, měřítko, hranice K4/K5 a K5/K6, validace a migrace staršího snapshotu, vizuální kontrola PDF a legendy K6. Podrobnosti v `docs/HMK_ATLAS_PATCH_v94.336.md` a `tools/test-atlas-94336.*`.
- ŽIVĚ NEOVĚŘENO: lokální browser test zablokován `ERR_BLOCKED_BY_ADMINISTRATOR`, takže skutečné vykreslení PDF.js, interakce a produkční běh v browseru nejsou v tomto prostředí potvrzeny. Bez nasazení.

## Atlas · L4 · v94.337

- Navázáno na atlasový patch v94.336. Do Atlasu doplněn sektor L4 stejným způsobem jako K4, K5 a K6: originální vektorové PDF, samostatná legenda, stejná kalibrace, shodný detailní viewport a rozšířená společná logika Atlasu bez zásahu do ostatních modulů.
- PASS: syntaxe JS, 100 převodů, měřítko, hranice K4/K5, K5/K6 a K4/L4, validace a migrace staršího snapshotu, vizuální kontrola PDF a legendy L4. Podrobnosti v `docs/HMK_ATLAS_PATCH_v94.337.md` a `tools/test-atlas-94337.*`.
- ŽIVĚ NEOVĚŘENO: lokální browser test zablokován `ERR_BLOCKED_BY_ADMINISTRATOR`, takže skutečné vykreslení PDF.js, interakce a produkční běh v browseru nejsou v tomto prostředí potvrzeny. Bez nasazení.

## Atlas · L5 a legendy · v94.338

- Přidán L5 (Tontury Lake North), nikoli již existující L4; označení ověřeno v PDF. Výřez L5 posunut +9 pt podle skutečného rámce. Legenda K5 zachována, K4/K6/L4/L5 sjednoceny ve 300 DPI bez černého svislého titulku, s originálními symboly, měřítkem a copyrightem.
- PASS: syntaxe JS, 125 převodů, hranice pěti sektorů, měření v kódu, migrace a validace, vizuální kontrola legend a lokální render PDF. Podrobnosti `docs/HMK_ATLAS_PATCH_v94.338.md`, `tools/test-atlas-94338.mjs`.
- Živý browser průchod neproveden (předchozí pokusy blokovány prostředím); PDF.js a produkční interakce zůstávají neověřené. Bez nasazení. Audit Alchymie pozastaven.

## Atlas · J4 · v94.339

- Doplněn J4 západně od K4, originální PDF, legenda 300 DPI bez černého svislého titulku podle K5. Zachována dosavadní registrace, měřítko a společná logika Atlasu; ostatní mapy a herní moduly beze změny.
- PASS: syntaxe JS, 150 převodů souřadnic, hranice J4/K4 a dřívější hranice, kalibrace v kódu, validace/migrace, bitová shoda J4 s originálem. Podrobnosti v docs/HMK_ATLAS_PATCH_v94.339.md a tools/test-atlas-94339.mjs.
- Živý prohlížečový průchod neproveden; dřívější lokální testy blokovány. Náhled výřezu vytvořen, jeho otevření selhalo na přenosové chybě. Bez nasazení; Alchymie nadále pozastavena.

## Atlas · L6 · v94.340

- Doplněn L6 (Haralen) vpravo od K6 a pod L5, originální PDF, legenda 300 DPI bez černého svislého titulku podle K5. Výřez posunut o −2,7 pt podle skutečného rámce; společná kalibrace zachována (odchylka grafické stupnice L6 cca 0,27 %). Ostatní mapy a herní moduly beze změny.
- PASS: syntaxe JS, 175 převodů, hranice K6/L6 a L5/L6 i dřívější hranice, kalibrace v kódu, validace/migrace, vizuální kontrola mapového výřezu a legendy, bitová shoda L6 s originálem. Podrobnosti docs/HMK_ATLAS_PATCH_v94.340.md a tools/test-atlas-94340.mjs.
- Živý prohlížečový průchod neproveden; předchozí lokální testy blokovány prostředím. Bez nasazení. Audit Alchymie nadále pozastaven.

## Atlas · J5 · v94.341

- Doplněn J5 pod J4 a vlevo od K5, originální PDF, legenda 300 DPI bez černého svislého titulku podle K5. Rámeček shodný s J4/K4; dosavadní výřez i společná kalibrace zachovány (odchylka grafické stupnice J5 cca 0,27 %). Ostatní mapy a herní moduly beze změny.
- PASS: syntaxe JS, 200 převodů, hranice J4/J5 a J5/K5 i dřívější hranice, kalibrace v kódu, validace/migrace, vizuální kontrola mapového výřezu a legendy, bitová shoda J5 s originálem. Podrobnosti docs/HMK_ATLAS_PATCH_v94.341.md a tools/test-atlas-94341.mjs.
- Živý prohlížečový průchod neproveden; předchozí lokální testy blokovány prostředím. Bez nasazení. Audit Alchymie nadále pozastaven.

## Atlas · J6 · v94.342

- Přidán sektor J6 (Kaldor • Evael, PDF verze 2.0), devátý detail; legenda 300 DPI podle K5 bez černého pruhu. Vlastní výřez a kalibrace J6 podle skutečné stupnice; starší mapy beze změny.
- PASS: syntaxe JS, 225 převodů souřadnic, hranice J5/J6 a J6/K6, měřítko, trasy, validace a migrace starších snapshotů, vizuální kontrola mapy a legendy. Podrobnosti v `docs/HMK_ATLAS_PATCH_v94.342.md` a `tools/test-atlas-94342.mjs`.
- Živý prohlížečový průchod neopakován kvůli dřívější blokaci prostředí. Bez nasazení. Alchymie zůstává pozastavena.

## Atlas · I6 · v94.343

- Přidán sektor I6 (Chelna Gap, PDF verze 1.1), desátý detail; legenda 300 DPI podle K5 bez černého pruhu. Vlastní výřez a kalibrace podle skutečné stupnice I6; starší mapy a ostatní moduly beze změny.
- PASS: syntaxe JS, 250 převodů souřadnic, hranice I6/J6, měřítko, trasy, validace a migrace starších snapshotů, vizuální kontrola mapy a legendy, bitová shoda I6 s originálem, reprodukovatelný bundle. Podrobnosti v `docs/HMK_ATLAS_PATCH_v94.343.md` a `tools/test-atlas-94343.mjs`.
- Živý prohlížečový průchod neopakován kvůli dřívější blokaci prostředí. Bez nasazení. Alchymie zůstává pozastavena.

## Atlas · živý audit deseti sektorů · v94.344

- **Zdroj.** Pracovní kopie odpovídá veřejnému commitu v94.343 `7d5a09c9f373d558fbbbaf9f66b53673b40ed738`. Samostatný ZIP z chatu se nepodařilo otevřít. Příručka HMK v1.2 je dostupná.
- **Opraveno.** Produkční Atlas načítá PDF.js 4.10.38 a worker ze složky aplikace. Opuštění detailu zruší rozpracované čtení PDF. Volitelné časové poznámky značek lze opět zadat, upravit nebo odebrat ve stávajícím formuláři. Herní datum a čas jsou ruční a zapisují se do stávajícího formátu. V popisku se zobrazují i starší uložené termíny.
- **Živě ověřeno v izolované kampani.** Všech deset detailů I6, J4, J5, J6, K4, K5, K6, L4, L5, L6 v produkčním vstupu v94.344. PDF a legendy, návrat, hustota vykreslení do 400 %, posun, měřítko a měření. V každém detailu prošly značky s poznámkou, poloha a dva body družiny, poznámka k bodu, šest nástrojů kartografie, vrstva trasy, Zpět a Znovu a odlišnosti GM a hráče. Z přehledu prošlo odhalení a zakrytí štětcem přes všech 13 hranic, z detailů se změna projevila na přehledu.
- **Geografická kontrola.** Všech 13 hranic vizuálně porovnáno podle vykreslených originálů. Návaznost terénu a společný sektorový převod potvrzeny. Na některých listech zůstává mírný posun kresby u okraje. Přesná geodetická registrace samostatně vydaných listů nebyla doložena.
- **Kompatibilita.** Prohlížeč přes skutečné rozhraní aplikace prošel uložením, opětovným načtením a synchronizací starší kopie kampaně mezi dvěma profily s kontrolovanou simulací GitHub Contents. Otevřený zůstává skutečný vzdálený zápis a načtení v soukromém testovacím repozitáři.
- **Předání.** Rozdílový patch na v94.343 bez nasazení. Podrobnosti v `docs/HMK_ATLAS_PATCH_v94.344.md`. Alchymie zůstává pozastavena. Po uzavření Atlasu pokračují kombinace Aqua, Sustenance, Physic a Profusion, další kontexty Might a návaznosti Formfix a Traumashield v dohodnutém rozsahu.

## Alchymie, obory a projekty · v94.345

- Podle zadání obnoven audit Alchymie a řemesel po v94.344. Pravidlová reference HMK 1.2, zejména str. 68 a 269–274. Výsledky pocházejí z lokálního živého Chromium a izolovaných dat kampaně.
- V potvrzovaných formulářích oborů, projektů, alchymie a bylin jsou místo checkboxů pokyny u tlačítek. Chronicle Spread → Aktuální stav postavy zobrazuje uložené účinky, účinné STR při Might, úpravu Persuasion při Cookery a údaje o trvání podle pravidel příslušného efektu.
- Živě prošla příprava pěti druhů elixírů až po naplnění lahviček, všech šest pořadí Aqua, Sustenance a Physic, částečné snížení obou účinků z AS 10 na AS 1 a jedna větev Profusion F → CF, aktivace a ukončení Might včetně návratu po obnovení, zobrazení Erudition, výroba a přidání dlaždice i lahvičky do inventáře a podání Cookery s bonusem +10 v uloženém hodu Charm a jeho vypršením. Dále základní kontrola 36 oborů, 74 zobrazení a 47 vykreslených formulářů.
- Nadále otevřené jsou Formfix, Traumashield, širší kontexty Might, další větve Profusion a denní uzávěrka Aqua a Sustenance včetně pozastavení účinku při Aural Shock. U dalších oborů pokračovat živými průchody výsledků a jejich použití. Podrobnosti a hranice průchodů v `docs/HMK_ALCHEMY_PROJECTS_PATCH_v94.345.md`.

## Formfix, Traumashield a Might · v94.346

- Formfix živě prošel pro doložený Spellcasting F → S, Invocation CF → F a neúspěšný d10 bez úbytku AS. Účinek se zobrazuje v aktuálním stavu postavy. Audit zahrnul alchymistický krok se zápisem doloženého neúspěchu.
- Traumashield je zapojen přímo do původního Shocku při Frostbite, Sunburn, pádu při lezení, zranění při Fishing, lidské nehodě Survival a zásahu Shout. Úspěch snižuje SHK i AS o 1, neúspěch zachová obě hodnoty. Uložení váže účinek na identitu původního Shocku, samostatný d10 a skutečnou dávku. Navazující stav vychází z upraveného SHK.
- Živé průchody vycházely z izolovaných scénářů s připravenou vyvolávající situací. Samotné lahvičky vznikly výrobou v prohlížeči a jejich účinky nabyly účinnosti skutečným požitím. Ověřen úspěch a neúspěch d10, pozastavení při Aural Shock, bezpečné odmítnutí chybějícího d10 u Shout a zachování dokladů po obnovení.
- Might ověřen v uloženém Strength SV (EML 65 → 85 → 65). Při skutečném Agility SV se zátěží se díky ENC změnil EML 60 → 70 → 60, přičemž Agility ML zůstalo 75.
- Další kontrola Traumashieldu začne u samostatného formuláře pro zranění ohněm a dalších prvotních Shock Rollů, které počítají SHK vlastní cestou. Endurance u ponoření a samostatný Shock Reroll nemají stejný výpočet SHK. Dále pokračuje kontrola kombinací Aqua, Sustenance, Physic a Profusion s denní uzávěrkou při Aural Shock. Praktické průchody otevřených dílenských výrobků zůstávají v harmonogramu.

## Běžný oheň a denní výživa při Aural Shock · v94.347

- Traumashield přímo v původním formuláři běžného ohně. Živě ověřeny Location, Area, dotyk rukou, nulový účinný Impact, Aural Shock a stejný zásah bez dávky. U Location se původní SHK 7 snížil na 6, což zabránilo STN. U Area se SHK 8 snížil na 7. Původní hod, d10, AS a skutečný zdravotní stav mají společný uložený doklad.
- Aqua počítá pouze doložené minuty mimo Aural Shock. Sustenance pracuje v dosavadní denní jednotce a neodečte dávku za účetní den, v němž byla pozastavena. Živě prošly tři uzávěrky po skutečném vypití, Erudition CF, skutečný Will Recovery v Kalendáři, zachování předchozích uzávěrek a obnova stránky.
- Otevřeny další relevantní prvotní Shock Roll s vlastním SHK, zbývající větve Profusion a praktické návaznosti oborů a projektů. Detail v `docs/HMK_FIRE_NUTRITION_PATCH_v94.347.md`.

## Traumashield u amputací a Grim Wound, hranice Profusion · v94.348

- Živě ověřen Traumashield při amputaci těžké omrzliny po časovaném zahájení i při amputaci infikované končetiny přímo z Infection Course. Obě větve SHK 7 → 6 a AS 10 → 9. Dávka se zapíše spolu s operací v její koncové minutě. Denní Grim Wound Shock prošel SHK 6 → 5, novým denním termínem a zachováním zápisu při obnovení.
- Profusion živě prošlo s počty 0 až 4 aktivních dávek, rozšířením skupiny kritických neúspěchů, zachováním S i CS a samostatným Physic bez přepočtu Profusion. U čtyř aktivních účinků Physic na F snížil všechna AS z 10 na 1. Pravidlová kontrola prošla 2 000 kombinacemi hodu, ML a počtu dávek přímo nad tabulkou HMK.
- Příští praktické průchody navážou na otevřené vazby oborů a projektů. Podrobnosti a hranice testů v `docs/HMK_Grim_Amputation_Profusion_PATCH_v94.348.md`.

## Pečení chleba, převzetí výrobku a použití vyrobené lahvičky · v94.349

- U Pečení chleba vede karta projektu i nově převzatý výrobek stejnou kvalitu podle Cookery jako deník. V inventáři se dříve používala stupnice Ceramics. V lokálním Chromium prošly SV 0, 2, 4 a 7 od zahájení přes termín, generování a potvrzení hodu po převzetí jedlé várky. Předání bez checkboxu vyžaduje skutečnou hmotnost. Várka i doklad přežily obnovu a druhé převzetí nebylo možné. Načtení starší uložené kampaně zachovalo její inventář a historii.
- Živý průchod Glassworking → 4oz lahvička → inventář → Aqua → vypití. Chronicle Spread zobrazuje účinek AS 10. Dávka má záznam o vyprázdnění téže vyrobené lahvičky a ta zůstala v inventáři i po obnovení.
- Výroba a předání obou výrobků Mineralogy mají dřívější ověření. Pravidlová aplikace směsí při útoku je mimo rozsah tohoto auditu (HMK str. 81 a 110). Závěr se týká výše uvedených průchodů. Podrobnosti v `docs/HMK_BREAD_VIAL_PATCH_v94.349.md`.

## Might při zvedání těžkého předmětu · v94.350

- **Uzavřeno v rozsahu Strength SV pro zvedání.** Původní postup zobrazoval hody a Endurance SR. Výsledek a deník nyní uvádějí mez hmotnosti pro zdvih nad hlavu a nízký zdvih podle HMK 1.2 str. 85 a 273. Počítají z doloženého efektivního STR a konečných hvězd konkrétního hodu.
- **Živý průchod.** Před aktivací, po aktivaci a po skončení Might dal stejný Strength d100 41 EML 65 → 85 → 65. Limit nad hlavu 230 → 370 → 230 lb, nízký zdvih 460 → 740 → 460 lb. Ověřeny i hranice 0 a 5 hvězd, úspěch a neúspěch Endurance SR, červené pole a blokace zápisu bez potvrzeného d10. Chronicle Spread po obnově během účinku zobrazil účinné STR 17. Základní STR ani herní minuta se nezměnily. Po vypršení kleslo AS o 1.
- Výpočet limitu neúčtuje konkrétní zvednutý předmět ani únavu. Dávka byla připraveným vstupem ze staršího výrobního průchodu, její vypití a celý nový postup proběhly v aplikaci. Podrobnosti v `docs/HMK_MIGHT_LIFT_PATCH_v94.350.md`.

## Might při Aural Shock · v94.351

- **Opravená blokace kalendáře.** Ve v94.350 Aural Shock skryl ukončení již aktivního Might, ačkoli jeho konec byl podmínkou posunu k zotavení. Kalendář nyní dovoluje zapsat doložené ukončení při pozastaveném bonusu. Zahájení dalšího posílení zůstává při Aural Shock zamčené.
- **Živě ověřeno.** Vypití Might, aktivace +4 STR, Erudition CF se skutečným HP d6, Aural Shock 1 a obnova. Devět z předepsaných deseti kol zápis odmítlo. Deset kol odečetlo právě 1 AS a umožnilo posun k Will Recovery. Po zotavení vzniklo nové posílení na devět kol. Starší zápis neobnovil původní posílení. Základní atribut postavy se nezměnil.
- Regrese z rozbaleného patche potvrdila běžné ukončení Might i pokračování ze zablokovaných dat v94.350 se zachováním všech starších dokladů. Podrobnosti, průběh a rozsah v `docs/HMK_MIGHT_AURAL_PATCH_v94.351.md`. Přechod z aktivního Ghostsight při Aural Shocku nebyl součástí tohoto průchodu.

## Ghostsight při Aural Shock · v94.352

- **Opravená blokace kalendáře.** Návrat k fyzickému pohledu z již zahájeného astrálního pohledu zůstává dostupný i při Aural Shock. Nové přepnutí a Spirit Sensing jsou při Aural Shock pozastavené. Kalendář a Chronicle Spread ukazují perspektivu nebo pozastavený účinek.
- **Živě ověřeno.** Výroba Ghostsight a Erudition, AS 10 v samostatných lahvičkách, vypití Ghostsight, přepnutí s limitem pěti kol a zápis Spirit Sensing. Následující Erudition CF způsobil Aural Shock 4. Návrat po šesti kolech byl odmítnut. Návrat po doloženém jednom kole odečetl AS 10 → 9 právě jednou. Will Recovery uvolnil nové přepnutí, běžný návrat snížil AS 9 → 8.
- Ověřen upgrade z kampaně zablokované ve v94.351, obnova stránky bez ztráty starších záznamů a regrese Might při Aural Shock. Podrobnosti v `docs/HMK_GHOSTSIGHT_AURAL_PATCH_v94.352.md`.

## Dreamwalk a návrat do těla · v94.353

- **Nehybnost.** Ve v94.352 byla při vypití Dreamwalk v části zúčtování rozšířených účinků ztracena evidence nehybnosti. Quiescence a Dreamwalk nyní používají společné odvození stavu. Živě ověřena nehybnost po vypití a po obnově, včetně blokace vlastního podání další dávky a posunu za termín návratu.
- **Reembodiment.** Původní postup postrádal Trance Secondary Roll. Při doloženém ML 55 zvýšil d10 1 výsledek Spirit S → CS a uchránil před 5 Weariness. Při d10 10 nebo bez SR zůstal Spirit S a přibylo 5 Weariness. Ověřen generátor a zápis hodnot.
- **Aural Shock.** Po kritickém neúspěchu při vypití nastoupil Aural Shock 3 až po návratu. Bez Soulbuffer prošlo zotavení v Kalendáři, s aktivním Soulbuffer klesla jeho AS 10 → 7 a Aural Shock byl pohlcen. Záznamy přežily obnovu, včetně již dokončeného návratu z v94.352. Podrobnosti v `docs/HMK_DREAMWALK_RETURN_PATCH_v94.353.md`.

## Atlas · stabilita sektorových map při posouvání · v94.354

- **Potvrzená závada.** Všech deset detailů používalo stejné PDF vykreslování. Po delším tahu ale pomaleji vykreslované soubory dočasně odkryly okraj mapy mimo poslední ostrý výřez. V mobilní zkoušce se to projevilo u K6 a I6. Kontrolní K5 při shodném postupu dokreslil nový výřez včas.
- **Opraveno.** Ostrý výřez má větší rezervu a při malém tahu se nemění. Pod ním zůstává vykreslená celá mapa ze stejného originálního PDF. Nový výřez lze zobrazit až po dokončení a pouze pro aktuální pohled. Kalibrace, měřítko a herní data se nepřevádějí.
- **Ověření.** Desktopový a dotykový mobilní Chromium v izolovaných relacích prošly všech 10 sektorů. Kontrola zahrnovala posun stránky a legendy, malé i dlouhé tahy a překryv po překreslení. Podrobnosti v `docs/HMK_ATLAS_SCROLL_PATCH_v94.354.md`.

## Atlas · posouvání stránky přes hnědý okraj mapy · v94.355

- **Potvrzeno v Chromiu s emulací dotyku.** Svislý tah z hnědého okraje zachytával Atlas ve v94.343 i v94.344. Ve v94.344 při něm K5 a J6 v pozorovaném průchodu vyměnily plátna PDF i při stejné poloze mapy.
- **Opraveno v původním ovládání.** Tah z hnědého okraje posouvá stránku. Tah přímo na mapě zůstává mapovým gestem. Vykreslování detailu je izolováno ve výřezu. Při tahu na hranici mapy se při stejné poloze nepřepočítává pohled.
- **Živá regrese.** Všech deset detailů prošlo dotykovým posunem stránky z okraje bez změny PDF pláten a porovnáním výřezu i obou panelů po návratu stránky na původní pozici. Blikání na fyzickém telefonu zůstává neověřené. Podrobnosti v `docs/HMK_ATLAS_MOBILE_SCROLL_PATCH_v94.355.md`.

## Atlas · vykreslování hlavní mapy při mobilním scrollu · v94.356

- Uživatelův snímek z telefonu ukázal výpadky grafiky kolem hlavní mapy I4–L7 při 11 % a viditelném hnědém okraji. Předchozí patch v94.355 upravoval především detailní sektory. Na hlavní mapě dál blokoval Atlas dotykový scroll přes okraj a používal vlastní 3D transformaci.
- Stejné 2D vykreslení a izolovaný výřez teď používají hlavní mapa i detaily. Na menší dotykové obrazovce se původní motiv Atlasu posouvá se stránkou bez filtru. Legenda používá běžné vykreslení obrázku.
- V izolované mobilní emulaci prošel scroll hlavní mapy v obou směrech při 11 % s aktivní mlhou, kontrola okolních panelů, otevření K5, návrat a obnova kampaně. Prošla i regrese synchronizace mlhy, Zpět a Znovu a náhled GM a hráče. Výpadky grafiky z telefonu nebyly přímo reprodukovány. Podrobnosti v `docs/HMK_ATLAS_OVERVIEW_SCROLL_PATCH_v94.356.md`.

## Atlas · pergamen pod legendami · v94.357

- Uživatel potvrdil, že po v94.356 se grafika při mobilním scrollování už nerozpadá. Změna ve v94.357 řeší bílé pozadí legendy, které zůstalo po vypnutí prolínání.
- Hlavní mapa a deset detailních sektorů zobrazují původní popisky a symboly s průhledným podkladem. Je pod nimi průběžná textura pergamenu příslušného panelu. Mobilní způsob vykreslování a dotykové ovládání zůstávají z v94.356. Podrobnosti v `docs/HMK_ATLAS_PARCHMENT_LEGENDS_PATCH_v94.357.md`.

## Alchymie · Wakefulness a spánková deprivace · v94.358

- Po návratu z Dreamwalk a dokončení oprav Atlasu ověřen ruční zápis 24 hodin bdění ve Zdraví a Expozici. Ve v94.357 dávka vypitá uvnitř sledovaného období nezabránila předčasnému připsání Weariness. Původní formulář teď kontroluje ochranu před zápisem, včetně dávek vypitých uvnitř období, a potvrzení je součástí tlačítka.
- Izolovaný živý průchod s přípravou Wakefulness a Physic ověřil odmítnutí dílčího i celého chráněného období, skutečné vypití Physic (AS 10 → 0), následný Endurance SR za 24 hodin bez ochrany a uchování zápisů po obnovení.
- Další ověření naváže na automatické pokračování otevřené epizody přes Kalendář a pravidelný odpočinek při Wakefulness. Podrobnosti v `docs/HMK_WAKEFULNESS_PATCH_v94.358.md`.

## Alchymie · Wakefulness v Kalendáři a odpočinek · v94.359

- V navazující otevřené epizodě po vypití Wakefulness zůstával původní termín Endurance. Kalendář a ruční formulář nyní sdílejí výpočet nejbližšího úplného 24hodinového období bez ochrany. Přirozený konec i zásah Physic se promítnou do termínu. Nový termín po potvrzení hodu se počítá od jeho doložené minuty.
- Průchod v izolované kampani ověřil čtyřhodinový odpočinek při Wakefulness, snížení únavy z 10 na 5 a odmítnutí druhého zápisu ve stejný den. Z nového termínu šlo otevřít správné d10 a pokračovat v původní epizodě. Zápis a následující termín vydržely po obnovení.
- Podrobnosti a hranice průchodu v `docs/HMK_WAKEFULNESS_CALENDAR_PATCH_v94.359.md`.

## Alchymie · Wakefulness na hranici cestovního intervalu · ověření v94.359

- **Uzavřeno v rozsahu cestovního předání.** Dva živé průchody v lokálním Chromiu a izolované kampani, po ukončení účinku přes Physic i po přirozeném vypršení. Z požadovaných 30 minut Cestování omezilo interval na 10 minut do skutečného termínu. Čas a zdravotní stav se nezměnily při založení ani při přípravě výsledku skupiny.
- Po skutečném potvrzení cestovních hodů se kalendář zastavil přesně v minutě kontroly. Založení dalšího intervalu bylo blokované do původního Endurance SR ve Zdraví a Expozici. Tlačítko otevřelo správnou postavu a zaměřilo d10. Úspěch zapsal +10 Weariness, neúspěch +15. Samotný zdravotní hod neposunul čas.
- Po obnovení stránky prošel navazující 20minutový úsek. V deníku zůstaly dva navazující cestovní doklady a jediný nový Endurance SR. Bez změny aplikace. Podrobnosti v `docs/HMK_AUDIT_WAKEFULNESS_CESTOVANI_v94.359.md`.

## Alchymie · Passion, Disorder a Impulse · v94.360

- Chronicle Spread u aktivního Passion zobrazuje Disorder určený receptem a doložený vedlejší Impulse s PSY. Ve v94.359 byl v tomto přehledu vidět pouze údaj o síle dávky. Historické doklady přetrvávají po skončení účinku.
- Původní formulář při potřebě doplnit Impulse zaměří d10 příslušné dávky. Zápis pokračuje po potvrzení skutečného hodu. Doložen je přímý CF Passion i souběh po Aqua CF. Nedokončený hod v těchto průchodech nespotřeboval lahvičku.
- V izolované kampani ověřena výroba, fyzické lahvičky, snížení účinku prostřednictvím Physic, generovaný i ruční d10 a obnova kampaně. Rozsah v `docs/HMK_PASSION_PATCH_v94.360.md`.

## Alchymie · Equipoise d10 v dialogu Fate · v94.361

- Po úspěšném Fate je dostupný generátor Equipoise d10 a ruční vstup. Chybějící hod se zvýrazní a zaměří. Neúspěšný Fate skryje a vyčistí vstup. Deník ukládá d10 včetně jeho původu.
- Živě ověřena výroba a vypití dávky, uložení generovaného úspěchu s AS 10 → 8, ručního neúspěchu s AS 8 → 7 a Fate F se zachováním AS 7. Kontrola zahrnovala také chybějící d10, zrušení testu, obnovení stránky a načtení staršího uložení. Výpočty Fate jsou stejné. Podrobnosti v `docs/HMK_EQUIPOISE_FATE_PATCH_v94.361.md`.

## Alchymie · Soulbuffer a zbývající Aural Shock · v94.362

- Uzavřeno částečné a úplné pohlcení v těle podle HMK 1.2 str. 190 a 274. Zdravotní historie ukazuje spotřebu AS, pohlcené i zbývající úrovně Aural Shock a změnu Weakness. Umí je zobrazit i ze staršího dokladu.
- V izolované kampani Soulbuffer po Physic zůstal na AS 1. Z pěti úrovní pohltil jednu. Dva denní Will CS provedly Aural Shock 4 → 2 → 0 a příslušnou Weakness 20 → 10 → 0. Nezávislá Weariness 100 zůstala. Při opačném pořadí vyvolávajícího elixíru a Soulbuffer bylo pohlceno všech pět již existujících úrovní, AS 10 → 5 a nebyl vypsán další termín Will.
- Ověřen generátor d100, potvrzení ruční hodnoty, prázdné lahvičky, historické doklady a načtení uložení z v94.361. Podrobnosti v `docs/HMK_SOULBUFFER_PATCH_v94.362.md`.
- Další otevřený krok ve formulářích alchymie je revize potvrzení při použití aktivního účinku. V původním formuláři zůstal checkbox „GM potvrzuje skutečný úkon a uvedené hodnoty“ u postupů jako Might a Shout. Změnu je potřeba ověřit na těchto navazujících akcích.

## Alchymie · potvrzení aktivních účinků a Healing · v94.363

- Dokončena revize potvrzení ve společném formuláři aktivních účinků. Ve v94.362 už prohlížeč checkboxy skrýval. V upravených formulářích je nyní přímo nahrazuje tlačítko a potvrzení se dál propisuje do původního dokladu.
- V izolované kampani prošla aktivace Might +4 STR, zobrazení trvání v Chronicle Spread, blokace krátkého trvání a ukončení po potvrzených deseti kolech s AS 10 → 9. Shout vyžaduje údaje jen u vybraného cíle. Chybějící vzdálenost, Shock d100 i povinný Traumashield d10 vedou na červené pole. Ověřeno odmítnutí 31 ft, úspěšný zápis obou účinků a Healing sluchu po 10 minutách.
- Nové doklady přetrvaly po obnově a doklady v94.362 se načetly beze změny. Podrobnosti v `docs/HMK_ALCHEMY_ACTIONS_PATCH_v94.363.md`.

## Alchymie · měsíční Decay a navádění z Kalendáře · v94.364

- Při rychlém posunu přes Decay ukáže Kalendář dávku a termín před potvrzením posunu. V termínu otevře stejný d10 jako **Otevřít Decay** a zaměří jej. Ručně znovu zadaný výsledek má ruční původ, i když se číslo shoduje s předchozím vygenerovaným hodem.
- Živý průchod po 30 dnech ověřil čtyři kontroly v téže minutě. Vypitý Might použil skutečnou AS 9 a při F klesl na 7. Uložené dávky při S klesly z AS 10 na 9. Shout poté použil novou AS při vypití. Opětovný posun času prošel po uzavření kontrol. Ověřena další splatnost, obnova a načtení staršího uložení v94.363. Podrobnosti v `docs/HMK_ALCHEMY_DECAY_PATCH_v94.364.md`.

## Alchymie · Quiescence při měsíčním Decay · v94.365

- Uložená dávka má běžný pokles podle příkladu HMK 1.2 str. 269. Obrácený pokles na str. 273 platí pro aktivní účinek po vypití. Formulář uvádí správný režim a termíny nadále běží od dokončení. Historické doklady se při načtení nemění.
- Živě ověřena příprava dvou lahviček, vypití, čtyři měsíční kontroly se S i F a konec nehybnosti po AS 0. Uložená dávka 6 → 4 → 3 → 1 → 0, vypitá dávka 7 → 5 → 4 → 2 → 0. Samostatně ověřena změna režimu u téže lahvičky po vypití a pokračování ze staršího zápisu. Podrobnosti v `docs/HMK_QUIESCENCE_DECAY_PATCH_v94.365.md`.

## Alchymie · Healing a denní zotavení z Kalendáře · v94.366

- Opraven dvojitý generátor d100 a denního d10. Rychlý posun přes denní Healing ukáže termín před potvrzením. V termínu otevře stejný formulář jako tlačítko v Kalendáři a zaměří d10.
- Doloženo v izolované kampani s původní ranou S3. Po Imbibing CF následoval denní neúspěch s AS 8 → 7 bez dalšího d100 a dva úspěchy s AS 7 → 6 → 5. Rána se zhojila přes M1, odpadl další termín i Weakness z dávky. V samostatné větvi Physic při splatnosti vynuloval AS 8 → 0 a zrušil denní kontrolu. Rána i původní zápis zůstaly zachované.
- Ověřeno načtení v94.365, pokračování času a obnova po zápisu. Podrobnosti v `docs/HMK_HEALING_DAILY_PATCH_v94.366.md`.

## Alchymie · Mindsalve a denní zotavení z Kalendáře · v94.367

- Doplněno zvýraznění chybějícího Will d100 při vypití. Rychlý posun přes kontrolu ukáže termín před potvrzením. Při splatnosti přejde Kalendář na denní d10 konkrétní dávky.
- V izolované kampani prošel Imbibing CF a dva původní případy PSY. Ověřen denní neúspěch s AS 8 → 7, následný úspěch s AS 7 → 6, oba původní Will hody, konec stresu a Weakness i pokračování času. V samostatné větvi Physic vynuloval AS 8 a zrušil splatnou kontrolu při zachování zbývajících PSY 3.
- Prošlo načtení uložení z v94.366 a uchování historie po obnově. Podrobnosti v `docs/HMK_MINDSALVE_DAILY_PATCH_v94.367.md`.

## Alchymie · nástup a Course elixíru Poison · v94.368

- Při vypití míří zvýraznění na chybějící Symptom d10. Rychlý posun času otevře odpovídající krok Poison a zaměří nástup nebo Course d100.
- Živě ověřen Imbibing F s AS 6 → 7 a HR 3, nástup po 5 s a Course po 10 a 15 s s HR 3 → 5 → 6. V samostatné větvi Physic ukončil inkubaci při AS 7 → 0. Po obou koncích prošel další posun a obnova kampaně. Podrobnosti v `docs/HMK_POISON_COURSE_PATCH_v94.368.md`.

## Zbývající práce k uzavření dohodnutého auditu

Po v94.368 evidujeme **tři cílené kontroly a dva závěrečné audity**. Počet označuje uzavíratelné body harmonogramu. Každý obsahuje vlastní scénáře a případná oprava vyžaduje regresi.

| Bod | Co musí projít |
| --- | --- |
| 1 · Traumashield | Sepsat nezakryté původní Shock Rolly mimo střetnutí, u kterých se skutečně počítá SHK. Doplňující živé průchody ověří úspěch a neúspěch, AS, společný doklad výsledku a pokračování. Doložené větve z v94.346–348 a v94.363 se převezmou. |
| 2 · Alchymie | Uzavřít přehled všech 35 elixírů podle použití. Prověřit zbývající odlišné souběhy Aqua, Sustenance, Physic a Profusion na hranici denní uzávěrky. U Formfix a Might evidovat hranice použití v dohodnutém rozsahu. Pokrýt mezery mezi přípravou, spotřebovanou dávkou, účinkem a jeho koncem. |
| 3 · Tvorba postav | Regrese aktuální verze pro 14 kroků PC, čistě generované NPC a NPC dle rysů. Prověřit ukládání a návrat, validaci údajů a promítnutí výsledku do deníku a navazujících oborů. |
| 4 · Závěrečný audit aplikace | Rozbalit výsledný ZIP na rozehranou izolovanou kampaň a provést živý průchod cestou, zdravotním následkem, Kalendářem, zápisníkem, projektem a situačním hodem. Ověřit i oddělený čistý start, hráčský a GM režim, verzi a shodu uložených dokladů po obnově. |
| 5 · Závěrečný audit nasazení | Ověřit stejný sestavený balík na cílovém webu a skutečný vzdálený zápis a načtení izolované kampaně v testovacím repozitáři. Zkontrolovat finální GM režim a Atlas na cílovém mobilním zobrazení. Pro vzdálený zápis je potřeba přístup ke schválenému testovacímu repozitáři. |

„Hotovo“ označuje průchod všemi pěti body, doložené výsledky a odstranění potvrzených chyb v dohodnutém rozsahu. Cestovní a veterinární audit v94.321, situační hody v94.325 a dílenské předání v94.332 mají vlastní uzavřené výsledky. Jejich doložené matice se neopakují od začátku. Potvrzený mobilní výsledek po v94.356 a pergamenové legendy po v94.357 vstupují do závěrečné regrese.

## Bod 1 uzavřen · Traumashield mimo střetnutí · v94.369

- Živě ověřen první Acid Burn a pokračování s růstem stejného zranění. Úspěch ochrany snížil Shock o stupeň a AS z 5 na 4. Při neúspěchu zůstala AS 4. Neúspěšný kontakt bez nového Shock ochranu nespustil. Potvrzeny společné doklady a obnova kampaně.
- Ostatní zdroje a hranice rozsahu jsou doloženy v `docs/HMK_TRAUMASHIELD_AUDIT_PATCH_v94.369.md`. Převzaty doklady z v94.346–348 a v94.363. Případ pozastavení Traumashieldu v souběhu se Soulbufferem patří do kontroly kombinací elixírů.
- Zbývají body 2–5. Další je uzavření Alchymie.

## Bod 2 · Uzávěrka Alchymie · v94.370

- Nápověda u všech 35 kanonických elixírů odpovídá dostupnému použití. Opravena zastaralá hláška u dvanácti dávek. Matice uvádí aktuální pokrytí i hranice Formfix a Might.
- Živě ověřen konec obou účinků přes Physic na obou stranách denní uzávěrky, zbytek AS 1 po částečném Physic a Profusion CF s pozastavením obou účinků. Doklady i starší uzávěrky zůstaly stejné po obnově.
- Samostatný průchod souběhu Crucial Dissolution, Soulbuffer a Traumashield zůstává nedoložen. Před úplným uzavřením auditu je třeba jej zohlednit v integrovaném ověření, pokud stávající postup umožní takovou kombinaci.
- Pokrytí a výsledky jsou v `docs/HMK_ALCHEMY_CLOSURE_PATCH_v94.370.md`. Další bod je tvorba postav.

## Bod 3 uzavřen · Tvorba postav · v94.371

- Živá regrese všech 14 kroků PC u Human a Ænarin včetně ukládání a návratu. Po revizi se odemkl deník a Obory a projekty.
- Náhodné NPC i NPC podle rysů skončily jako hotové postavy. U druhého byla ověřena profese Cook a zachování zadaného textu a rysu v dokladu. Oba deníky prošly obnovením stránky.
- Podrobnosti v `docs/HMK_CHARACTER_CREATION_AUDIT_PATCH_v94.371.md`. Zbývá integrovaná regrese aplikace a kontrola nasazení.

## Bod 4 uzavřen · Integrovaná regrese aplikace · v94.372

- V rozehrané kampani dokončen jeden pěší interval a kontrola Kalendáře, čichový hod, obor a inventář, zranění ohněm, poznámka, hráčský a GM režim a obnova. Samostatně prošly Cookery → Charm a založení první postavy v čistém prohlížeči.
- Doplňující kombinace Crucial Dissolution, Soulbuffer a Traumashield má živý výsledek. Zapsán Shock za stávající posloupnosti a pohlcení Aural Shock po zápisu. Tím je doložen otevřený případ z bodů 1 a 2.
- Podrobnosti v `docs/HMK_INTEGRATED_AUDIT_PATCH_v94.372.md`. Zbývá bod 5 na cílovém nasazení.


## Doplňující živý audit cestování · čtyři postavy a dvě zvířata · v94.374

- Základ v94.372, GM zůstává v dosavadní konfiguraci. V nasazené testovací kampani byly připraveny čtyři vybavené postavy, vůl s vozem a kůň se sedlem. Živě prošly dva po sobě jdoucí pěší intervaly až k následku nehody a zahájení léčby. V provozu v94.372 se potvrdila chybná identifikace katalogové výstroje pro opravu a blokace Injury Morale CF při zápisu Psyche.
- Opravy ověřeny v lokálním prohlížeči od skutečných hodů přes výsledek až po obnovu. Textilecraft ověřen při CS i CF, Injury Morale od CF přes volbu a nástup rysu Nervous až po plánování d6, denní Will d100, zotavení a obnovu. Foraging samostatně prošel od Survival CF přes Climbing CF k potvrzení minuty 20 a uzavření okna.
- Nový průchod zůstává otevřený. Automatické schvalování kvůli limitu zastavilo opakovanou kontrolu Cloud a zálohy. Zbývá opakování opravených cest na nasazeném webu a zbývající matice čtyř postav a dvou zvířat podle `docs/HMK_TRAVEL_CF_AUDIT_PATCH_v94.374.md`. Tento zápis neuzavírá bod 5 ani nový cestovní audit.


## Pokračování živého auditu · cestovní Morale, ošetření a doprava · v94.375

- Na nasazené v94.374 prošel povinný Injury Mishap CF a opravený Injury Morale CF včetně červené validace ABE a výběru Psyche Traitu. Při časovaném Treatment prošel výběr způsobilého léčitele a validace d100. Po souběžném nástupu Nervous plán d6 zablokoval návrat k dokončení ošetření. Kalendář ignoroval existující minutu plánu s chybějícím identifikátorem kampaně.
- Opraven zápis i načtení dříve uloženého plánu s doložitelnou vazbou na tentýž Injury Morale. Ošetření navede na dřívější Psyche a po něm pokračuje k původnímu termínu. Lokálně prošel řetězec 09:00 → 09:10 → 09:15 s dokončením ošetření a obnovou pro nový i již uložený plán.
- Lokálně prošly dva samostatné půlhodinové intervaly se čtyřmi postavami a dvěma zvířaty. Vůl táhl káru, kůň byl v jednom průchodu veden pěšky a ve druhém nesl jezdce. Ověřen výběr postav a počasí, zvýraznění chybějící role u koně, doplnění reálné výstroje, následnosti Survival CF a jediný posun času se zachováním po obnově.
- Lokálně prošel samostatný Tracking CF bez Spoor a následný pochod s jedním bezplatným Bearing, bez Direction d10 navíc. Doklady obou intervalů zachované po obnově.
- Záznam a zbývající scénáře v `docs/HMK_TRAVEL_TREATMENT_PATCH_v94.375.md`. Převzato dosavadní pokrytí v94.374. Nasazený prohlížeč na konci hlásil chybu cloudového přenosu, takže poslední vzdálený zápis není potvrzený. Dokončení na nasazení a zbývající cestovní větve zůstávají otevřené.


## Živá regrese cestování a oprava Foragingu · v94.376

- Základ je nasazená v94.375. V izolované kampani na cílovém webu prošel rozpracovaný Injury Morale CF → Nervous → Recovery d6 v 09:10 → dokončení původního ošetření v 09:15. Po obnovení byla zachována jediná ošetřená rána s HR 6 a termínem Healing Den 6 v 09:00. Web potvrdil cloudové uložení.
- **Foraging.** V prohlížeči na v94.375 zopakován chybný první požadavek na d10 před výběrem dominantního biotopu. Původní postup teď v samostatném i pochodovém Foragingu nejdřív ověřuje řádek tabulky podle biotopu a sezóny (HMK 147). Po opravě prošlo červené navedení, čtyři samostatné a dva pochodové hody, skutečné jídlo a voda, výdej dvěma členům a obnova kampaně. Survival CF → Complication → Climbing CF zachoval minutu 20 a šedesátiminutové omezení dalšího kroku.
- **Navigace, setkání a intervaly.** Prošlo osm druhů činnosti a souběh Pochod, Ostraha a Spánek v jediném 45minutovém okně čtyř postav. Lost a Misdirection prošly včetně směrového d10, navazujícího návratu pomocí Bearing nebo Awareness a obnovy. Tracking CF ponechal v dalším pochodu jeden volný Bearing bez dalšího Direction d10. Klidné setkání a Surprise prošly odděleným potvrzením GM, včetně vzdálenosti, nepovinného Hearing, příslušných d100, automatického překvapení nepozorné družiny a obnovy bez dalšího posunu času.
- **Doprava a nehody.** Čtyři lidé, vůl v postroji a kůň prošli kombinacemi káry s vedeným i osedlaným koněm. Při převozu dvou nepohyblivých osob nevznikl těmto osobám požadavek na END ani pohybová únava. Equipment Hazard prošel od výběru skutečné výstroje po Textilecraft CS a CF. Po lidské nehodě prošly Agility CS bez rány a Agility CF se Shock a dostupným Traumashield. Po zranění koně následoval STN, Shock Reroll, Stáj a časované veterinární ošetření. Jednotlivé doklady zůstaly po obnově.
- **Expozice.** Od cestovního Endurance CF po potvrzení 24 omrzlých lokací a v samostatném běhu po potvrzení spálení obličeje. Kalendář po každém intervalu otevřel příslušný zdravotní postup. Živě ověřen první splatný Exposure Healing po Warming za 120 minut i po Compress s chladnou koupelí za 5 minut. Běh Warming měl mírný kožní výsledek, samostatný vícenásobný Frostbite běh skončil po zápisu kožních následků a zahájení Warming.
- Audit navazuje na dříve doložené klinické větve v94.313–321. Přehled ověřených průchodů, hranice opakování a obsah ZIPu jsou v `docs/HMK_TRAVEL_AUDIT_PATCH_v94.376.md`. Cloudový průchod se vztahuje k nasazené v94.375. Opravený Foraging byl živě ověřen v izolovaném sestavení v94.376.

## Ponoření do ledové vody a návrat k cestování · v94.377

- Na nasazené v94.376 ověřeno načtení izolované QA kampaně se čtyřmi postavami a dvěma zvířaty, stav Cloud ✓ a uložený kalendář v 09:15. Nové klinické scénáře proběhly v oddělených kopiích aplikace.
- Cestovní Weather Hazard se skutečně zvolenou ledovou vodou navázal na samostatné skupinové potvrzení 3d6 a potvrzení Endurance d100. Původní cestovní Endurance se neopakoval. CF jednorázového ponoření založil UNC. Splatný Shock Reroll po deseti minutách vyžádal po CF počáteční Coma HR a skutečný d10. Za čtyři hodiny se vyhodnotil Extended Shock. Jeho úspěšné ukončení zachovalo současnou Coma i UNC (HMK 169, 179, 185).
- Tři nezávislé větve Coma Course ověřily zotavení, smrt a pokračování s novým potvrzeným d10 a přesnou splatností. Doklady a výsledné stavy zůstaly po obnově. Při pokusu přeskočit další den Kalendář zastavil posun u dřívější splatné povinnosti Thirst. U tohoto běhu je doložen nový termín Coma. Druhý denní Course z této větve nebyl vykonán.
- Při souběhu aktivní Cold Exposure po původním cestovním Endurance CF prošel zápis kožních následků a zahájení Warming. Samostatný akutní stav UNC a jeho termín po deseti minutách zůstaly zachovány.
- **Opraveno navádění v plánovači.** Ve v94.376 byla zotavená, stále ležící postava v rozbalovacím seznamu označena obecně jako nezpůsobilá. Volba teď ukáže konkrétní důvod. Pokud na řádku není žádná způsobilá postava, plánovač uvádí důvody přímo pod výběrem. Pokud jedinou překážkou postavy je poloha na zemi, uvede cestu k potvrzení skutečného vstání ve Zdraví & Expozici. Po potvrzení polohy prošlo načtení kampaně, výběr postavy a jeden nový patnáctiminutový interval. Podrobnosti v `docs/HMK_TRAVEL_COMA_PATCH_v94.377.md`.

## Uzavření doplňující regrese cestování · v94.378

- Na nasazené v94.377 byl u QA Cesty · Průvodce zopakován chybný cíl čekajícího termínu Nervous. „Zobrazit stav (čeká)“ otevřelo Combat & Conditions. Kalendář nyní rozpozná původ cestovního Injury Morale a označí termíny nástupu Psyche, plánu d6 a následného Will d100 pro kapitolu Zdraví & Expozice. Odkaz před splatností zobrazí stav a termín bez možnosti předčasného hodu. Splatná kontrola otevře a zaměří původní zdravotní formulář.
- V izolované kopii prošel Injury Morale CF → Nervous → potvrzení nástupu → d6 → budoucí odkaz bez zápisu → splatný Will d100 v původní minutě → uložený doklad a obnova. Regrese zahrnula i načtení staršího d6 plánu.
- Dokončena otevřená větev z v94.377. Půlnoční kontrola Thirst proběhla v Zásobách a výživě v Den 16 · 00:00. Samotný hod nepohnul časem ani nezměnil stav Coma. Druhý Coma Course proběhl ve Zdraví & Expozici v Den 16 · 01:10 a postava se zotavila. Doklady obou kontrol zůstaly po obnově.
- Na nasazené v94.377 prošel návrat průvodce po uložení skutečného vstání, výběr v plánovači a potvrzení 15 minut odpočinku. Příprava řádku zachovala 09:15, konečné uložení posunulo Kalendář jednou na 09:30. Cloud potvrzen a stejný interval viditelný po obnově.
- Obě kontroly otevřené po v94.377 jsou doloženy. Opravená navigace v94.378 je ověřena na izolované kopii. Podrobnosti jsou v `docs/HMK_TRAVEL_PSYCHE_PATCH_v94.378.md`.

## Zdravotní odkazy z cestování, oborů a projektů · v94.379

- Na nasazené v94.378 prošel čekající i splatný odkaz Nervous u QA Cesty · Průvodce. Před splatností otevřel Zdraví & Expozici s termínem, v Den 2 · 09:10 zaměřil Will d100. Po uložení d100 = 5 a načtení z cloudu už Kalendář kontrolu nevedl jako splatnou. Zdravotní historie postavy neukázala samostatný řádek tohoto hodu.
- Ve v94.379 otevřou starší cestovní Weather a Survival CF i doložený nebo historický pád přímo Zdraví & Expozici. Původní formuláře přesunuty z Combat & Conditions. Záložka deníku už neukazuje opakovaný přehled zdravotního stavu, ran a nebezpečí. Starší ruční poznámky k ranám se spravují ve Zdraví & Expozici.
- Nabídka Psyche Traitu po nedostatku spánku otevírá původní volbu ve Zdraví & Expozici. Nový doklad spánkové deprivace používá aktuální minutu kampaně. U starých dokladů se nedoložená minuta nedopočítává.
- Živá regrese zahrnula pád s časem i bez něj, uložení krátkého pádu, cestovní nehodu s Agility CF, Psyche po nedostatku spánku, Nervous po Injury Morale a elixír Healing od použití k denním hodům a obnově. Zdravotní cesta Healing z Alchymie už vedla správně. Odkaz na Combat v alchymistickém přehledu slouží magickému cílení.
- Budoucí sjednocení formulářů bojových zranění z hlavní obrazovky Combat zůstává součástí přepracování Combatu. Podrobnosti viz `docs/HMK_HEALTH_ROUTING_PATCH_v94.379.md`.

## Čekající termíny a odkazy u podvýživy · v94.380

- Na v94.379 odkaz „Zobrazit stav (čeká)“ u žízně otevřel Combat & Conditions. Ve v94.380 čekající i splatná žízeň a hladovění otevírají konkrétní osobní kontrolu v Kalendáři → Zásoby a výživa. Před termínem je hod i zápis neaktivní, v termínu odkaz zaměří původní d100.
- Obecné zobrazení čekající události už neotevírá Combat & Conditions. Zdravotní a inventářové odkazy vedou do příslušných kapitol. U ostatních čekajících zůstane informace o termínu v Kalendáři. Starý cíl `status` otevře Zdraví & Expozici.
- Nápověda u omráčení z podvýživy odkazuje na Zdraví & Expozici. Živě ověřeny oba čekající panely, splatný hod žízně HR4 → HR3, uchování záznamu po obnově a pokračování k druhému Coma Course. Oprava ověřena v izolované kopii. Podrobnosti viz `docs/HMK_CALENDAR_HEALTH_LINKS_PATCH_v94.380.md`.

## Ruční posun času a cíle povinných kontrol · v94.381

- Na v94.380 byl v prohlížeči reprodukován chybný automatický přechod do Combat & Conditions, pokud ruční posun času zastavil Fishing CF. Stejná výchozí větev obsluhovala i fyzické následky dalších testů.
- Původní povinný Fishing CF nyní otevře konkrétní formulář ve Skill Tests → Návazné postupy. Pád otevře Zdraví & Expozici. Splatný hlad či žízeň má společnou navigaci z Kalendáře, plánovače cestování a blokace posunu času do Zásob a výživy. Každý postup používá stávající formulář a doložený zdroj.
- V izolované kampani prošla blokace posunu u pádu, Fishing CF a splatné žízně. Pokaždé se zpřístupnil správný formulář se zaměřeným vstupem a uložený čas i data zůstaly při navigaci totožné. Po potvrzení žízně prošel další Coma Course ve své původní minutě a oba výsledky přežily obnovu stránky.
- Revize zdrojového kódu a produkčního balíku v94.381 nenašla další automatické přepnutí do kapitoly Combat & Conditions. Ručně dostupná kapitola obsahuje ovládání a návazné kroky původního bojového postupu. Přepracování Combatu zůstává samostatný úkol.

## Odstranění starého bojového rozhraní · v94.382

- Z deníků postav byla odstraněna kapitola Combat & Conditions včetně jejího obsahu. Hlavní tlačítko Combat nyní otevírá prázdnou kapitolu s nadpisem Combat.
- Z alchymistického přehledu byl odstraněn skok do starého Combatu. Nové kalendářové plány nabízejí Zdraví & Expozici jako zdravotní cíl. Starší uložené odkazy pro bojové postupy zobrazí informaci o jejich nedostupnosti. Ošetření cestovních následků a práce se stávající zdravotní evidencí pokračují ve Zdraví & Expozici.
- Patch mění rozhraní a navigaci. Uložené postavy, rány, doklady, bojovou historii a kontrolní body Initiative ponechává v původním formátu. Stav rozehraného boje se automaticky neukončuje. Nová bojová obrazovka je samostatný budoucí úkol.
- V izolované kopii ověřeno prázdné Combat, absence záložky v deníku i po obnově, Zpět a Znovu, nabídka kalendářového plánu, zachování uloženého kontrolního bodu ukončeného boje a regrese pádů, Fishing CF, Healing/Physic a splatné žízně s navazujícím Coma Course.

## Cestovní Catatonic Reaction a navedení na Psyche · v94.383

- Výsledek CF0 cestovního Injury Morale otevře další Initiative d100 přímo ve Zdraví & Expozici. Povinný termín v Kalendáři vede na stejný formulář. Zápis potvrzuje skutečně uplynulý interval mezi reakcemi. Úspěch převádí stav na Routed a následující kontrola se řídí stávajícím pětiminutovým intervalem v Kalendáři. Neúspěch vyžaduje nový doložený interval a nový hod.
- HMK 1.2 na str. 159 a 162 váže Reaction na konec příštího tahu. Mimo střet používá rozhraní ověřený odstup nejméně pěti herních sekund jako délku jednoho kola. Doklad uchovává počet sekund i předchozí zdravotní událost. Minutové hodiny aplikace se samotným hodem neposouvají a Initiative se nezahajuje.
- Stav Catatonic blokuje samostatný pohyb a aktivní roli průvodce nebo obsluhy převozu. Při blokaci posunu času nevyřízenou volbou cestovního Psyche Traitu se otevře původní volba ve Zdraví & Expozici.
- Lokální test v prohlížeči zahrnul CF0, zamítnutí předčasného hodu, neúspěch, načtení uložených dat, nové potvrzení, Routed a Steady. Prošly též samostatné časované Routed a Withdrawing a obnovení stavu Catatonic vytvořeného v předchozí verzi.

## Zdravotní odkazy po odstranění starého bojového rozhraní · v94.384

- Kalendář a plánovač používají společné přesměrování do Zdraví & Expozice pro Aural Shock Recovery, volbu, nástup a zotavení Psyche a Possession Recovery z doložených zdrojů. Tytéž formuláře otevře i blokace posunu času. Již uložený obecný odkaz Combat v plánované události zůstává u události v Kalendáři.
- Rány mají společný panel Treatment, Healing, Infection Course, Grim Wound a Blood Loss Regeneration ve Zdraví & Expozici. Původ rány zůstává v evidenci. Doložený Extended Shock nebo Coma po boji používá stejný formulář a původní kalendářovou kotvu. Hody závislé přímo na starém tahu se zpřístupní jen při odpovídajícím zachovaném stavu a časové evidenci.
- Obnova starého bojového průvodce automaticky neotevírá prázdný Combat. Uložené pořadí tahů lze vědomě uzavřít ze Zdraví & Expozice původním ověřeným postupem. Zdravotní kroky ze zachovaného střetnutí používají původní pravidlovou posloupnost. Nedoložené tahy se nevytvářejí.
- Ověření v izolovaném Chromium zahrnulo Aural Shock s úspěchem i CF a volbou Psyche, včetně zachování uložených dat po obnově. Prošel taky uložený Catatonic, historický Extended Shock s doloženým časem, obnovení a ukončení starší Initiative a cestovní Coma. Possession Recovery bylo kontrolováno v kódu pomocí původního formuláře, který je nově ve Zdraví & Expozici.
- Seznam souborů z prověřeného sestavení a jejich závislosti je v `docs/HMK_COMBAT_FILE_AUDIT_v94.384.md`.

## Zpětná vazba Catatonic Reaction · v94.385

- Při zadání pouze Initiative d100 zastavila ve v94.384 nativní validace odeslání kvůli prázdnému počtu sekund. V samotném formuláři chybělo vysvětlení i zobrazení výsledku uloženého hodu.
- Formulář označí a zaměří první neplatné pole a u tlačítka vysvětlí, co je třeba doplnit. Zadané hodnoty zůstávají. Po platném zápisu Zdraví & Expozice zaměří výsledek odvozený z uloženého dokladu stejné postavy a kampaně. Je vidět d100, použité EML, výsledek a další krok i po přechodu do Routed či po obnovení.
- Ověřeno v izolovaném Chromium nad dříve uloženým Catatonic. Prázdné nebo krátké trvání a nepřípustný d100 neuloží žádná data. Prošel neúspěch a opakování, přechod do Routed, obnova i následné zotavení. Soukromá kampaň nebyla z aktuálního připojení GitHub dostupná.

## Způsobilost dopravních rolí před vyhodnocením · v94.386

- Výchozí sestavení v94.385 dovolovalo v některých dopravních rolích vybrat postavu bez dovednosti potřebné pro následný test. U pěšího vedení se ML ve výběru vůbec nezobrazovalo.
- Volby pro pěší vedení zvířat, káru, vůz, hlavního jezdce, doprovodná zvířata i obsluhu koně při převozu pacienta zobrazují požadované dovednosti a jejich ML. Chybějící dovednost má ML 0 a volba je neaktivní. U kombinované role hlavního Drovera se ukazují obě potřebná ML. Podmínky se přepočítají po změně způsobu dopravy nebo role. Nastavení se kontroluje před uzamčením epizody.
- Živá regrese v Chromium s izolovanými kopiemi kampaně a jedním otevřeným intervalem. Pěší vedení Hatatitly a kára vedly u Pepy k výzvě na Animalcraft ML 39. Michalovo Animalcraft ML 0 bylo viditelné a neaktivní. Volby pro vůz byly ověřeny ve fázi nastavení. Po odpojení káry vedla Pepova jízda k výzvě na Riding ML 12. U testovací postavy s Riding ML 0 nebylo možné přidělit roli jezdce a po stisku Vyhodnotit zůstal způsob dopravy editovatelný.
- Se druhým koněm bylo ověřeno, že Michal může být jeho jezdcem s Riding ML 12, zatímco jeho pěší vedení je neaktivní s Animalcraft ML 0. Po přidělení tohoto jezdce ukazuje hlavní Drover u káry obě ML. Při převozu pacienta bylo ověřeno přepnutí ML z Animalcraft na Riding a neaktivita pacienta v obou polohách.
- Regrese tohoto patche pokrývá nastavení dopravy a navedení na první dopravní test. Plný průjezd vozem s dvojspřežím a dokončení testovacích intervalů jsou mimo rozsah zde zaznamenaných průchodů.

## Viditelnost nezpůsobilých postav ve výběru dopravy · v94.387

- V prohlížeči reprodukováno na v94.386. Postava z kampaně bez Animalcraft zmizela z nabídky vozky, když nebyla členem aktuální cestovní skupiny.
- Výběr jezdce, hlavního Drovera, doprovodné role u dalšího zvířete a obsluhy koně s pacientem zahrnuje postavy z aktuální kampaně. Postavy mimo skupinu mají uveden tento důvod a zůstávají neaktivní. Volby s chybějící dovedností mají ML 0, jsou neaktivní a zobrazují se také pod příslušnou nabídkou.
- Ověřeno v Chromium v izolovaných kopiích s jedním intervalem. Kára (včetně mobilní šířky 390 px), vůz, pěší vedení, jezdec, doprovodný kůň a převoz pacienta. U káry ověřena postava s ML 0 ve skupině i mimo skupinu a výběr klávesnicí, který neaktivní položku přeskočí. U koně s pacientem ověřeno přepnutí z Animalcraft na Riding. Test pokrývá zobrazení a výběr rolí před vyhodnocením.

## Zdravotní kontroly v deníku a historie hodů · v94.388

- Na v94.387 reprodukován odkaz na čekající Psyche Recovery. Tlačítko a stav skončily mimo stránky deníku, protože vykreslený folio už neobsahuje pomocný kontejner z původní šablony. Oprava používá konkrétní formulář, kartu rány nebo existující kartu termínu. Pro případy bez nich vykreslí stav uvnitř stránky deníku. Čekající Psyche a Aural Recovery a další časované obnovy mají vlastní kartu před termínem i po něm.
- Historie zdravotních hodů doplněna o Morale Reaction, Psyche a Aural Recovery a výsledky z původních událostí zranění, Shock Reroll, Extended Shock, Coma a dalších zdravotních postupů. Smazání z historie a obnovení upravuje viditelnost. Uložený hod, zdravotní stav a vazby v Kalendáři zůstávají doložené.
- Před hodem je vidět Initiative ML a EML u časované Morale Reaction a Catatonic Reaction, Initiative ML a Fatigue u Injury Morale, Will ML a EML u Psyche a Aural Recovery. Shock Reroll zobrazuje Shock ML a EML. Extended Shock a Coma zobrazují základ hodu Healing Base × HR a EML přepočítaný při změně doložených podmínek.
- Živá regrese Chromium v izolovaných kampaních. Ověřen odkaz na čekající Psyche včetně mobilní šířky 390 px, ochrana dřívější splatné Aural Recovery, přechod na správný Will d100, uložení, skrytí a obnovení záznamu. Ověřeno Injury Morale, Withdrawing, Routed a Catatonic včetně validačních chyb, F/CS a opakování. Aural Recovery ověřeno včetně CF a navazující volby traitu. Extended Shock ověřen s přepočtem EML a výsledkem v historii.
- Další živé průchody zahrnuly cestovní zranění, Injury Mishap, Blood Loss a Blood Stoppage, Shock Reroll, souběžné Extended Shock a Coma ve dvou pořadích, Treatment, Healing Roll, dvě souběžné infekce, Grim Wound, omrzliny a amputaci, převoz pacientů a zranění i léčbu koně ve Stáji. Uvedené průchody dokládají konkrétní větve a jejich navedení. Nejde o nový úplný audit všech kombinací pravidlových výsledků ani o ověření cloudové synchronizace.

## Tabulková historie zdravotních hodů · v94.389

- Záznamy ve Zdraví & Expozici používají stejný styl tabulky jako Historie Skill Checků a stejné sloupce Datum a čas, Test, EML / TN, Výsledek a Akce. Tabulku používá také příloha se staršími záznamy a přehled záznamů, které GM může obnovit.
- EML nebo TN se zobrazuje z uloženého pravidlového dokladu, pokud je k dispozici. Podrobnosti výsledku a akce Smazat a Obnovit používají stávající evidenci.
- V Chromium ověřeny uložené Psyche Recovery a Extended Shock s doloženým EML, rozložení při šířce 390 i 1500 px, smazání z historie a obnovení bez změny uloženého zdravotního stavu.

## Termíny oborů v Kalendáři a zápis zdravotních hodů · v94.390

- K vyřízení zobrazuje splatné kroky a samostatný přehled termínů oborů a projektů v příštích sedmi dnech. Stejný termín je na měsíční a minutové ose a odkazuje na původní projekt nebo test. Pokud je přiděleno datum TR, termín projektu se zobrazuje v datu TR s příslušnou hodinou a minutou.
- Kalendář doplněn o přípravu alchymie, Identify, Decay, další časované dílenské projekty, časované kroky Timbercraftu a opravy Dalmôrvrin a doložené termíny výcviku, Fishing a Trapping. Přehled přebírá také již evidované termíny Herblore, Writing, Reading, opisu, Brewing, dílny, Engineering, Faeriecraft, Construction a Shipwright. Vychází z aktivních dokladů příslušné kampaně. U práce počítané podle skutečně odpracovaných úseků, jejíž konec zatím není doložený, se kalendářní datum nevymýšlí.
- Termíny se přepočítávají z existujících dokladů o zahájení, dalším kroku, dokončení nebo zrušení. Po zrušení činnosti její otevřený termín zmizí i po obnovení stránky. Dosavadní pravidla posunu času a zápisy o zrušení se používají dál.
- Živě ověřena příprava elixíru splatná 25. Núzyæl TR 720 při aktuálním 22. Núzyæl. V Chromium ověřena evidence v sedmidenním přehledu, přesná minuta, odkaz na správný záznam a odebrání po zrušení i obnovení stránky. Stejné odebrání ověřeno pro Cookery a Glassworking jako příklady nového zdroje termínů a již existujícího zdroje.
- Historie zdravotních hodů používá tvar d100 (25), včetně dříve uložených textových dokladů. Kompaktní Smazat a Obnovit se nezalamují. V prohlížeči ověřen vzhled na mobilní šířce, formát výsledku a smazání i obnovení záznamu Psyche Recovery.

## Modifikátory ošetření a Blood Stoppage · v94.391

- Zdraví & Expozice uvádí u pomůcek jejich vlastní modifikátor EML a u časovaného Treatment modifikátor z tabulky obtížnosti podle typu a závažnosti rány (HMK 180). Voda, obvazy, jehla s nití a chirurgické nástroje mají samostatně +0 EML a podle zákroku mohou být povinné.
- Blood Stoppage v nabídce zobrazuje Cauterisation (+30 EML), turniket (+20 EML, pouze Staunch na končetině) a modifikátor Staunch pro právě vybraného léčitele. Po F se +10 převezme z doloženého hodu v aktuální epizodě krvácení. Uplatní se jednou, při příštím Staunch téhož léčitele na stejné ráně (HMK 178). Mezitím ho nepřevezme jiný léčitel a nevyčerpá ho samotný Blood Loss. Po novém vzniku krvácení se starý bonus nepřenáší.
- Živě ověřeno v izolovaném Chromium v plné aplikaci. První léčitel hodil F při EML 72. Po obnově stránky měl v nabídce +10, jiný léčitel měl +0 a skutečně házel s EML 72. Původní léčitel s turniketem házel s EML 102, po spotřebování bonusu s EML 72. Ověřeno zastavení při CS, popisky pomůcek a Treatment Difficulty +0 u Surgery a +30 u Compress. Prošla i regrese Cauterisation u souběžných bleederů, Blood Shock a navazujícího Treatment.
- Otevřeno k samostatné opravě. HMK 178 přidává +10 za zmrazený obklad u Compress. Hodnota je v pravidlových datech, v časovaném Treatment zatím chybí volba a započtení.

## Přejmenování škrtidla · v94.392

- Ve formulářích Blood Stoppage a jejich kontrolních hláškách je český název Škrtidlo. Pravidlová hodnota je +20 EML při Staunch na končetině.
- V izolovaném Chromium ověřen popisek Škrtidlo (+20 EML), započtení při skutečném hodu a zaměření a označení pole při chybném použití na ránu na hrudníku.

## Stáj · nepohyblivé zvíře a místo uložení nákladu · v94.393

- Ze Stáje odstraněn formulář Přeprava nepohyblivého zvířete i akce pro založení nového dokladu. Stará naložení zůstávají čitelná a lze je vyložit běžnou akcí Vyložit z vozu. Opuštění zvířete v Pochodu používá dosavadní vyřazení z aktivní družiny.
- Náklad ve voze patří vybranému vozidlu a započítává se do jeho nosnosti. Ruční zápis nákladu neseného zvířetem má označení Náklad na hřbetě zvířete a vstupuje do jeho nosnosti postroje nebo brašen a do ENC. Přesun skutečného předmětu z inventáře postavy zůstává samostatnou akcí.
- V izolovaném Chromium ověřeno pořízení vozu a postroje, souběžná evidence 120 lb ve voze a 15 lb na zvířeti, obnovení a vyložení dříve evidovaného nepohyblivého zvířete a opuštění nezpůsobilého zvířete v Pochodu.

## Stáj · kapacita hřbetu a náhled obsazení vozu · v94.394

- Ruční naložení na hřbet vyžaduje název a hmotnost. Původ již není vstupním polem. Vedle formuláře je nosnost nasazených brašen či nákladního postroje, naložená hmotnost a zbývající kapacita. Bez kapacity jsou pole a tlačítka naložení na hřbet neaktivní, včetně přesunu z inventáře.
- V náhledu konkrétního vozidla lze přidávat a vykládat postavy z aktuální kampaně. Tělesná hmotnost a nesená výbava používají stejný výpočet jako Pochod. Náhled připočítává evidovaný náklad vozidla, ukazuje nosnost podle zvoleného spřežení a zbývající kapacitu nebo přetížení. Volby v náhledu jsou dočasné. Skutečné obsazení se nadále eviduje v Pochodu.
- V izolovaném Chromium ověřena neaktivní pole bez nákladní výstroje, naložení po nasazení postroje, volba druhého tahouna, přidání a vyložení postavy s výbavou, ochrana před dvojím započtením a oddělené součty pro vůz a káru.

## Stáj · uložený plán posádky pro nový Pochod · v94.395

- Kára i vůz mají vlastní uložený plán posádky. Ve Stáji lze postavu přidat, vyložit nebo plán zrušit. Poslední dokončený Pochod je sbalený historický přehled, který do plánu posádky nepřidává žádnou postavu.
- Nový Pochod pořídí kopii plánů při otevření. Po výběru vozidla použije členy aktuální skupiny a u naložených nepohyblivých osob předvyplní i převoz pacienta. Postavy mimo skupinu a zesnulé do posádky nepřevezme. Postava s rolí mimo vůz se nezapočte do jeho hmotnosti. Hmotnost se počítá z aktuálního těla a inventáře. V Pochodu lze posádku upravit před vyhodnocením. Pozdější úpravy ve Stáji se do již otevřené epizody nepřepisují.
- V izolovaném Chromium ověřeno přidání a vyložení ve Stáji, zachování po obnově stránky, rozdílný náklad káry a vozu, předvyplnění zdravé osoby a nepohyblivého pacienta, upozornění na postavu mimo skupinu, úprava posádky v Pochodu a zachování otevřeného návrhu při změně ve Stáji. Samostatně ověřena hmotnost, rozdělení rolí a zachování staršího výchozího obsazení. Prošla živá regrese pěšího Pochodu s nehodou, krvácením a pokračováním Treatment.

## Stáj · přehled zatížení a uspořádání logistiky · v94.396

- Na začátku pravé stránky Stáje je přehled celkové zátěže, hmotnosti předmětů a výstroje, nosnosti a volné kapacity. Celková zátěž kombinuje posádku s výbavou a náklad vybraného vozidla, náklad na hřbetě a nasazenou výstroj. Nosnost a zbývající kapacita jsou uvedeny zvlášť pro vozidlo a hřbet.
- Pod součtem následuje posádka s rozpisem tělo, výbava a celkem, položky vybraného vozidla s naložením a vyložením, náklad na hřbetě s přesuny z inventáře a nasazená výstroj. Jediný výběr vozidla přepíná součty, posádku i položky. Přehled posledního dokončeného Pochodu se ve Stáji nezobrazuje. Rozpracovaný Pochod má vlastní rozbalitelný stav.
- V izolovaném Chromium ověřeno pořadí sekcí, součet po přidání a vyložení postavy, oddělené hodnoty a položky káry a vozu, souhrn na šířce 390 px bez vodorovného přesahu a převzetí uložené posádky a pacienta do nového Pochodu.

## Stáj · zjednodušené formuláře a únava posádky káry · v94.397

- Buňky celkového přehledu mají stejné pozadí jako buňky nákladu na hřbetě. Samostatný oddíl Jezdce z Pochodu je odstraněn. Akce pro uzavření starého dokladu nasednutí je dostupná ve Správě vozidel pouze tehdy, když takový doklad existuje.
- Odebrána textová pole pro potvrzení příjmu nákladu do vozu, původ obecně zapisované péče a okolnosti prodeje nebo opuštění zvířete. Zápis používá přednastavený popis úkonu. Samostatné čerpání fyzických zásob má nadále svůj původní doklad.
- Sedící pasažér káry nemá END za pohyb ani pohybovou únavu, včetně Double Time. Předchozí zbytek poměrné únavy a účinky počasí se dál zpracují. Vozka, pěší, jezdci na zvířeti a cestující ve voze používají dosavadní pravidla. Staré uložené hody se při načtení nepřepisují.
- Součet Stáje je informativní. Hmotnost posádky a nákladu vozidla se kontroluje proti nosnosti soupravy. V povoleném rozsahu samotná hmotnost ve vozidle nemění ujetou vzdálenost. Zátěž nesená zvířetem vytváří při jeho ENC ≥ 20 režim Loaded, který při stejných ostatních podmínkách půlí vzdálenost. Pochod zohledňuje i vlastní režimy tempa, terén a dobu pohybu.
- V izolovaném Chromium ověřeny barvy, odstraněné vstupy, záznam nákladu, krmení a vyřazení zvířete a neaktivní END pasažéra proti aktivnímu END vozky. Výpočtově ověřeny role pasažéra, vozky a pěšího, Double Time, půlení vzdálenosti při Loaded a ověření uloženého dokladu o vynechání hodu.

## Oddělené buňky zatížení a potvrzení Shocku · v94.398

- Souhrnné údaje Stáje používají stejné samostatné buňky s mezerami, orámováním a pozadím jako náklad ve vozidle.
- Nadpis Zranění · společná zdravotní evidence GM je černý. Ruční Shock má jeden výběr cílového stavu a polohy a jedno potvrzovací tlačítko. Pole důvodu, checkboxy a doprovodné potvrzovací texty byly odstraněny. Varianta NONE · postava stojí se nabízí, pokud je vstání doložitelné. Stávající pravidla a zápis změny do zdravotní historie se zachovávají.
- V izolovaném Chromium ověřeny stejné mezery, okraje a pozadí buněk, mobilní rozložení, černý nadpis, přechod do INC a přes NONE vleže do NONE vestoje i zachování zdravotních záznamů po obnovení stránky.

## Prázdný plán posádky a čitelnost zdravotních výsledků · v94.399

- Odebrání poslední postavy zruší plán konkrétního vozidla a skryje tlačítko Zrušit plán posádky. Starší prázdné plány se rovněž považují za chybějící plán. Nový Pochod s tímto vozidlem používá běžné obsazení podle cestovní skupiny.
- Výsledek ve zdravotní historii zobrazuje až tři krátké údaje, například hod d100 (25), označení rány a ztrátu krve. Další zápis je dostupný pod Podrobnostmi. Označení ran, aspekty, stupně úspěchu a pravidlové zkratky používají stávající nápovědu deníku při najetí nebo zaměření klávesnicí.
- V izolovaném Chromium ověřeno odebrání poslední postavy, skrytí tlačítka a prázdný přenos plánu, krátký výsledek, rozbalení delšího zápisu, nápověda pro G4 Blunt a B/P, zobrazení na šířce 390 px a smazání i obnovení výsledku v historii.

## Chronicle Spread · rysy, úprava mincí a Fatigue · v94.400

- V Traits & Character se jednotlivé záznamy zobrazují vedle sebe, oddělené čárkami, a zalamují se podle šířky přehledu. Každý rys má stále vlastní pravidlovou nápovědu.
- Z editačního deníku jsou odstraněna textová pole pro zdůvodnění změn mincí a Fatigue. Příslušné účetní a zdravotní doklady používají pevný popis ruční úpravy. Rozsahy hodnot a kontrola účetní či zdravotní historie se zachovávají.
- Pravidlová kontrola podle HMK 1.2 str. 56. Papírový deník uvádí Bulk a Evasion. Aktuální řádky Chronicle Spread tyto dvě hodnoty nevykreslují. Bulk se počítá z doložených vrstev a ukazuje v Arsenal & Gear podle tělesných zón. Evasion = Effective Dodge Index × 5. Efektivní index se využívá při pravidlové akci Evade, kde snižuje EML střelce (str. 166).
- V izolovaném Chromium ověřeno oddělení rysů čárkou, zalomení na šířce 390 px, uložení změny mincí a únavy bez pole důvodu a zachování obou záznamů po obnovení stránky.

## Chronicle Spread · Bulk, Evasion a portrét · v94.401

- V Encumbrance je Bulk z ověřeného součtu tělesných zón nasazené zbroje. V Combat Skills je Evasion (Effective Dodge Index × 5), odvozená ze stejného Dodge EML jako prostorový postup Evade po ENC, Fatigue a zranění. Nedoložené hodnoty mají pomlčku. Z Conditions je odstraněna úvodní věta.
- V editaci Chronicle Spread tlačítko Bez portrétu otevře výběr obrázku. Po výběru se zobrazuje náhled a k dispozici jsou Změnit portrét a Odstranit. Obrázek se přiměřeně zmenší a zobrazí celý v rámečku. Ve chvíli, kdy je portrét zvolen, šablona zástupného obrázku se nevykresluje. Změny portrétu se uloží s běžnou editací. Odstranění obnoví původní zástupný obrázek.
- V izolovaném Chromium ověřeny hodnoty Bulk a Evasion včetně přepočtu po změně Fatigue, výběr širokého obrázku, jeho zmenšení a zobrazení na šířce 390 px, zrušení nepotvrzené editace, uložení i odstranění s následným načtením stránky.

## Chronicle Spread · cloudová synchronizace portrétu · v94.402

- Portrét se ukládá do stejných dat postavy jako ostatní údaje Chronicle Spread. Při výběru se automaticky zmenší podle velikosti souboru a u připojeného cloudu se ověří velikost celé kampaně. Pokud se obrázek nevejde ani po kompresi, aplikace zobrazí hlášku u výběru a zachová dosavadní portrét.
- Čekající zápis si pamatuje revizi dat a identifikátor resetu. Po obnovení stránky se změna při shodné cloudové revizi znovu odešle, i když historie kampaně obsahuje starší reset. Novější skutečný reset a konflikt dvou zařízení se dál vyhodnocují podle stavu v cloudu.
- Prohlížeč Chromium, izolovaná kampaň a simulované GitHub API. Ověřen výběr velké fotografie, výpadek při odesílání, zachování portrétu po obnovení stránky, opakovaný přenos a načtení téhož portrétu v druhém profilu prohlížeče. Regresní test současného zápisu dvou zařízení prošel. Nasazená soukromá kampaň v tomto scénáři nebyla testována.

## Chat · fotky ve zprávách · v94.403

- GM může vedle Odeslat vybrat až 5 fotek na zprávu. Náhledy jsou pod textem, zarovnané vlevo. Kliknutí otevře obrázek v nahraných rozměrech v pixelech. Na menší obrazovce je obrázek v posuvném okně. Fotky lze odeslat s textem i samostatně.
- GM může ve své zprávě přidat další fotky nebo jednotlivou fotku odebrat křížkem. Změny se zapíšou tlačítkem Uložit. Při odebrání poslední fotky ze zprávy bez textu lze potvrdit smazání celé zprávy. Zrušení editace obnoví původní stav. Obrázky se nepřenášejí do kroniky.
- Jediný trvalý zápis příloh je u zpráv v soukromém souboru `campaigns/hmk-ledger-chat.json`. Přílohy konceptu jsou pouze v paměti otevřené stránky. Původní rozměry se zachovávají při kompresi WebP. Celý chatový JSON nadále musí mít nejvýše 900 KB. Při překročení limitu se zápis odmítne a otevřený koncept zůstane k úpravě. Změny v souboru mají běžnou historii revizí GitHubu.
- Produkční sestavení bylo ověřeno v Chromium se simulovaným soukromým GitHub API. Ověřen výběr pěti fotek a odmítnutí šesti, selhání a opakování odeslání, původní rozměry, posuv náhledu na mobilní šířce, křížek a uložení i zrušení editace, zpráva bez textu, stávající zpráva bez fotek, obnovení stránky a načtení v druhém hráčském profilu. Zápisy mířily pouze do chatového JSONu, kampaň a místní úložiště byly bez příloh. Samostatně ověřena kontrola role, odmítnutí místního zápisu a pevný limit celého JSONu. Nasazený soukromý repozitář nebyl použit.

## Cloud · odstranění stropu 900 KB pro kampaň a Chat · v94.404

- Cloudový soubor kampaně i chatový JSON se zapisují bez dřívějšího limitu 900 KB v aplikaci. Nahrané portréty nadále procházejí kompresí. Import celé JSON zálohy kampaně už nemá samostatnou hranici 10 MB. Formáty i cesty obou cloudových souborů zůstávají kompatibilní se stávajícími daty.
- Pokud GitHub v metadatech vynechá Base64 obsah velkého souboru, aplikace načte surový blob podle stejného SHA, které používá při zápisu. Menší soubory nadále lze načíst z jedné odpovědi. Chybějící blob po nalezení metadat se hlásí jako chyba čtení. Kontroly soukromého repozitáře a konfliktů zůstávají v platnosti.
- Limit na jednu zprávu a komprese fotek zůstávají. Pro soubory nadále platí limity GitHubu a pro místní kopii kampaně kapacita úložiště prohlížeče.
- V Chromium se simulovaným GitHub API ověřen starší formát, první a další zápis kampaně se souborem přes 1 MB, odeslání dalších pěti fotek do existujícího chatu přes 1 MB, chyba při chybějícím blobu, obnovení stránky a načtení ve druhém profilu. Prošly také testy konfliktu dvou zařízení, obnovy po výpadku, importu staršího chatového JSONu, denní kroniky a místního úložiště. Soukromý nasazený repozitář nebyl použit.

## Chat · odstranění stropu 150 KB na jednotlivou fotku · v94.405

- Odstraněn limit 150 000 znaků zakódované fotky z přípravy přílohy i z validace uloženého chatu. Fotky se převádějí do WebP s kvalitou 0,88 v původních rozměrech. Zdrojový soubor může mít až 25 MiB a 24 Mpx. Stávající WebP přílohy lze dál načíst.
- V Chromium se simulovaným soukromým GitHub API prošel testovací PNG o velikosti přibližně 2,8 MB. Výsledná příloha překročila dřívější strop. Ověřen zápis do existujícího chatu přes 1 MB, plné zobrazení v rozměrech 1000 × 940, načtení po obnově i ve druhém profilu a zachování starších zpráv s přílohami. Prošly také testy staršího formátu chatu a denní kroniky. Nasazený soukromý repozitář nebyl použit.

## Chat · celá fotka a přiblížení na mobilu · v94.406

- Mobilní prohlížeč po otevření náhledu zobrazí celou fotku v rozměrech dostupného okna. Dva prsty plynule mění přiblížení kolem středu gesta. Jedním prstem lze posunout přiblíženou fotku. Opětovné otevření obnoví zobrazení celé fotky.
- Ověřeno v desktopovém a mobilním režimu Chromium se simulovaným soukromým GitHub API. V mobilním režimu prošly dotykové vstupy dvou prstů oběma směry, posun jedním prstem, opětovné otevření a přizpůsobení náhledu na šířku. Na desktopu zůstalo ověřené zobrazení v nativních rozměrech.

## Kalendář · doložený počátek převzaté rány · v94.407

- Při vytvoření nové větve postavy kalendář odvodí potvrzené stáří každé otevřené rány z doloženého počátku a času odpovídající zdrojové kampaně. Toto stáří použije k zápisu počátku na nové časové ose a ponechá vazbu na původní doklad. Existující zdravotní větve a jejich počátky se nepřepisují. Bez jednoznačné evidence nevznikne automatický počátek.
- Přehled kalendáře ukazuje počet a seznam nedoložených termínů. Blokace při zakládání pochodu nabízí přímý přechod k doložení správné rány, případně k seznamu nedoložených termínů.
- V Chromium ověřeno založení nové kampaně s převzetím rány staré 1 480 minut, přepočet a odblokování pochodu, ruční doložení z přímého odkazu při chybějícím počátku i stávající funkce odstranění kalendáře se stažením zálohy. Regresní test zahrnuje první přidání účastníka do existujícího kalendáře, přepnutí zpět, nejednoznačnou evidenci a zachování archivu. Nasazená aplikace a její data nebyly při testu patche použity.


## Cestování → Zdraví & Expozice · splatná kontrola převzaté rány · v94.408

- Pochod i kalendář používají skutečnou splatnost ran převzatých do jiné kampaně. Když termín leží před prvním dnem cílového kalendáře, plánovač zablokuje další interval a nabídne přímý odkaz na správnou ránu a původní termín v sekci Zdraví & Expozice.
- Ověření historického Injury Healing Roll, Infection Course a Grim Wound Shock přijímá potvrzenou časovou osu, která začala před dnem 1. Splatnost se stále musí přesně shodovat s doloženým termínem a zápis vyžaduje původní výsledek; zpětně se žádný hod negeneruje. Po zápisu se vyhodnotí další povinnosti a uvolní se pochod, pokud je lze odložit do budoucí splatnosti.
- V izolované kampani v Chromium na produkčním sestavení v94.408 ověřena převzatá rána s termínem den 0 v 19:20, blokace pochodu, kliknutí přímo na formulář správné rány, zápis doloženého d100 a dostupnost nového pochodu po obnovení stránky. Automatická regrese zahrnuje i předstartovní Infection Course a Grim Shock a odmítnutí nesprávného termínu nebo nedoloženého výsledku.
- Při klikacím auditu v izolovaných kampaních na v94.407–v94.408 prošly Foraging CF a Tracking CF, nehoda se zraněním a morálkou, krvácení, Shock a Extended Shock, Treatment, Healing CF i vyhojení, Coma s uzdravením i úmrtím, veterinární hojení a smrt zvířete. Ověřen návrat do Cestování, omezení délky intervalu kvůli zdravotnímu termínu jiné postavy, zrušení nedokončeného ošetření po smrti léčitele, zachování povinností dalšího pacienta po úmrtí a zachování výsledků po obnově stránky.
- Starší strojový test v93.542 nedohledal chirurgické krvácení ve své historické testovací sadě na obou sestaveních v94.407 i v94.408. Tímto scénářem nebyl ověřen živý průchod od chirurgického krvácení. Nasazená soukromá kampaň nebyla při tomto auditu použita.

## Živá regrese Cestování v novém kalendáři · v94.409

- V plánovači jsou u postav před výběrem vidět Survival ML (Pochod a Foraging), Tracking ML (stopování) a Awareness ML (ostraha). Stopař s Tracking ML 0 zůstane v seznamu a nelze ho zvolit. Při překážce se u řešitele zobrazí ML zvolené dovednosti a nezpůsobilá volba zůstane vidět s ML 0. Při testu celé skupiny se hodnoty zobrazují u jednotlivých členů.
- Tažné varianty Palfrey (cart horse a plough horse) se nenabízejí pro jízdu ani pro převoz pacienta na jezdeckém koni. Cart horse dál funguje ve spřežení a obě pracovní varianty lze vést. Katalog Stáje nabízí odpovídající výstroj a předem nasazené vybavení zůstává evidované.
- Equipment Hazard F po dokončení intervalu vede k opravě v Inventáři vlastníka. Po CF je u kusu vyřazení a editor nenabízí potvrzení opravy. Čas a Slow Mode po opravě řídí GM podle zavedeného postupu v93.845 a HMK 148.
- V lokálním Chromium vznikli pro jednotlivé průchody noví účastníci v generátoru a čerstvý kalendář s jedním otevřeným intervalem. Každý průchod využil svoji původní časovou osu až do uložení a kontroly po obnovení stránky. Pro reprodukovatelné průchody byla předem nastavena část odborností, výstroje, zásob a počasí. Dva koně, káru, potřebnou výstroj a 30 lb nákladu jsem pořídil a přidal přes uživatelské formuláře.
- V prohlížeči prošly pěší pochod, vedení koně s Animalcraft, jízda s Riding a kára s tažným koněm, posádkou i nákladem. U pasivní cestující v káře nevznikl END SR ani pohybová únava. Prošly také Lost, Misdirection, Tracking CF, Foraging s navazujícím Equipment CF a překážka Timbercraft CF v 15. minutě z 30. Ověřen průchod přes skutečný doklad Skill Testu a jediné potvrzení intervalu.
- U výstroje prošly CS, S, F, CF, ponechání a odložení předmětu. Ověřeno živé potvrzení opravy po F v inventáři a zachování jejího auditního záznamu. Po CF je předmět stále veden jako neopravitelný a editor nenabízí opravu. V režimu šířky 390 px prošel výběr opraváře, hod S, návrat, potvrzení a obnovení stránky.
- Nehoda v 15. minutě z 30 zastavila pohyb, zdravotní část se otevřela až po dokončení intervalu. Potvrzeny Agility CF, Shock, Injury Morale s Initiative ML a časovaný Treatment s Physician ML a termínem Healing.
- Dva splatné Injury Healing Rolls ránu zcela uzavřely. Po obnově stránky nezůstal žádný další termín této rány.
- Prázdná identifikace stopy dostala červené zvýraznění u vstupu a text, co vyplnit. Potvrzení intervalu zůstalo zablokované do doplnění údaje.
- Strojově prošlo 7 921 kombinací pravidlové matice a regrese anatomie, jízdy, tahu, oprav, nehod a přenosu časových termínů ran. Tato nová živá sada nepokrývá všechny kombinace počasí, setkání, zdravotních CF ani chirurgické krvácení. Nasazená soukromá kampaň při tomto průchodu nebyla použita.


## Cestování a Stáj · pořízení během pochodu a zbylé živé větve · v94.410

- Spřežení nabízí jen tažného Palfrey pro káru a vola. Kára přijme jedno zvíře, vůz dva jedince stejného druhu. Pro nesprávný druh, nesourodé nebo plné spřežení formulář ukazuje důvod přímo u neaktivní volby. Nabídka vozidel sleduje zvolený způsob dopravy. Převod již vlastněného vozu nabízí jen vhodná tažná zvířata vlastníka.
- Doprovodní psi a sokol mají při zobrazení vlastní skutečný druh a zdravotní profil. Stáj a Cestování zachovávají vymezení jezdeckých, tažných a nákladních zvířat. Všechny katalogové druhy byly v Chromium skutečně pořízeny z rozpracovaného pochodu. U všech 16 byl ověřen jediný profil se shodným ID, správné nabídky rolí a vlastnický doklad po obnovení stránky. U jednotlivých druhů se ověřovala způsobilost a zápisy, plné průchody dopravy mají samostatné scénáře.
- Ověřená nabídka jízdy zahrnuje velblouda, osla, mezka, jezdeckého Palfrey, Courser, Charger, Destrier a Warpony. Tažný Palfrey a vůl mají spřežení. Plužní Palfrey a slon mají stájovou evidenci bez jezdecké volby. Tři druhy psů a sokol mají evidenci doprovodu. Vhodnost postroje a sedla se ověřuje samostatně.
- V plánovači jsou průvodci bez potřebného Survival nebo Tracking vidět s ML 0 a hlavní roli jim nelze přidělit. Postava bez Survival může být běžným členem pochodu. Ověřeno rovněž zablokování Riding ML 0 a Animalcraft ML 0 a červené navedení na první nákup chybějící jezdecké výstroje ještě před hodem.
- Pořízení zvířete, postroje nebo vozidla před prvním hodem nově obnoví místní návrh na právě uložené kampani. Dříve se nákup uložil, ale návrh mohl při obnovení stránky odkazovat na stav před ním a zaniknout. Při pořízení po prvním hodu lze aktualizovat sestavu a vyhodnotit znovu pouze dotčenou skupinu, bez změny času a bez nouzového ukončení.
- Živě ověřen odpočet peněz za tažného koně, káru, čtyřkolový vůz, postroje a jezdeckou výstroj. Ověřeno také jediné zařazení vlastněné káry bez další platby. Do záznamů se propsal původní vlastník, fyzické vybavení a aktuální minuta. Po obnově stránky přetrvaly nákupy, výstroj a finanční zápisy.
- V izolované kampani prošla nehoda vyvolaná mrazem přes Frostbite, amputaci CF, krvácení, operaci CS a CF, nové krvácení po chirurgickém CF, infekci, vyhojení i smrt s úklidem budoucích kontrol. Ověřen také Heat Exposure F, jeho Advance CF a zotavení po ošetření. Kladné setkání bylo po uzavření intervalu předáno GM a doložená vzdálenost a Surprise se zapsaly bez změny času.
- Po obnovení stránky jsem dokončil původní interval s károu i čtyřkolovým vozem. Prošel také scénář, kdy nákup proběhl až po prvním hodu na Survival. Zůstalo zvolené vozidlo, spřežení i dopravní role.
- Prošly strojové regrese pravidlové matice (7 921 kombinací), přiřazení rolí a anatomie zvířat (116 kontrol), výstroje, nehod a přenosu termínů léčení. Pokrytí konkrétních živých scénářů nepředstavuje všechny permutace počasí a zdraví. Nasazená soukromá kampaň při tomto průchodu nebyla použita.


## Cestování → Zdraví & Expozice · návaznosti a přeprava pacientů · v94.411

- Kalendář směruje léčbu, krvácení, Injury Morale a Mishap, Shock a jeho opakování, Extended Shock, Coma, Catatonic Reaction, Psyche/Aural Recovery, nemoc, otravu a expozici do Zdraví & Expozice. U zvířat se použije zdravotní karta ve Stáji. Otevření zdrojového Skill Testu pro samotnou nehodu, plavání nebo jiný vznik následku a úkony kalendářové výživy si ponechávají svoji cestu.
- Z obsluhy kalendářových zdravotních povinností byly odstraněny větve pro původní bojové formuláře. Opraveny také staré instrukce u zranění při Skill Testu, Alchemy/Dissolution, nemoci, Stáje a cestovní nehody. Historické doklady i původ zranění se zachovávají. Pokud starý záznam postrádá ověřený skutečný podklad pro další hod, aplikace nesmí vytvořit nový čas ani náhradní výsledek.
- Zmrazený obklad přidává u metody Compress +10 k Treatment EML podle HMK 178. Ověřeno v prohlížeči přes Kalendář, výběr léčitele, zahájení a dokončení časovaného zákroku. Dvě srovnatelné rány s Physician ML 52 a stejným d100 (83) daly EML 82 → F bez obkladu a EML 92 → S se zmrazeným obkladem. Bonus se uložil ke konkrétnímu pokusu. U Clean & Dress se volba nezobrazuje.
- Převoz v dvouzvířecím voze v jedné větvi tlačítka Naložit končil tím, že se podruhé použil seznam zvířat deklarovaný pouze v předchozí větvi. Obě části používají stejný seznam zvířat. Živý průchod ověřil převoz dvou pacientů se zátěží 165 lb a 185 lb. Po Healing Roll se prvnímu pacientovi změnila rána G4 na S2 a v dalším Pochodu mohl jít pěšky. Jen druhý pacient se počítal do zdravotní zátěže vozu. Ověřen END pěší postavy, zachování předchozí zátěže v historii a nový zápis po obnovení stránky.
- Živá regrese dvou skupin v jednom okně ověřila, že připravená Jiná činnost zůstane se stejnou skupinou a stejnými minutami, když se pro druhou skupinu pořídí tažný kůň, postroj a kára. Po obnovení stránky prošly Animalcraft, Survival a zbývající hody. Uložily se obě epizody a čas se posunul jednou o 30 minut.
- V izolované kampani aktuální úpravy prošly odkazy z Kalendáře přes Frostbite, amputaci CF, krvácení, operaci CF, nové krvácení a infekci. Ověřena větev zahojení i větev smrti s úklidem dalších povinností.
- Ověřen výstup testu směrování 30 typů zdravotních povinností, včetně zastaralé trasy Combat, pravidlová matice cestování (7 921 kombinací) a případy amputace a zátěže vozu. Dva starší strojové testy vyhodnocující izolované úryvky zdrojového kódu měly neúplné testovací závislosti již v základu v94.410. Dotčené uživatelské formuláře byly znovu ověřeny v prohlížeči ve výše uvedeném rozsahu.
- Na nasazené v94.410 vznikla samostatná postava QA Cloud 94.410 · 15.12. Aplikace potvrdila „Cloud ✓ uloženo“ a po vyžádání aktualizace z cloudu zůstala postava dostupná. Nový prohlížeč s nezávislým cloudovým připojením a nasazená v94.411 nemají v tomto průchodu ověření.
- Živě ověřen i Cold Water Shock CF, samostatný Extended Shock a Coma, souběžná kontrola z jiného zranění, zdrojově správné hody a zotavení.
- Souběžné Extended Shock kontroly ve stejné minutě prošly v obou pořadích. Každý hod se uložil právě ke svému zdroji.
- Další kombinace a konkrétní staré záznamy bez ověřeného původu zůstávají mimo rozsah tohoto živého průchodu.

## Encyklopedie pravidel · v94.412

- Hlavní menu má samostatnou Encyklopedii s obsahem, odkazy mezi kapitolami a šesticí témat. Tvorba postavy má 14 kroků a tabulky k atributům a DP. Další kapitoly pokrývají dovednosti, Skill Checky, Cestování, Zranění a zdraví a Obory a projekty.
- Katalog zahrnuje 69 základních dovedností z registru aplikace, pět odvozených dovedností a tři atributy uvedené kvůli protihodům. U doložených protihodů je uvedena konkrétní situace, důvod a strana HMK 1.2. Tracking proti zakryté stopě je označen jako srovnání v rámci cestovního postupu.
- České výklady, ukázkové výpočty a vlastní HTML tabulky čerpají z HMK 1.2. Obsah používá pergamen a typografii aplikace. Texty a vyhledávání jsou samostatná prezentační vrstva s vlastními daty, nezávislá na postavách, hodech a kampani.
- Ověřeno v Chromium na ploše 1510 × 960 a 390 × 844 po aplikaci ZIPu na v94.411. Prošly cíle obsahu, vnitřní odkazy, návrat, hledání s diakritikou i bez ní, průnik hledání a skupin, zobrazení pro GM a hráče a shoda uložené kampaně před a po práci s příručkou.
- Bojové postupy zůstávají mimo rozsah tohoto vydání. Katalog přitom obsahuje názvy bojových dovedností, které patří do základního seznamu HMK, a obecný příklad z pravidla pro protihody.

## Encyklopedie a živá regrese tvorby postavy · v94.413

- Příručka má 22 cílů v obsahu. Při posouvání zůstává obsah nahoře. Na menší šířce se otevírá tlačítkem a po přechodu na kapitolu se sbalí. Tabulky používají písmo 12 px, těsnější mezery, pergamen a styly aplikace.
- Nové tabulky pokrývají věk, kalendář znamení, Sunsign DP, Mastery Boost, výchozí majetek a Fate ML, Secondary Modifier, rychlosti ve 29 typech terénu, hod na nebezpečí, sezónu a výsledky Foraging, Tracking, cestovní únavu, doby ošetření a zdravotních kontrol, krvácení, chlad, výcvik zvířat a výrobu včetně Brewing, Herblore, stavby lodí a alchymistické přípravy. České postupy vycházejí z HMK 1.2 a používají tabulky vytvořené v aplikaci. Jde o výklad se samostatnými daty.
- Živý test Encyklopedie ověřil všech 22 odkazů, fokus na cílovém nadpisu, připnutí obsahu, zavření pomocí Escape v užší verzi, katalog 77 řádků, vyhledávání a zachování uloženého stavu. Chromium, šířky 1510, 1024, 390 a 320 px.
- Podle HMK 1.2 a dosavadního zápisu v94.371 jsem znovu prošel všech 14 kroků ruční tvorby Human PC od kompletně prázdného deníku. Formuláře dostaly předem známé hody pro porovnání s pravidly. U všech sedmi původů proběhla i druhá sada skutečných prohlížečových průchodů tlačítky průvodce, s doplněním hodnot pomocí přípravy generátoru. Ověřeny návrat na předchozí krok, skok na rozpracovaný krok, odchod, obnovení stránky, výsledek v deníku i vstup do Oborů a projektů. U Folk, Age a Region prošlo i kliknutí na modrou kostku. Hod vyplnil pole a bez potvrzení se nezapsal. Pravidlová nápověda u pole se otevřela fokusem a zavřela Escape.
- Mizúni Nâdi: v94.412 mohla volba rodičovského Shamana vyžadovat Ritual z prázdné nabídky. Vlastní povolání Shaman bylo z téhož důvodu vyřazeno. Pravidla HMK 44, 47 a 423 uvádějí Shamana v Mizúně bez místního náboženství. Formulář, rozdělení DP, generátor i kontrola uložené postavy používají stejný profesní výpis podle kontextu. V prohlížeči prošly obě šamanské volby, 5 rodinných DP a navazující dokončení. Kontrola současně potvrdila, že údaje pro Shamana s doloženým panteonem zůstávají povinné.

| Krok | Živě ověřený průchod nebo podmínka |
| --- | --- |
| 1 · Folk | Nabídka původů, odmítnutí prázdné volby a ruční Folk d100. |
| 2 · Age | Určení věkové skupiny, která vstupuje do hodů na atributy a rozpočtů DP. |
| 3 · Sunsign | Datum a odpovídající znamení, včetně Angberélius–Nadái na rozhraní. |
| 4 · Sunsign Traits | Odmítnutí potvrzení bez druhého rysu na rozhraní znamení. |
| 5 · Birthplace | Výběr Hârnu, navazující územní hod a skrytí i deaktivace nepotřebného kmenového pole. |
| 6 · Parent Social Class | Hody na třídu a změna dostupných rodinných povolání. |
| 7 · Parent Occupation | Doplňkový d20 pro Slave, smazání staré hodnoty při přepnutí, povolání Shaman u Nâdi. |
| 8 · Background | Potvrzení prostředí a navazující rozpočet Background DP. |
| 9 · Estrangement | Zapsaný vztah k rodině jako vstup do rodinné části Wealth. |
| 10 · Characteristics | Dvanáct atributů, samostatný Voice a fyzický Morality 4d6 s uloženým výběrem kostek. |
| 11 · Occupation | Filtrovaná profese, doklad profesních DP a Shaman (Spirit) v Mizúně. |
| 12 · Skills | Osm fází. Kontrola blokace bez přidělení rodinných DP a výpočtu ML po uložení. |
| 13 · Standing | Wealth 9, hodnota věcí 900 d a mince 90 d. |
| 14 · The Mysteries | Povinný Divine Aspect při daném Grace, potvrzení Psyche, dokončení a deník po obnovení. |

Průchody proběhly v lokálně spuštěné aplikaci v izolovaných testovacích uloženích. Pokrytí zahrnuje všech 14 kroků a uvedené podmíněné větve. Kombinace všech domovin, profesí, podtypů a každé zvláštní Mysteries větve nejsou tímto průchodem vyčerpány.

## Živá matice kombinací tvorby postavy · v94.414

- V Chromium proběhlo 125 úplných průchodů od Folku po otevření deníku a Oborů a projektů. Každý má potvrzených všech 14 kroků a ověřené uložení po obnově stránky. Počet podle původu je Human 35, Ænarin 32, Kúzhai 29, Sinái 9, Sidhé 9, Malákta 5, Nâdi 6. Jednotlivé scénáře jsou v [auditním přehledu](HMK-audit-kombinaci-tvorby-v94.414.md).
- Pokrytí zahrnuje čtyři domoviny a sedm tříd Kúzhai, dvě domoviny a čtyři třídy Sinái i Sidhé, tři třídy Mizúni a obě povolání Malákta ve věku Young i Mature. Human a Ænarin mají kombinace více společností, panteonů, šlechtických větví a kastovního omezení. Ověřen je také výběr mimo běžnou domovinu, pokud jej průvodce nabízí.
- Změna domoviny po kroku 13 nyní společně odpojí neplatné povolání, Ritual, Script a jazykové specializace i odvozený Wealth. Historie ponechá původní hody i odpojené volby. Následuje znovu krok 11 a potřebné přidělení Skills od prvního stadia. Živý přechod z Hârnu a Peóni na Émhlè a Shamana prošel až do deníku po obnově stránky.
- Přidán tištěný profesní profil Patrician/Clanhead s d24 podle HMK 43. Prošel také Clanhead (Royal) ve všech domovinách Kúzhai. U Nâdi Noble průvodce a automatická příprava shodně přebírají obživu Herding pro Chieftain. Přechod mezi Spirit a skutečně získaným Talent u rodičovského Shamana byl ověřen po návratu z kroku 11.
- Kúzhai mají u doloženého Siém kněžského profilu variantu Runecraft a rodné 2 DP v Seréniel. Tribal Ænarin z Émhlè dědí lidský rodinný Ritual SM2 podle HMK 20 a 343. U starších dokončených postav se původní příděly načítají podle dosavadního režimu.
- Chybějící kmenový panteon už nevyvolá povinný výběr z prázdné nabídky rodného či rodičovského Ritualu. Neznámá víra zůstává uvedena k doložení a bez ML. Ověřena i trojice rodných Ritualů v Karéjii. Doctrine nabídky nově vylučují opakovaný výběr stejného Doctrine Subjectu.
- Strojová kontrola rozlišila 412 regionálních výstupů, 1 440 možných hodnot třídních hodů, 4 515 zkoušek rodičovských hodů a podhodů a 21 304 odlišných kontextů nabídek vlastního povolání. Úplná prohlížečová sada je uvedena zvlášť. Neúplné prameny a nevyzkoušené permutace zůstávají otevřené.

## Tvorba Kúzhai · v94.415

- V Chromium dokončeno 115 scénářů se všemi 14 kroky a osmi stadii Skills, včetně všech 28 dvojic domovina × třída. Ověřen deník a stav po obnovení. Samostatně prošel generátor podle rysů pro Kúzhai NPC a načtení dvou starších postav.
- Rodové 3 DP se promítají do jmenovaných jazyků. Voice NPC používá 3d6. Rodinná příprava Clothier zahrnuje přidělení do konkrétního písma. Chandler a Thespian mají správnou kostku Family Wealth. Morality má volbu vynechané kostky a ruční rozsah Kúzhai 1–20.
- Zapsáno 3 720 strojově ověřených kontextů nabídek povolání a 38 640 kontrol Wealth. Podrobné pokrytí, případné nedokončené scénáře a příkazy jsou ve zprávě [Audit Kúzhai](HMK-audit-Kuzhai-v94.415.md).

## Návraty k dřívějším krokům tvorby Kúzhai · v94.416

- V Chromium prošlo 25 návratů s dokončením a kontrolou uloženého deníku a sedm kontrol nové tvorby.
- Opraveny změny Aura a Fate, odvozená kostka Wealth u kněze, změna Morality navázaná na Doctrine, zrušení jazykového bonusu GM, nepotřebné rušení Mysteries po stejných volbách a návaznosti Background s City Language.
- Důkazy a zbývající hranice pokrytí obsahuje [Audit návratů Kúzhai](HMK-audit-Kuzhai-navraty-v94.416.md).

## Zbývající návraty a závislosti tvorby Kúzhai · v94.417

- V Chromium prošlo 42 navazujících scénářů, včetně všech 182 směrů navigace mezi navštívenými kroky, dvanácti změn mezi čtyřmi domovinami a přechodu Ázadmêre–Káldôr oběma směry. Ověřen mobilní výběr kroku při šířce 390 px, červené navedení na chybějící údaje a dokončení po jejich opravě.
- Stejný pravidlový výsledek zachovává platné navazující volby. Skutečná změna znovu vyžádá dotčené kroky. Opraveny změny STR a Appearance, deaktivace neplatného Aspect a Psyche Traits, rozsah d20/d100 u třídy a návrat dříve rozepsaného Wealth. Pomocný seznam se řídí stejnými pravidly přístupu jako hlavní navigace.
- Dokončené rozdělení Skills lze znovu otevřít a přerozdělit body. City Language automaticky ukáže rozpočet podle aktuálních DP. Odebrání Talentu ponechá ostatní příděly a navede na uvolněné body. Ověřeno uložení a deník po obnově stránky.
- Regrese zahrnula dřívějších 25 návratů, sedm úplně nových průchodů a jeden průchod generátorem podle rysů. Pravidlová matice přidala 5 482 vstupů k dříve testovaným kontextům. Cloud a další diasporové varianty zůstávají mimo tento živý průchod.
- [Audit návazností Kúzhai](HMK-audit-Kuzhai-navaznosti-v94.417.md) obsahuje rozsah po jednotlivých krocích, stránky HMK 1.2, chyby před opravou a odkazy na reprodukci.

## Okrajové větve Kúzhai mimo domovinu a cloud · v94.418

- Ověřena přímá volba 298 dostupných Realm ve všech 22 obecných regionech a návrat do Ázadmêre. V každém regionu prošel vybraný scénář až do deníku po obnově. Ověřeny opakované změny rodinných údajů, Skills, Wealth a fyzické regionové podhody. Při změně regionu se do výběru už nevrací starý skrytý d10 z předchozí podtabulky a historie původní hod chrání. Ruční volbu regionu už nepřepíše předchozí d1000.
- U Kúzhai narozených v Karéjii krok 5 správně informuje o 2 DP do Seréniel, podle HMK 47 a 419. Tlačítko načtení z cloudu nově po dokončení zápisu přejde rovnou do aktivního stavu.
- Na nasazené v94.417 prošel skutečný zápis a opětovné načtení rozpracované QA postavy v soukromém GitHubu. Přenos mezi dvěma oddělenými profily, dokončení a opětovné načtení prošly se simulovaným GitHub Contents. Skutečné dva nezávislé profily jsou stále živě neověřené.
- [Audit okrajových větví Kúzhai](HMK-audit-Kuzhai-okrajove-vetve-v94.418.md) obsahuje rozsah, reprodukce a hranice pokrytí.

## Encyklopedie · Tvorba postavy · v94.419

- Čtrnáct samostatných oddílů s tabulkami, podmínkami volby a hodu, návaznostmi a odkazy na tištěné strany HMK 1.2. Zlepšen kontrast datových řádků a zvýraznění aktuálního odkazu. U NPC opraven zavádějící údaj o 5 Fate Points.
- Prošlo 3 232 strojových porovnání a proklik všech 33 odkazů v obsahu při šířkách 1510, 390 a 320 px. Krok 14 prošel samostatně pro PC a NPC. Audit zachovává hranice starších průchodů a uvádí oblasti bez úplné nové kontroly katalogu.
- [Audit kapitoly Tvorba postavy](HMK-audit-Encyklopedie-Tvorba-v94.419.md). Následuje Dovednosti a Skill Checky.

## Encyklopedie · Dovednosti a Skill Checky · v94.420

- Doplněny skupiny, odvozené dovednosti, tabulky ML/EML, asistence, Persuasion, SV, sekundární odbornost a Fate. Každý z 69 základních řádků porovnán s tištěným katalogem.
- Prošlo 6 128 strojových kontrol. Chromium ověřilo všech 38 odkazů, uložení a reload skutečného Skill Testu a předepsaný Guile proti Intrigue.
- [Audit kapitoly Dovednosti a Skill Checky](HMK-audit-Encyklopedie-Dovednosti-v94.420.md). Následuje Cestování.

## Encyklopedie · Cestování · v94.421

- Přibyly návaznosti rolí, dopravy, orientace, počasí a setkání. Audit zahrnul všech 29 standardních terénních řádků, celou matici Foraging a vybrané hranice a následky. Prošlo 269 strojových kontrol.
- V Chromium prošlo 41 odkazů při třech šířkách. Herní postupy tato změna neupravuje. [Audit kapitoly Cestování](HMK-audit-Encyklopedie-Cestovani-v94.421.md). Následuje Zdraví & Expozice.

## Encyklopedie · Zdraví & Expozice · v94.422

- Doplněny léčebné postupy, 72 výsledků Treatment, infekce a trvalé následky. Opraveny čtyři falešné příznaky infekce u Blunt podle HMK 180.
- Prošlo 362 strojových porovnání, 43 odkazů Encyklopedie na třech šířkách a živý zápis neošetřené rány před i po opravě včetně reload.
- [Audit kapitoly Zdraví & Expozice](HMK-audit-Encyklopedie-Zdravi-v94.422.md). Následuje Výstroj.

## Encyklopedie · Výstroj · v94.423

- Přidána kapitola s parametry 40 zbraní, 20 střelných položek, 4 vrhacích režimů, 5 štítů a 92 kusů zbroje a oděvů. Audit proti PDF pokryl štíty, střelné a vrhací řádky, materiálová AV a vybraný vzorek článků zbroje.
- V Chromium prošlo 48 odkazů na třech šířkách, kontrola čtyř položek v Knihovně a vložení štítu do inventáře s reloadem. [Audit kapitoly Výstroj](HMK-audit-Encyklopedie-Vystroj-v94.423.md). Následují Obory a projekty.

## Encyklopedie · Obory a projekty · v94.424

- Doplněny náklady, doba, prostředky a hody k dílenským zakázkám, Lockcraft, Shipwright, Writing a přípravě elixírů.
- Opraven náhled, který odporoval skutečnému odečtení materiálu. Prošlo 188 strojových porovnání a živé založení sklářské zakázky, reload a zrušení s vratkou na kontrolní i opravené verzi.
- Všech 52 odkazů Encyklopedie prošlo v Chromium na třech šířkách včetně lokálního posuvu širokých tabulek na mobilu. [Audit kapitoly Obory a projekty](HMK-audit-Encyklopedie-Projekty-v94.424.md).

### Stav revize Encyklopedie v94.419–v94.424

Publikovány Tvorba postavy, Dovednosti a Skill Checky, Cestování, Zdraví & Expozice, Výstroj a Obory a projekty. Záznam u každé verze rozlišuje ověřené oblasti a zbývající rozsah nového auditu. Mezi otevřené celoplošné kontroly patří úplné kombinace tabulek původu a povolání, nový živý audit jednotlivých cestovních a zdravotních epizod, zbylé režimy, značky a komplety Výstroje, dokončení všech projektů do inventáře a cloud. Předělávka Combatu zůstává samostatná.

## Encyklopedie · kontrola pravidlových tabulek · v94.425

- Rozšířeny Cold/Heat Hazard, vzdálenost setkání, nemoci a expozice, omrzliny, spálení, Lockcraft, kvalita dílen a výstroj zvířat. Vypsány čtyři rozdílné hmotnosti přímo z tištěných tabulek.
- Opraveno d6 v úkrytu při plískanici a výjimka v náhledu minutového Pochodu. Prošlo 2 161 strojových porovnání, 57 odkazů na třech šířkách, před/po formuláře počasí a regrese projektu a inventáře.
- [Rozsah a důkazy](HMK-audit-Encyklopedie-Pravidlove-Tabulky-v94.425.md). Kompletní uložení intervalového scénáře s následky, živá zvířecí větev, zbylé Skill Checky, komplety Výstroje, výroba a katalogové řádky zůstávají otevřené.

## Encyklopedie · specializované testy, komplety, výrobky a cesta ke zdraví · v94.426

- Přibyly tabulky lezení a pádu, plavání, 12 kompletů a 78 řemeslných řádků. Prošlo jejich cílené pramenné ověření proti HMK 67, 73, 76, 80, 86, 91 a 113–118. V prohlížeči potvrzena kombinace skob, lana a Endurance SR.
- V Knihovně ověřeno převzetí všech 12 kompletů jako 113 kusů a oblečení Plate & Mail včetně ENC 40. V Oborech a projektech dokončeny a po obnově dohledány sklářská lahvička a dřevěný soudek.
- Živě ověřen celý 30minutový pochod od počasí po uložení Accidentu a nástup zdravotních následků pro Agility CS/S/F/CF. U F ověřen také Injury Morale a zahájení hojení bez ošetření. Po zranění přibylo tlačítko do zdravotní karty osoby s uloženou ránou.
- [Rozsah a důkazy](HMK-audit-Encyklopedie-Navaznosti-v94.426.md). Dále ověřit jiné druhy cestovního nebezpečí, zvířecí následky, Extended Shock a Coma, další specializované testy a zbývající výrobní řetězce podle uvedeného rozsahu.

## Encyklopedie · nebezpečí, Course a dokončení zakázek · v94.427

- Živě ověřena nehoda Warpony od pořízení a přidání do původní skupiny po anatomickou ránu, otevření stáje a reload. Equipment Hazard a Complication ověřeny pro CS, S, F a CF. Výjimka oprav řízených GM byla porovnána s platným standardem. U Complication zkontrolován zapsaný přenos zdržení a Slow.
- Prošel samostatný Extended Shock i souběh Extended Shock a Coma od nehody přes skutečné kalendářní termíny až po zotavení a obnovení stránky. U Brewing prošly čtyři druhy nápojů a nepoužitelná várka. U Fletching prošlo předání lehkých šípů se třemi typy hrotů a scénář CF s prodloužením práce.
- Encyklopedie rozšířena o porovnání následků, termínů a ukázky výroby. [Rozsah a důkazy](HMK-audit-Encyklopedie-Nasledky-v94.427.md). Otevřeny další anatomie, navazující interval po překážce, ostatní dílenské varianty a dlouhodobější Course.

## Encyklopedie · další zvířata, pokračování pochodu a opakované Course · v94.428

- **Nehody zvířat.** V Chromium ověřeno 16 záznamů Knihovny a šest anatomických tabulek B, C, D, E, I, J. U tří typů psů a jestřába či sokola se zdravotní profil vedl pod ID bestiáře. Stáj před opravou srovnávala jen katalogové plemeno. Opravena identifikace stejného zdravotního profilu v anatomii i části Zdraví. Ověřen dopad záporného Blunt AV, minutí malého zvířete a úplné pohlcení původního dopadu u slona. Doklady ran přežily reload.
- **Complication.** Pro F se 30 minut přeneseného zdržení vyčerpalo ve dvou samostatných intervalech 10 a 20 minut s nulovou vzdáleností. Pro CF se 30 minut odečetlo z jediného 40minutového intervalu a zbývajících 10 minut se urazilo. Pro S zůstatek Slow 30 → 15 → 0 při dvou 15minutových pochodech, další pochod už proběhl bez tohoto Slow.
- **Course.** Z cestovní nehody přes UNC a skutečných 10 minut do Shock Reroll, následně z Kalendáře přes Zdraví & Expozici. Extended Shock přepočítal HR po čtyřhodinových krocích až k zotavení nebo smrti. U Coma byly živě vyhodnoceny tři termíny po 1, 2 a 1 dni včetně samostatného předchozího ukončení Extended Shock. Při konečném výsledku se další d10 vůbec nenabídl. Po smrti zmizely budoucí léčebné termíny, stav zůstal uložený po obnově.
- [Rozsah, zjištění a výsledky](HMK-audit-Encyklopedie-Cestovni-Pokracovani-v94.428.md). Fletching, kuše a Combat jsou odloženy do samostatné etapy.

## Generátor dle rysů · volný popis · v94.429

- **Oddělený životopis a pravidlové kroky.** Volný popis rozpoznává konkrétní, přibližný, rozporný nebo výslovně neznámý věk, Folk, tituly, úřady, doložené jazykové a písemné preference, dřívější povolání a typy míst. Explicitní volby formuláře mají přednost. Generátor používá stávající pravidlové ověření všech 14 kroků. Výsledek je vidět v náhledu i po uložení v Chronicle Spread.
- **Opravené falešné shody.** „Praktická“ už nepřidává Slings, „čistou“ nepřidává Script a zmínka o lidských kulturách nevyruší explicitní Kúzhai. Přesný věk je uložený vedle skupiny HMK. Výslovný spor o původ či věk a profily pro ruční tvorbu nebo Bestiář jsou označené před uložením.
- **Živá regrese.** Případy karet Azadmere včetně Hazmadula, Khazara, Eldy, Fadrini, dítěte a draka, volby náhradní profese, ruční a náhodné tvorby, zrušení a obnovy. Tabulka očekávání a důkazů je v [HMK-audit-Generator-Dle-Rysu-v94.429.md](HMK-audit-Generator-Dle-Rysu-v94.429.md).

## Generátor dle rysů · průchod korpusem NPC karet · v94.430

- Zpracován každý ze 342 bloků volného popisu v kartách Azadmere. Rozšíření řeší další zápisy věku a roku narození, služební dobu, specializovaná povolání a úřady, náboženské role, jazykové obraty, rodinné vztahy, kulturní původ, organizace, motivace, zájmy a vzhled.
- Průvodce využívá popsaný Realm a profesi při doložené slučitelnosti. Povolené volby vzhledu v Appendix III jsou evidovány jako skutečné volby. Chronicle Spread má rozbalitelné **Podklady z generátoru** s původním popisem a přehledem použitých či životopisných informací.
- Živá regrese zahrnula například Koru, Dregalda, Jamyse, specialisty, dětskou kartu, ducha, historickou i situační postavu, dále dřívější průchody generátoru. [Záznam, rozsah a výsledky](HMK-audit-Generator-NPC-Korpus-v94.430.md).

## Encyklopedie · specializované Skill Checky a cestovní setkání · v94.431

- Doplněny Fishing (HMK 70–71), Jumping (77, 160–161), podmínky Tracking a příklady Foraging (147), ostražitost a výsledky Surprise (150). Od pravidla čtyřhodinové hlídky je výslovně odlišen minutový Encounter v Keeper’s Ledgeru.
- Porovnány tištěné tabulky, zdroje JS a skutečné výstupy. Opraven nepřesný výklad remízy Surprise v Encyklopedii a doplněn výsledek Aware/Confused před uložením. Cestovní výpočty a uložené doklady používají dosavadní pravidlové funkce.
- Živě prošel Fishing po odpracování 240 minut, vodorovný a svislý Jumping, 30minutový pochod až k potvrzenému setkání, shoda S/S i F/F a reload. Encyklopedie prošla na třech šířkách. Strojově ověřeno 2 052 porovnání, dalších 5 očekávaných odmítnutí a regrese dříve ověřených dat.
- Živě zůstává otevřený celý Tracking CF s navazujícím Bearing, následky Fishing CF a Jumping CF a další specializované Skill Checky. [Úplný záznam etapy a odkazy na testovací důkazy](HMK-audit-Encyklopedie-Skill-Checky-Cestovani-v94.431.md).

## Encyklopedie · pasti, čerstvost zásob a Weather Lore · v94.432

- Doplněny tabulky pro Trapping, kažení a konzervaci (HMK 85) a pro Weather Lore, WF, směry d12 a dobu regionálního větru (64). Ověřeny hodnoty na obrazu PDF, ve výpočtech a podle rozsahu i v Chromium.
- Trapping připustí jeden volitelný Secondary Modifier, Woodworking nebo Metalcraft. Při S/CS rozhoduje o +1 SV potvrzená volba v původním Survival testu. Před změnou šlo při hodu použít nesouvisející dovednosti a správný bonus pak opomenout. Spotřeba úlovku teď přímo ve formuláři respektuje množství jedlé potravy.
- Živě ověřen postup od 480 odpracovaných minut přes výnos a převzetí masa až po kažení, konzervaci, spotřebu, odložení a reload. V projektu Weather Lore prošly všechny čtyři výsledky a regionální vítr se zápisem v Kalendáři. Strojově 1 621 porovnání a 29 odmítnutí. Otevřený zůstává živý Tracking CF s navazujícím Bearing, Fishing CF a Jumping CF. [Pravidlový rozpis a testovací důkazy](HMK-audit-Encyklopedie-Survival-a-Pocasi-v94.432.md).

## Generátor dle rysů a zrušení klávesou Esc · v94.433

- Všech deset skupin rysů je ve formuláři seřazeno českou abecedou. Výklad a generování dostávají stejnou sadu voleb v původním katalogovém pořadí.
- Esc volá stávající akci Zrušit otevřeného editoru. Ověřeno v generátoru, ruční tvorbě, editaci deníku, inventáři, Fate, cestovní kronice, Chat a editoru značky Atlasu. V chatu se zruší upravovaný formulář a chat zůstane otevřený.
- [Audit, reprodukce a testovací důkazy](HMK-audit-Generator-Rysy-a-Escape-v94.433.md).

## Encyklopedie · Acrobatics, Jumping CF a Tracking CF · v94.434

- Doplněny tabulky šířky a pohybu Balance, Will při SV 3–4, následný Agility Test a krátké gymnastické manévry. Acrobatics SV nyní nabízí vlastní volbu Balance. Gymnastický pohybový manévr zůstává u obyčejného Acrobatics Testu a běžný SV vyhodnocuje hvězdy bez pohybových důsledků.
- Živě ověřeny obě šířkové větve Balance, Gymnastics S/CS, Balance CF s následným Agility S a Jumping CF s následným Stumble S i F. U cestování ověřen samostatný Tracking CF → jeden bezplatný Bearing v příštím pochodu → bez dalšího přenosu. V Encyklopedii upraven popis bezplatného režimu podle HMK 147.
- Otevřeno zůstává Stalking a výměna stopaře v družině, Fishing CF a záporný SV u svislého dosahu. [Pravidla, reprodukce a testovací důkazy](HMK-audit-Encyklopedie-Rovnovaha-a-Stopy-v94.434.md).

## Encyklopedie · Fishing CF a výměna stopaře při Stalking · v94.435

- **Fishing CF · PASS Chromium, HMK 71.** CF0 otevírá Dexterity a CF5 Agility. Ověřeno poškození a ztráta inventárního kusu při následném F, rána Edge a přechod do Zdraví & Expozice při následném CF a uzavření následku při S/CS. Původní hod, čas i výsledky přežily reload.
- **Stalking · PASS Chromium, HMK 147–148.** Tříčlenná družina dokončila dva navazující pochody. Výměna stopaře vyžádala jeho vlastní Tracking, nesprávný pokus převzít SV ponechal výběr otevřený a zvýrazněný. Opraveno ruční přidělení hvězd po Tracking CF. Bezplatný Bearing pokryl terénní požadavek bez Direction Hazard.
- **Encyklopedie · PASS Chromium.** Upřesněny oba postupy a zkontrolovány odkazy při šířkách 1510 a 390 px. Živý cloud a nasazení se v této etapě neověřovaly. Otevřený zůstává svislý skok při záporném SV a dokončení pádu z výšky po Stumble F až po zranění. [Audit, reprodukce a snímky](HMK-audit-Fishing-CF-a-Stalking-v94.435.md).

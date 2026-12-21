# Audit tvorby postavy Kúzhai · v94.415

Výchozí plný archiv `hmk-web-combat-engine-main.zip` z projektu obsahuje verzi v94.414 v indexu, v aplikaci i v prohlížečovém balíku. SHA-256 výchozího ZIPu je `ac381e57a4042a0b002f941177be9b48447876d1d265746e6b5f493980fbe725`. Rozsah vychází z předchozího auditu tvorby postavy a zahrnuje Kúzhai od volby původu po otevření deníku. Opravy vycházejí z HMK 1.2 a používají stávající průvodce a datový model.

## Závady a ověření oprav

| Změna | Projev ve v94.414 | Ověření ve v94.415 | HMK 1.2 |
| --- | --- | --- | --- |
| Rodové jazyky | 3 DP zůstaly v neurčeném Language. | Výběr právě tří bodů v prvním stadiu Skills, součet po jazycích, samostatný výpočet 5 rodných DP a 2 DP pro rodný Ritual. Rozdělení se ukládá až po potvrzení. | 45, 47, 77, 423 |
| Voice | NPC Kúzhai mělo pole pro 4d6. | NPC sčítá 3d6. PC hází 4d6 a vynechá nejnižší. Singing používá uloženou hodnotu. | 49, 84 |
| Rodinné písmo | Automatická příprava vynechala Script. U rodičovského Clothier se zastavila na čtyřech z pěti bodů. | Příprava přidělí pátý bod k vybranému konkrétnímu písmu. Přidělení bez vybraného písma zobrazí chybějící pole a zůstane nepotvrzené. | 42, 47 |
| Family Wealth | Chandler a Thespian zobrazovali prázdnou velikost kostky. Automatická příprava ji vyhodnotila jako d0. | Nová postava používá d3 u Chandler a d2 u Thespian. Opravený společný výběr vrací i d3 pro Lìa-Kaváir. | 42–44, 51 |
| Morality | Hod 4d6 vždy ponechal nejvyšší tři výsledky. Ruční nabídka dosahovala 30. | Hráč Kúzhai může přímou volbou zadat 1–20 nebo určit, kterou kostku ze čtyř vynechá. Příklad 1, 2, 3, 6 bez čtvrté dá 8 včetně +2 Kúzhai. | 39 |

Historický záznam dvou dokončených postav v94.414 se otevřel ve v94.415 a zachoval se po obnovení. Zkouška zahrnovala Chandler PC s d0, Thespian NPC s d0 a starý čtyřkostkový hod Voice. Nový výpočet se použije po vědomém potvrzení nových vstupů.

## Pokrytí

- PASS v Chromium u **115 úplných průchodů průvodcem**. Zahrnují všech 28 dvojic domovina × třída, 64 PC a 51 NPC, 46 různých rodičovských povolání a 74 různých vlastních povolání nebo jejich specializací. Skript zaznamenal 9 066 aktivací viditelných, dostupných tlačítek ve scénářích s výsledkem PASS, včetně ověření očekávané blokace. Řádky se stavem PASS potvrzují kroky 1–14, osm stadií Skills, deník a jeho uchování po obnově URL. Vybrané scénáře využily skutečné události ukazatele v Chromium. V ostatních scénářích se aktivovalo viditelné tlačítko DOM a běžný handler aplikace. Hodnoty hodů sloužily jako testovací vstupy.
- PASS strojově u 100 hodů na domovinu, 120 hodů na třídu, 700 rodičovských hodů, 4 600 hodů na Background, 100 uspořádaných dvojic Folk d10, 3 720 kombinací domoviny, třídy, rodičovské profese, Background a dostupného vlastního povolání a 38 640 kontrol Wealth. Poslední počet zahrnuje pět tříd Estrangement, PC/NPC a tři možné velikosti kostky Clergy. U domovin, tříd, rodičovských povolání a Folk DP byly očekávané hodnoty přepsány nezávisle z tištěných tabulek na HMK 31, 45 a 423. Katalog všech profesních DP nebyl přepisován podruhé.
- PASS skutečné tlačítko generátoru dle rysů s explicitním Kúzhai NPC a povoláním Clothier. Postava měla 14 potvrzených kroků, 3d6 Voice, rozdělené rodové jazyky a dostupný deník.

## Návaznost kroků

| Krok | Kontrola průvodce |
| --- | --- |
| 1 · Folk | Kúzhai a odpovídající větvení následujících formulářů. |
| 2 · Age | Mature u Kúzhai. Věk navazuje na Characteristics, Veteran DP a Wealth. |
| 3 · Sunsign | Datum a vypočtený zdroj bodů Sunsign. |
| 4 · Sunsign Traits | Potvrzení rysů, zřetelná blokace pokusu bez povinného rysu. |
| 5 · Birthplace | Čtyři domoviny, Kúzhan, regionální jazyky a Seréniel. |
| 6 · Parent Class | Sedm tříd s vazbou na filtr profesí. |
| 7 · Parent Occupation | Rozmezí d100, Urban chance a doložené varianty. |
| 8 · Background | City, Rural a Wilderness podle rodičovského povolání a hodu. |
| 9 · Estrangement | Všech pět úrovní vztahu k rodině před Wealth. |
| 10 · Characteristics | Dvanáct atributů, počty kostek Voice, Morality včetně ručního vynechání kostky. |
| 11 · Occupation | Vlastní povolání a specializace podle třídy, doložené předpoklady, konkrétní Script, Language nebo Ritual podle profilu. |
| 12 · Skills | Osm stadií, příděly Folku a rodiny, navazující Background, profese, dva Veteran příděly a skupiny Sunsign DP. |
| 13 · Standing | Family Wealth + Occupation Wealth, PC Advantage, převod na mince a rozpočet majetku. |
| 14 · Mysteries | Dokončení, Fate, Grace a Psyche, Ritual a profesní příprava ve vybraných scénářích. |

- PASS návrat z dokončené postavy do kroku 5, změna Ázadmêre → Êrdar a opětovné dokončení. Rozhodnutí o jazycích a původní Wealth zůstaly v historii, aktivní příděl a Wealth se po změně potvrdily znovu. Voice zůstal shodný.
- PASS samostatný GM Bonus 4 DP, City Language 1 → 3 DP, změna Divine Grace na d20 19 s Aspectem, počáteční Psyche Trait a nabídka alchymistických elixírů.
- PASS přímá volba každé ze čtyř domovin bez hodu, samostatný průchod Kúzhai narozeného v Káldôru s Hârnic a třídou Guilded a počáteční volba kouzla Fývria s uloženým výdajem ARP.

## Jednotlivé průchody

| ID | Stav | Typ | Domovina | Třída | Rodič | Vlastní povolání | Background |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | PASS | PC | Ázadmêre Kingdom | Larkuz | Miner | Miner | City |
| 2 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Chandler (Masonry) | City |
| 3 | PASS | PC | Ázadmêre Kingdom | Azkuz | Clothier | Jeweller | City |
| 4 | PASS | PC | Ázadmêre Kingdom | Erkuz | Alchemist | Alchemist | City |
| 5 | PASS | NPC | Ázadmêre Kingdom | Zerkuz | Priest | Priest (Siém: Runecraft) | City |
| 6 | PASS | PC | Ázadmêre Kingdom | Konkuz | Weaponcrafter | Weaponcrafter (Armourer) | City |
| 7 | PASS | PC | Ázadmêre Kingdom | Yankuz | Clanhead (Royal) | Clanhead (Royal) | City |
| 8 | PASS | NPC | Êrdar Kingdom | Larkuz | Miner | Miner | Wilderness |
| 9 | PASS | PC | Êrdar Kingdom | Tolkuz | Chandler | Chandler (Masonry) | City |
| 10 | PASS | PC | Êrdar Kingdom | Azkuz | Clothier | Jeweller | City |
| 11 | PASS | NPC | Êrdar Kingdom | Erkuz | Alchemist | Alchemist | City |
| 12 | PASS | PC | Êrdar Kingdom | Zerkuz | Priest | Priest (Siém: Runecraft) | City |
| 13 | PASS | PC | Êrdar Kingdom | Konkuz | Weaponcrafter | Weaponcrafter (Armourer) | City |
| 14 | PASS | NPC | Êrdar Kingdom | Yankuz | Clanhead (Royal) | Clanhead (Royal) | City |
| 15 | PASS | PC | Hârhakeim city | Larkuz | Miner | Miner | Wilderness |
| 16 | PASS | PC | Hârhakeim city | Tolkuz | Chandler | Chandler (Masonry) | City |
| 17 | PASS | NPC | Hârhakeim city | Azkuz | Clothier | Jeweller | City |
| 18 | PASS | PC | Hârhakeim city | Erkuz | Alchemist | Alchemist | City |
| 19 | PASS | PC | Hârhakeim city | Zerkuz | Priest | Priest (Siém: Runecraft) | City |
| 20 | PASS | NPC | Hârhakeim city | Konkuz | Weaponcrafter | Weaponcrafter (Armourer) | City |
| 21 | PASS | PC | Hârhakeim city | Yankuz | Clanhead (Royal) | Clanhead (Royal) | City |
| 22 | PASS | PC | Kóndasgel city | Larkuz | Miner | Miner | Wilderness |
| 23 | PASS | NPC | Kóndasgel city | Tolkuz | Chandler | Chandler (Masonry) | City |
| 24 | PASS | PC | Kóndasgel city | Azkuz | Clothier | Jeweller | City |
| 25 | PASS | PC | Kóndasgel city | Erkuz | Alchemist | Alchemist | City |
| 26 | PASS | NPC | Kóndasgel city | Zerkuz | Priest | Priest (Siém: Runecraft) | Rural |
| 27 | PASS | PC | Kóndasgel city | Konkuz | Weaponcrafter | Weaponcrafter (Armourer) | City |
| 28 | PASS | PC | Kóndasgel city | Yankuz | Clanhead (Royal) | Clanhead (Royal) | City |
| 101 | PASS | PC | Ázadmêre Kingdom | Larkuz | Labourer, Semi-skilled | Labourer, Semi-skilled | City |
| 102 | PASS | NPC | Êrdar Kingdom | Larkuz | Labourer, Unskilled | Labourer, Unskilled | City |
| 103 | PASS | PC | Hârhakeim city | Larkuz | Miner | Miner | Rural |
| 104 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Chandler (Ceramics) | City |
| 105 | PASS | PC | Êrdar Kingdom | Tolkuz | Charcoaler | Chandler (Drawing) | City |
| 106 | PASS | NPC | Hârhakeim city | Tolkuz | Mason | Chandler (Fletching) | City |
| 107 | PASS | PC | Kóndasgel city | Tolkuz | Woodcrafter | Chandler (Glassworking) | City |
| 108 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Chandler (Hideworking) | City |
| 109 | PASS | PC | Êrdar Kingdom | Tolkuz | Charcoaler | Chandler (Jewelcraft) | City |
| 110 | PASS | NPC | Hârhakeim city | Tolkuz | Mason | Chandler (Lockcraft) | City |
| 111 | PASS | PC | Kóndasgel city | Tolkuz | Woodcrafter | Chandler (Masonry) | City |
| 112 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Chandler (Metalcraft) | City |
| 113 | PASS | PC | Êrdar Kingdom | Tolkuz | Charcoaler | Chandler (Milling) | City |
| 114 | PASS | NPC | Hârhakeim city | Tolkuz | Mason | Chandler (Musician) | City |
| 115 | PASS | PC | Kóndasgel city | Tolkuz | Woodcrafter | Chandler (Textilecraft) | City |
| 116 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Chandler (Weaponcraft) | City |
| 117 | PASS | PC | Êrdar Kingdom | Tolkuz | Charcoaler | Chandler (Woodworking) | City |
| 118 | PASS | NPC | Hârhakeim city | Tolkuz | Mason | Charcoaler | City |
| 119 | PASS | PC | Kóndasgel city | Tolkuz | Woodcrafter | Mason | City |
| 120 | PASS | NPC | Ázadmêre Kingdom | Tolkuz | Chandler | Woodcrafter | City |
| 121 | PASS | PC | Ázadmêre Kingdom | Azkuz | Clothier | Clothier | City |
| 122 | PASS | NPC | Êrdar Kingdom | Azkuz | Hideworker | Hideworker | City |
| 123 | PASS | PC | Hârhakeim city | Azkuz | Jeweller | Jeweller | City |
| 124 | PASS | NPC | Kóndasgel city | Azkuz | Locksmith | Locksmith | City |
| 125 | PASS | PC | Ázadmêre Kingdom | Azkuz | Metalsmith | Metalsmith | City |
| 126 | PASS | NPC | Êrdar Kingdom | Azkuz | Potter | Potter | City |
| 127 | PASS | NPC | Ázadmêre Kingdom | Erkuz | Alchemist | Alchemist | City |
| 128 | PASS | PC | Êrdar Kingdom | Erkuz | Apothecary | Apothecary | City |
| 129 | PASS | NPC | Hârhakeim city | Erkuz | Cook | Cook | City |
| 130 | PASS | PC | Kóndasgel city | Erkuz | Hunter | Hunter | Rural |
| 131 | PASS | NPC | Ázadmêre Kingdom | Erkuz | Miller | Miller | City |
| 132 | PASS | PC | Êrdar Kingdom | Erkuz | Physician | Physician | City |
| 133 | PASS | NPC | Hârhakeim city | Erkuz | Salter | Salter | Rural |
| 134 | PASS | PC | Kóndasgel city | Erkuz | Servant | Servant, Domestic | City |
| 135 | PASS | NPC | Ázadmêre Kingdom | Erkuz | Teamster | Teamster | City |
| 136 | PASS | PC | Êrdar Kingdom | Erkuz | Tentmaker | Tentmaker | City |
| 137 | PASS | NPC | Hârhakeim city | Erkuz | Timberwright | Timberwright | Rural |
| 138 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Astrologer | Astrologer | City |
| 139 | PASS | NPC | Êrdar Kingdom | Zerkuz | Embalmer | Embalmer | City |
| 140 | PASS | PC | Hârhakeim city | Zerkuz | Glassworker | Glassworker | City |
| 141 | PASS | NPC | Kóndasgel city | Zerkuz | Herald | Harper/Skald | City |
| 142 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Harper/Skald | Herald | City |
| 143 | PASS | NPC | Êrdar Kingdom | Zerkuz | Innkeeper | Innkeeper | City |
| 144 | PASS | PC | Hârhakeim city | Zerkuz | Lexigrapher | Lexigrapher | City |
| 145 | PASS | NPC | Kóndasgel city | Zerkuz | Litigant | Litigant | City |
| 146 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Mercantyler | Mercantyler | City |
| 147 | PASS | NPC | Êrdar Kingdom | Zerkuz | Priest | Priest (Siém: Runecraft) | City |
| 148 | PASS | PC | Hârhakeim city | Zerkuz | Runemaster | Runemaster | City |
| 149 | PASS | NPC | Kóndasgel city | Zerkuz | Scholar | Scholar | City |
| 150 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Scribe | Scribe | City |
| 151 | PASS | NPC | Êrdar Kingdom | Zerkuz | Shèk-Pvâr (Jmôrvi) | Shèk-Pvâr (Fývria: Animalcraft + Herblore) | City |
| 152 | PASS | PC | Hârhakeim city | Zerkuz | Shèk-Pvâr (Fývria) | Shèk-Pvâr (Fývria: Animalcraft + Physician) | City |
| 153 | PASS | NPC | Kóndasgel city | Zerkuz | Thespian | Shèk-Pvâr (Fývria: Animalcraft + Timbercraft) | City |
| 154 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Astrologer | Shèk-Pvâr (Fývria: Animalcraft + Tracking) | City |
| 155 | PASS | NPC | Êrdar Kingdom | Zerkuz | Embalmer | Shèk-Pvâr (Fývria: Herblore + Physician) | City |
| 156 | PASS | PC | Hârhakeim city | Zerkuz | Glassworker | Shèk-Pvâr (Fývria: Herblore + Timbercraft) | City |
| 157 | PASS | NPC | Kóndasgel city | Zerkuz | Herald | Shèk-Pvâr (Fývria: Herblore + Tracking) | City |
| 158 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Harper/Skald | Shèk-Pvâr (Fývria: Physician + Timbercraft) | City |
| 159 | PASS | NPC | Êrdar Kingdom | Zerkuz | Innkeeper | Shèk-Pvâr (Fývria: Physician + Tracking) | City |
| 160 | PASS | PC | Hârhakeim city | Zerkuz | Lexigrapher | Shèk-Pvâr (Fývria: Timbercraft + Tracking) | City |
| 161 | PASS | NPC | Kóndasgel city | Zerkuz | Litigant | Shèk-Pvâr (Jmôrvi) | City |
| 162 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Mercantyler | Thespian (Acrobatics 4, Legerdemain 3) | City |
| 163 | PASS | NPC | Êrdar Kingdom | Zerkuz | Priest | Thespian (Acrobatics 4, Musician 3) | City |
| 164 | PASS | PC | Hârhakeim city | Zerkuz | Runemaster | Thespian (Legerdemain 4, Acrobatics 3) | City |
| 165 | PASS | NPC | Kóndasgel city | Zerkuz | Scholar | Thespian (Legerdemain 4, Musician 3) | City |
| 166 | PASS | PC | Ázadmêre Kingdom | Zerkuz | Scribe | Thespian (Musician 4, Acrobatics 3) | City |
| 167 | PASS | NPC | Êrdar Kingdom | Zerkuz | Shèk-Pvâr (Jmôrvi) | Thespian (Musician 4, Legerdemain 3) | City |
| 168 | PASS | NPC | Ázadmêre Kingdom | Konkuz | Man-at-arms | Man-at-arms | City |
| 169 | PASS | PC | Êrdar Kingdom | Konkuz | Man-at-arms (Sapper) | Man-at-arms (Sapper) | City |
| 170 | PASS | NPC | Hârhakeim city | Konkuz | Mercenary | Mercenary | City |
| 171 | PASS | PC | Kóndasgel city | Konkuz | Swordmaster | Swordmaster | City |
| 172 | PASS | NPC | Ázadmêre Kingdom | Konkuz | Weaponcrafter | Weaponcrafter (Armourer) | City |
| 173 | PASS | PC | Êrdar Kingdom | Konkuz | Man-at-arms | Weaponcrafter (Bowyer) | City |
| 174 | PASS | PC | Ázadmêre Kingdom | Yankuz | Clanhead (Royal) | Clanhead (Royal) | City |
| 181 | PASS | PC | Ázadmêre Kingdom | Azkuz | Clothier | Jeweller | City |
| 182 | PASS | PC | Êrdar Kingdom | Azkuz | Clothier | Jeweller | City |
| 183 | PASS | PC | Hârhakeim city | Azkuz | Clothier | Jeweller | City |
| 184 | PASS | PC | Kóndasgel city | Azkuz | Clothier | Jeweller | City |
| 201 | PASS | PC | Êrdar Kingdom | Larkuz | Miner | Miner | Wilderness |
| 205 | PASS | PC | Ázadmêre Kingdom | Erkuz | Alchemist | Alchemist | City |
| 206 | PASS | PC | Êrdar Kingdom | Zerkuz | Shèk-Pvâr (Fývria) | Shèk-Pvâr (Fývria: Animalcraft + Physician) | City |
| 207 | PASS | NPC | Káldôr Kingdom | Guilded | Jeweller | Jeweller | City |
| 208 | PASS | NPC | Ázadmêre Kingdom | Larkuz | Miner | Miner | Wilderness |
| 209 | PASS | NPC | Êrdar Kingdom | Larkuz | Miner | Miner | Wilderness |
| 210 | PASS | NPC | Hârhakeim city | Larkuz | Miner | Miner | Wilderness |
| 211 | PASS | NPC | Kóndasgel city | Larkuz | Miner | Miner | Wilderness |
| 212 | PASS | PC | Êrdar Kingdom | Zerkuz | Shèk-Pvâr (Fývria) | Shèk-Pvâr (Fývria: Animalcraft + Physician) | City |

## Meze ověření

- NEOVĚŘENO všechny další volitelné regiony mimo rodové domoviny, rozdělení každého jednotlivého DP, výsledek všech možných hodů na atributy a všechny kombinace dobrovolné výbavy, rysů a Mysteries. Matice uvedených voleb je širší než sada prohlížečových scénářů.
- NEOVĚŘENO přihlášení a synchronizace GitHub. Testy použily skutečnou aplikaci přes lokální HTTP a izolované prohlížečové úložiště bez přístupu k uživatelské kampani.
- SKIP samostatná nezávislá lidská revize. Očekávání strojové matice vycházejí z vlastní kontroly originálních stran HMK.

Reprodukční skripty, počty, záznam prohlížeče, dřívější reprodukce a anonymní testovací uložení jsou v `tools/audit-kuzhai-94415`. Použití popisuje přiložený soubor `README.md`. Kontrolní součty změněných souborů jsou v `docs/HMK-audit-Kuzhai-v94.415.sha256`. Oba archivy mají totožné aplikační soubory po překrytí patche přes výchozí FULL.

# Audit návratů při tvorbě Kúzhai · v94.416

Pokračování auditu tvorby Kúzhai v rozsahu návratů a potvrzených změn. Výchozí úplný archiv byl `HMK_Audit_Kuzhai_FULL_v94.415.zip` se SHA-256 `5274747f75bcc58ab254e5614f25393ec62aef6766ca48ae0ffe76d075f4162f`. V prohlížeči byl spuštěn přes lokální HTTP. Scénáře používaly šest oddělených testovacích uložených postav vytvořených na v94.415.

## Opravy

| Oblast | Reprodukce v94.415 | Chování v94.416 |
| --- | --- | --- |
| Aura a Fate, HMK 40 a 53 | Změna AUR mohla při uložení skončit hláškou „Neznámý typ fyzického důkazu“. | Audit počítá se zneplatněním starého Fate ML. Po potvrzení Aury lze doložit Talent a potvrdit nový Fate ML se zachovanými Fate Points. |
| Kněžské Wealth, HMK 46, 51 a 55 | Změna Ritual ML přes hranici Circle narazila na nesoulad s dříve uloženou kostkou Wealth. | Průvodce zneplatní staré Wealth, pokud se změní pravidlová kostka. Nová velikost vychází z doložených počátečních Skills. Stejná velikost umožňuje ponechat platné doklady. |
| Morality a Doctrine, HMK 39 a 55 | Přímou změnu Morality zablokoval nesoulad s původním výpočtem Doctrine. | Nová Morality se uloží. Závislé Doctrine, Piety a náboženský stav čekají na potvrzení v Mysteries. Původní důkaz je v historii. |
| GM Bonus Languages, HMK 48 | Přepnutí na zamítnutí odeslalo spolu s volbou i dříve vybrané bonusové body a nešlo potvrdit. | Bonusová pole se při zamítnutí deaktivují. Samostatný rodový příděl zůstane platný. |
| Návrat přes Occupation a Skills, HMK 41–49 a 55 | I potvrzení nezměněných voleb rušilo hotové Mysteries. | Zůstávají potvrzené, pokud se jejich vstupy nezměnily. Průchod od Occupation znovu otevře Skills od prvního stadia. |
| Background a City Language, HMK 31, 33, 48 a 51 | Po změně rodiny mohl v uloženém návrhu zůstat City příděl bez platného základu. Nový hod se stejným výsledkem City resetoval i použitelné DP a Wealth. | Při zneplatnění Background se odstraní přidružený City příděl. Stejná kategorie zachová potvrzené DP. Wealth se obnoví při změně jeho skutečného vstupu. |

## Ověření v Chromium

Prošlo **25 scénářů návratů a změn** s 597 aktivacemi tlačítek skutečným kliknutím. Všechny skončily se 14 potvrzenými kroky, otevřením deníku a Dovedností a projektů a zachováním postavy po obnovení URL. Ověřeno zachování historie dokladů, inventáře a kroniky v izolovaném uložení. Stejná postava v každém scénáři zachovala ID. Krok či hod se nepotvrdil při pouhém výběru v testované změně. Ve zkouškách spolu se skutečnými kliknutími sloužily opakovatelné testovací vstupy pro doplnění nově vyžádaných formulářů.

| Scénář | Stav | Potvrzený výsledek | HMK nebo kroky |
| --- | --- | --- | --- |
| `navigation` | PASS | Návrat, zrušení rozepsané změny, reload a věk Mature | Kroky 2, 8 a 9 |
| `birthday` | PASS | Změna data na rozhraní znamení, nové rysy a znovu rozdělené Sunsign DP | 22–23, 49 |
| `trait` | PASS | Jiný primární rys při stejném znamení, beze změny jeho DP | 23 |
| `class` | PASS | Larkuz → Tolkuz, Miner → Mason. Nová rodina, dostupná profese a Wealth | 31, 41, 47, 51 |
| `family` | PASS | Rodičovský Weaponcrafter, Bowyer → Armourer. Samostatná volba postavy zůstala platná | 31, 44, 47 |
| `background` | PASS | Wilderness → City, nová skupina Background DP a zachované Family DP i Wealth horníka | 31, 33, 48, 51 |
| `estrangement` | PASS | Accepted → Favourite, nový počet Family Wealth kostek a zachované Skills | 34, 51 |
| `aura` | PASS | AUR 10 → 16, nový důkaz Arcane Talent, Fate ML 50 → 65 a stejný počet Fate Points | 38, 40, 53 |
| `will` | PASS | WIL 15 → 21 u kněze Siém. Ritual překročil práh Circle III, kostka Wealth d4 → d6 | 46, 51, 55 |
| `voice` | PASS | NPC Voice nově hodilo 2, 3 a 4. Výsledek 9 a původní atributy i Wealth | 84 |
| `morality` | PASS | MOR 14 → 8 u vyznavače Siém. Nové Doctrine a Piety, zachované Wealth | 39, 55, 341 |
| `occupation` | PASS | Alchemist → Physician, přepočet profesních DP a Wealth, odstranění platnosti původních elixírů | 42–43, 48, 51, 269 |
| `script` | PASS | Změna profesního písma a zachované rodinné DP i Wealth | 47–48, 51 |
| `folkLanguages` | PASS | Nový rodový příděl 1 DP Kúzhan a 2 DP Járin při zachování bonusu GM | 45, 47–48 |
| `familyScript` | PASS | Jiné rodinné písmo při stejném rozpočtu Family Skills | 47 |
| `gmBonus` | PASS | Odebrání potvrzených čtyř bonusových jazykových DP, rodový příděl zůstal platný | 45, 48 |
| `wealth` | PASS | Nové potvrzení obou sad kostek, Wealth 6 a zachované Skills | 51–52 |
| `mysteries` | PASS | Změna Grace na 19, povinný Aspect, zachované potvrzené kouzlo Fývria | 53–54, 310 |
| `strength` | PASS | Nový fyzický STR 14 → 20 se zachovaným Voice a Wealth | 38, 51 |
| `folk` | PASS | Kúzhai → Human → Kúzhai, obnova příslušných důkazů a dokončení | 20–21, 38, 45, 51 |
| `noOp` | PASS | Znovu potvrzené stejné povolání a osm stadií Skills, zachované Doctrine a dokončení | 41, 45–49, 55 |
| `backgroundLanguage` | PASS | Změna tří City Language DP na Kúzhan při stejném rozpočtu a Wealth | 48, 51 |
| `familyWithCity` | PASS | Alchemist → Apothecary v rodině, zrušení již nepodloženého City poolu a Wealth | 31, 33, 47–48, 51 |
| `sameBackground` | PASS | Nový Background d100 se stejným výsledkem City, zachované Skills, elixíry a Wealth | 33, 48, 51 |
| `veteran` | PASS | Odebrání DP z prvního Veteran kola, blokace nedoplatku, reload, přidělení jinam a zachování druhého kola | 49 |

Regrese nové tvorby z v94.415 prošla v sedmi prohlížečových scénářích PC/NPC, včetně Alchemist, Priest, rodinného písma a Wealth. Prošla i dřívější strojová matice 3 720 kontextů povolání a 38 640 kontrol Wealth. Původní jednodušší průchody v94.415 zůstávají vedené v jejich vlastní zprávě.

NEOVĚŘENO další dobrovolné kombinace hodů a Mysteries, ostatní původy, další nepokryté přesuny mezi volitelnými rodišti a nasazení se synchronizací GitHub.

Záznamy, snímky formulářů a spustitelné scénáře obsahuje `tools/audit-kuzhai-94416`. Kontrolní součty změněných souborů jsou v `docs/HMK-audit-Kuzhai-navraty-v94.416.sha256`. Překrytí patche přes výchozí FULL má shodný strom se zde vydaným úplným archivem.

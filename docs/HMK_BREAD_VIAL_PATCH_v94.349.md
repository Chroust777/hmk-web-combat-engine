# HMK Keeper’s Ledger · Pečení chleba a vyrobená lahvička · v94.349

Rozdílový patch na v94.348. Přepište soubory na uvedených cestách. Živý audit proběhl v lokálním Chromium přes běžný vstup aplikace a s izolovanými daty kampaní.

## Pečení chleba v Milling

Podle HMK 1.2 str. 80 hodnotí chléb Cookery Success Value. Karta dokončeného projektu a popis nově předané várky používají stejné kategorie Cookery jako deník (str. 68). Inventář dříve přebíral značky kvality z Ceramics. Řádek návodu u projektu popisuje předání se skutečnou hmotností a odkazuje na Cookery při podávání celého jídla.

| Živý průchod | Výsledek |
| --- | --- |
| CF, SV 0 | Nejedlé. Várku nelze předat do inventáře. |
| S, SV 2 | Fádní. Předaná várka vážila 2,25 lb. |
| S, SV 4 | Dostačující. Předaná várka vážila 2,25 lb. |
| CS, SV 7 | Chutné. Předaná várka vážila 2,25 lb. |

Prošly zahájení, blokace nedospělého projektu, posun kalendáře, jedno softwarové d100, samostatné vložení hodnoty, uložení výsledku a předání bez checkboxu. Samotné vyplnění polí ani generování hodu stav nezměnilo. Chybějící hmotnost předání zablokovala. Po obnovení byla várka v inventáři a tlačítko druhého předání zmizelo. Při načtení uložené kampaně v94.348 zůstaly starší inventární popisy i doklady beze změny. Nová karta projektu ukázala kvalitu z původního Cookery SV.

Hmotnost várky se nezapočítává jako celodenní zásoba. Příručka pro pečení chleba neudává výtěžnost v dávkách. Celé podávané jídlo má samostatný již ověřený postup Cookery.

## Vyrobená lahvička použitá pro Aqua

V Glassworking vznikla 4oz lahvička. Prošel výběr výrobku, čtyři posuny po 240 minutách, řádný Glassworking SV 6 a předání do inventáře. Aplikace položku rozpoznala jako 4oz Vial. V téže izolované kampani byla živě připravena dávka Aqua, naplněna právě do této lahvičky a po obnovení vypita. Chronicle Spread zobrazil Aqua s AS 10. Uložený záznam po vypití odkazoval na vyprázdnění stejné lahvičky a její inventární položka se zachovala. Další obnovení zachovalo inventář a účinek.

Použití hotových výrobků Mineralogy na cíl zůstává mimo domluvený rozsah. Příručka u obou evidovaných směsí uvádí účinek při útoku (str. 81 a 110). Audit výroby a předání z v94.332 tím zůstává uzavřený. Tento patch nebyl nasazen.

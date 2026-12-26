# Generátor dle rysů a klávesa Esc · v94.433

Výchozí FULL v94.432 má SHA-256 `d18c94d63443049e44b5c0f467e6fd15cc4c1013e739896a28146a7c9ea3022a`. Ověřen jeho manifest a 2 285 souborů. Jde o cílenou změnu uživatelského rozhraní.

## Řazení rysů

Všech 122 rysů v deseti větvích generátoru používá české abecední řazení přes `Intl.Collator('cs')`. Řazení se provádí na kopii nabídky v `generatorConfigDialog`. Výklad volného popisu a vytvoření postavy dostávají vybrané rysy v původním pořadí katalogu, aby změna zobrazení neovlivnila interpretaci. Zachována jsou původní jména, hodnoty i členství ve skupinách.

## Zrušení

| Okno nebo formulář | Co provede Esc |
| --- | --- |
| Generátor dle rysů, náhodný generátor, inventární a ostatní překryvné editory s tlačítkem Zrušit | Klikne na stejnou akci, i když ještě není fokus ve formuláři. |
| Automatické generování | Použije stávající akci Zastavit generování s návratem nedokončeného pokusu. |
| Ruční tvorba a editace deníku postavy | Použije stávající Zrušit a odejít nebo Zrušit, včetně vyčištění rozpracovaného kroku. |
| Editor vyprávění cestovní kroniky | Zruší editaci a znovu otevře původní cestovní zápis shodně s tlačítkem. |
| Fate | Nativní zrušení dialogu přesměruje na stávající Zrušit test bez uložení. |
| Chat | Ve formuláři úpravy zprávy, jména nebo kroniky zruší příslušnou editaci. Mimo tyto formuláře funguje stávající zavření chatu s uchováním rozepsané zprávy. |
| Atlas | V editoru značky spustí jeho tlačítko Zrušit a odstraní rozpracovanou značku. Ostatní klávesové ovládání Atlasu používá stávající cestu. |

Zkratka je pro opuštění otevřeného editoru. Samostatná tlačítka pracovních postupů, která ruší uložené úkoly, splatnosti, plány nebo připravené cestovní skupiny, se klávesou nespouštějí. Nativní dialogy v horní vrstvě mají přednost. Režim GM bez hesla se používá podle stávajícího nastavení.

## Ověření

- [Výchozí verze](../tools/audit-94433/evidence/baseline.jsonl) měla všech deset skupin v neabecedním pořadí. Esc těsně po otevření zůstalo bez akce, dokud fokus nevstoupil do formuláře. Esc při úpravě zprávy zavřelo celý chat.
- [Chromium a klávesové ovládání](../tools/audit-94433/evidence/keyboard.jsonl) ověřily stejné hodnoty po seřazení všech deseti skupin při šířkách 1510 a 390 px, Esc ihned po otevření a uvnitř textového pole a shodný reset a výstup interpretačního náhledu. Na desktopu ověřen náhodný generátor, zastavení automatického generování, ruční tvorba, úprava deníku, inventář a nativní Fate.
- [Chat a Atlas](../tools/audit-94433/evidence/chat-atlas.jsonl) prošly přes skutečná tlačítka a vstupy. Zrušení proběhlo bez zápisu změny zprávy, jména, kroniky nebo nové značky. Běžný koncept zprávy po zavření a otevření chatu zůstal dostupný.
- [Cestovní kronika](../tools/audit-94433/evidence/chronicle.jsonl) byla ověřena po skutečném uložení testovacího pochodu. Esc zrušilo úpravu a znovu otevřelo původní záznam, uložený cestovní deník se nezměnil.
- [Regrese generátoru](../tools/audit-94433/evidence/generator.jsonl) prošla s checkboxem a přes běžný produkční vstup. Sestavený bundle a upravené moduly prošly syntaktickou kontrolou.

## Předání

PATCH je proti FULL v94.432. Manifest `HMK-Generator-Rysy-a-Escape-v94.433.sha256` uvádí SHA-256 změněných a přidaných souborů. Porovnání množiny souborů a jejich obsahu po aplikaci patche proti novému FULL prošlo.

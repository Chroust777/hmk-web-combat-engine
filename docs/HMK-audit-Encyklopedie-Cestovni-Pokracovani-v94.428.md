# HMK Keeper’s Ledger · audit v94.428

Výchozí FULL byl `HMK_Encyklopedie_Nasledky_FULL_v94.427.zip`, SHA‑256 `7159cb920cd90bbcfbdc05acda280642a08396cf9afb43ae9e71b93600ed7efd`. Ověřeno v izolovaném Chromium 131.0.6778.0 nad rozbaleným produkčním sestavením. V každém průchodu byla jediná izolovaná kampaň a nanejvýš jeden otevřený cestovní interval. Ověřeny obrazové stránky HMK 1.2 str. 122, 148, 149, 179, 355 a 357.

## Accident u zvířat

Z Knihovny přes pořízení a přidání do skupiny, uložení pochodu, otevření následku Accident, nabídku obětí, Agility, Impact, ZD, LD a případný Shock. Každé zvíře bylo dostupné v seznamu původních účastníků společně s průvodcem. Předem určený výsledek losu byl zadán přes volbu v aplikaci. U ran se testovala identita pacienta otevřeného tlačítkem ze Skill Checku, zobrazení rány ve Stáji a trvalé uložení. U skutečných hodů na Shock byla ve zdravotním zápisu zkontrolována použitá druhová ML.

| Katalogové zvíře | Tabulka | Ověřený následek |
| --- | --- | --- |
| Osel, Warpony | B | Rána pravé přední nohy, Blunt AV 4 |
| Vůl, velbloud | C | Rána boku, Blunt AV 6 a 5 |
| Mula, Cart Horse, Plough Horse, jezdecký Palfrey, Courser, Charger, Destrier | C | Rána pravé přední nohy s druhovým Blunt AV a Shock ML |
| Krysař | D | Rána pravé zadní nohy s Blunt AV −1. Samostatně ZD 10 minul. |
| Lovecký pes, strážní pes | E | Rána hrudníku s Blunt AV 2 a 3 |
| Jestřáb nebo sokol | I | Rána pravého křídla s Blunt AV −6. Samostatně ZD 10 minul. |
| Slon | J | ZD 9 a LD 2 určily chobot. Blunt AV 18 pohltilo Impact 10, bez rány a Shock. |

**Oprava v `app.js`**. Ve v94.427 se rána strážního psa a sokola správně uložila. Tlačítko otevřelo Stáj, ale anatomie hlásila nula ran a část Zdraví nenašla doklad. `stableHubAnimalHTML` a `characterStableView` nyní hledají evidenci podle identity zvířete a katalogového klíče shodného s registrací v `hmk-stable-auto-health-93861.js`. Pokud katalog nepoužívá označení plemene, použije se jeho `bestiaryId`. Tím jsou opět viditelné existující rány i zdravotní postupy. Katalogové role, náklad a dřívější zdravotní doklady se nemigrují. Regrese strážního psa, loveckého psa, krysaře a sokola prošla.

## Complication v navazujícím pochodu

Každá řádka popisuje oddělený živý průchod. Po prvním uložení i mezi dalšími operacemi byl obnoven prohlížeč. Porovnány zapsané minuty, vzdálenost, posun hodin a návaznost intervalů. Výpočet porovnán s HMK str. 149 a schválenou minutovou evidencí aplikace.

| Výsledek | Délka dalších intervalů | Výsledek v dalších intervalech |
| --- | --- | --- |
| F | 10 → 20 → 20 min | Pohyb 0 → 0 → 20 min. Zůstatek zdržení 20 → 0 → 0 min. První dva intervaly bez vzdálenosti, navigačního testu i END d10. |
| S | 15 → 15 → 20 min | Zůstatek Slow 15 → 0 → 0 min. V prvních dvou zapsáno jedno dodatečné Slow. V posledním už žádné dodatečné Slow. |
| CF | 40 → 20 min | Změnu trasy bylo nutné potvrdit před uložením. Pohyb 10 → 20 min. Zůstatek zdržení 0 → 0 min. |

## Zdraví a Course

Nehoda → zranění S3 → UNC → samostatný Shock Reroll po 10 minutách. Course se následně otevíral z položky K vyřízení do Zdraví & Expozice. U Coma byla živě uzavřena samostatná povinnost Treatment volbou pokračovat bez ošetření.

| Course | HR v průběhu | Ověřený závěr |
| --- | --- | --- |
| Extended Shock | 5 → 4 → 5 → 7 | Po třech kontrolách po 4 hodinách odezněl. |
| Extended Shock | 5 → 3 → 1 → 0 | Stav KIA a ukončení zdravotních povinností. |
| Coma | 5 → 3 → 4 → 6 | Kontroly po 1, 2 a 1 dni. Předchozí konec Extended Shock zachoval UNC. Kóma skončilo při HR6. |
| Coma | 5 → 3 → 1 → 0 | Kontroly po 1, 2 a 1 dni. Stav KIA bez dalšího d10. |

Průběžný Coma Course zůstal uzamčený, dokud nebyl nový d10 potvrzen. Výsledný HR a stav přežily obnovení. Na konečných stavech po smrti už ve Zdraví & Expozici nebyl dostupný Shock Reroll ani Course. Kalendář neukazoval nový Course ani Healing po smrti. Hody ani výpočty léčby se v tomto vydání neměnily.

## Ověření a rozsah

- Živě ověřeny uvedené průchody a nová reference Encyklopedie v šířkách 1510, 390 a 320 px. Obě dotčené kapitoly byly dosažitelné z obsahu. Tabulka se vešla bez vodorovného posunu celé stránky a měla kontrastní první sloupec.
- Ve složce `tools/audit-ency-94428` je reprodukce, záznam všech průchodů a vybrané snímky. Skripty používají pro tyto větve dospělou testovací postavu, řízené fyzické hody a samostatný lokální kalendář.
- Samostatný běh cestovního Course kombinovaného s další expozicí, léčbou zvířat nových druhů nebo paralelním stavem jiného pacienta není součástí tohoto vydání. Fletching, kuše a Combat jsou odloženy.
- PATCH je určen pro v94.427. Souborové cesty i SHA‑256 po překrytí patche na původní FULL souhlasí s novým FULL.

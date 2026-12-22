# Encyklopedie · Dovednosti a Skill Checky · v94.420

Výchozí stav je ověřený FULL v94.419. Zdroj HMK 1.2, strany 46, 60–62, 138 a 276. Tabulka 46 byla čtena z obrazu stránky. Ověření odpovídajících postupů navázalo na dřívější audit situačních Skill Testů.

- Všech 69 základních dovedností srovnáno podle skupiny, pořadí obou atributů a výchozího SM v tištěné tabulce, registru průvodce i Encyklopedii. Shock a Dodge vycházejí z vlastních SB a odvozeného rozvoje. Režim dílčích smyslů je uveden zvlášť.
- Hraniční a běžné d100, EML, rozlišení CF/F/S/CS, SV, strop asistence, oprávněnost pomocníků, Secondary Modifier, hranice TN, rozstřel i Fate mají celkem 6 128 nezávislých strojových porovnání.
- Přidán přehled pevných protihodů Persuasion a podmínka využití jazyka. Napojení konkrétního protivníka je odděleno od obecné volby GM. Doplňující příklady pokrývají rozdíl ML a EML a spotřebu FP. Opraven zavádějící komentář u zdrojového vyhodnocení kritického Fate. Výpočet již používal správnou koncovou číslici.
- V Chromium při 1510, 390 a 320 px prošlo všech 38 odkazů, fokus, mobilní obsah, hledání a shoda uložení po použití Encyklopedie. V běžných Skill Tests prošel ruční d100, tlačítko Vložit, potvrzení bez Fate, uložení a skutečný reload. Guile proti Intrigue se nabídlo podle volby Persuasion a výsledek CS proti CF se uložil jako druhý doklad.
- Úplná nová revize každé speciální činnosti jednotlivých dovedností a všech odvozených kouzel zůstává mimo vyzkoušené scénáře. U zjištěných rozdílů v nápovědě nebyla potřebná změna pravidlového výpočtu.

Reprodukce v `tools/audit-ency-94420/`. Spusťte `node tools/audit-ency-94420/audit-skills.mjs .` a `CHROMIUM=/cesta/k/chromiu python tools/audit-ency-94420/audit-skills-ui.py . after`. Výstupy obsahují přesné počty a stav.

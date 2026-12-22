# Encyklopedie · Tvorba postavy · v94.419

Výchozí stav je přiložený úplný ZIP v94.418, SHA-256 `e97b4bfea35b90e2637b9ff52ab4e7832870e88a8307f334541d396ca8cd0612`. Použitý originál HMK 1.2 má SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Rozsah navazuje na interakční audity v94.371 a v94.413–v94.418.

| Oblast | HMK | Důkaz a hranice |
| --- | --- | --- |
| Folk a věk | 20–21 | Všechny výsledky základních d100, náhled pevných věků a výjimek. Schválený GM výběr původu je v textu označen. |
| Znamení a povahové rysy | 22–23 | Všech 360 dat proti nezávisle zapsaným hranicím, modifikátorům a DP. Šest českých voleb rysu na znamení podle obrazu tabulky. |
| Místo narození, třída a rodina | 24–32 a 416–423 | Uvedeny regionální postupy, domoviny Elder Folk, třídy Feudal, Kúzhan, Mizúni a Malák a skupina Erkuz. Pro uvedené třídy prošly kompletní rozsahy kostek. U Erkuz prošly všechny rodičovské výsledky a procenta Urban. Úplný vizuální přepis ostatních řádků regionů a profesí má samostatné otevřené pokrytí. |
| Prostředí a Estrangement | 28–34 a 51 | Porovnáno 600 kombinací běžného Background a pět rodinných pásem pro Wealth. Zvláštní postupy mají odkazy. Platí doložené dřívější prohlížečové doklady. |
| Atributy, Voice a výběr povolání | 38–44, 49 a 423 | 168 porovnání základního minima a úprav všech 12 atributů a původů. Povolání má rozhodovací přehled a příklady, další profesní hodnoty tvoří samostatný katalog aplikace. |
| DP a Wealth | 45–52 | Osm stadií, výjimky pro věk a původ, rodové d10, rodné příděly, příklad DP, hranice majetku a vzorce. Regrese příkladů pro SB, rodový opakovaný hod a výchozí hotovost. Úplná nová revize všech profesních DP nebyla provedena. |
| Mysteries | 40, 53–56, 269, 310–311 | Ověřeno 20 vstupů Divine Grace, ukázkové Psyche, hodnoty Fate ML a dokončení kroku 14 pro PC i NPC. Přehled závislých postupů uvádí zdroj. Nepokrývá každou možnou volbu specializace Mysteries. |
| Kontrast a navigace | UI | Vytvořeno 14 samostatných cílů. V Chromium 1510, 390 a 320 px prošlo všech 33 odkazů v obsahu, fokus, aktuální položka, mobilní sbalení, přilepený obsah, hledání a shoda uložení před a po použití Encyklopedie. Barva textu prvního sloupce se změnila z `#dfc396` na `#1d1710`. |
| Závěrečný krok NPC | 53 | Původní formulář říkal „Fate Points: 5“ i pro NPC. Pravidlová logika NPC Fate Points správně odebere. Rozhraní nyní ukazuje „— (NPC)“ a zachovává 5 u PC. Po kliknutí na dokončení se oba uložené stavy shodují s popisem. |

Celkem 3 232 nezávislých strojových porovnání na uvedených vstupech. Encyklopedie má vlastní data bez importu průvodce či kampaně. Pro vydání se změnilo číslo v indexu, zdroji a znovu sestaveném bundle.

Důkazy a reprodukce jsou v `tools/audit-ency-94419/`. Použij `node tools/audit-ency-94419/audit-creation.mjs .` a `CHROMIUM=/cesta/k/chromiu python tools/audit-ency-94419/audit-ui.py . after`. V prohlížeči byl použit produkční bundle v místní izolované relaci. Nasazený GitHub se při tomto vydání neměnil.

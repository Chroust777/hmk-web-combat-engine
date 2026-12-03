# HMK Keeper’s Ledger v94.364 · měsíční Decay elixírů

Patch vychází z v94.363. Podle HMK 1.2 str. 268–270 se u běžného elixíru hází d10 každých 30 dní od dokončení proti aktuální AS. Úspěch sníží AS o 1, neúspěch o 2. Po vypití dočasného elixíru určuje TN skutečná AS účinku. Uvedené průchody pokrývají běžný pokles. Zvláštní pravidlo Quiescence nebylo předmětem tohoto průchodu.

## Opravy

- **Rychlý posun Kalendáře.** Ve v94.363 se nabídlo potvrzení posunu i přes nepřekročitelný Decay a až kontrola uložení jej odmítla. Nyní se před potvrzením zobrazí jméno elixíru a termín v herním dni a hodině. Pokud už kontrola nastala, otevře se stejný formulář jako přes **Otevřít Decay** se zaměřeným a zvýrazněným d10.
- **Původ d10.** Po ručním přepsání zůstává d10 veden jako ruční, i když jde o stejné číslo, které předtím vyšlo z generátoru. Ponechaný vygenerovaný d10 má svůj softwarový původ. Struktura potvrzeného záznamu i výpočty zůstávají stejné.

## Živé ověření

V lokálním Chromiu v jediné izolované kampani byly výchozím vstupem čtyři dříve vyrobené lahvičky AS 10. Postava vypila Might s výsledkem F, takže aktuální AS účinku byla 9. Po 29 dnech byl pokus přeskočit termín odmítnut. Posun přesně na den 44 v 00:00 prošel. Pokus posunout se v této minutě dál otevřel splatný Formfix a zaměřil jeho d10. Před vyplněním se kontrolovalo, že žádný z pokusů nezměnil stav kampaně.

- **Might po vypití.** Ruční d10 10 proti AS 9 byl neúspěch a snížil AS na 7.
- **Uložené elixíry.** Tři úspěchy proti AS 10 snížily AS Formfix, Traumashield a Shout na 9. Formfix použil vygenerovaný hod. U Traumashield se vygenerované číslo znovu ručně zadalo a doklad uložil ruční původ.
- **Pokračování.** Shout se po kontrole vypil s výchozí AS 9 z uložené dávky. Po všech čtyřech kontrolách prošel posun o minutu. Následující splatnost aktivního Might se zobrazila na den 74 v 00:00. Doklady přetrvaly po obnově. Starší uložení v94.363 v den splatnosti se načetlo beze změny.

Doplňkové výpočtové testy pokryly běžné měsíční kontroly a zpětné vyhodnocení zmeškaného termínu. Pro běh ve zdejším Node.js 24 se u pracovních kopií testů použilo vestavěné načítání modulů a upravil se zastaralý vzor očekávané chybové hlášky. Stejné kontroly prošly na v94.363 i v94.364.

Rozbalte do v94.363. Průběžný harmonogram `docs/HMK-plan-a-zaznam-auditu.md` je součástí patche. Ověření proběhlo bez nasazení.

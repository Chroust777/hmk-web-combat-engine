# Audit generátoru dle rysů · v94.429

Výchozí FULL v94.428 má SHA‑256 `14edc04ad3941b0d9d99511ac50219ddefa1c84fbf1cf138c11f4babf545b4f1`. Zdroje ověření jsou popisy a volby v `Azadmere_NPC_karty.pdf`, HMK 1.2 str. 21 (věkové skupiny), str. 41–48 (profesní profily a DP) a projektový standard. Průchody proběhly v izolovaném Chromium 131.0.6778.0 nad produkčním sestavením. Generátor používá skutečné softwarové hody.

## Původní stav a oprava

- **Věk a titul.** Na v94.428 Hazmadul v testu vyšel jako Mercenary bez přesného věku a titulu. Lokální rozbor v `hmk-generator-traits.js` nyní odděluje životopisný věk, úřad a dřívější zkušenosti. V `hmk-auto-character-generator.js` je věková skupina pořád volena nebo losována podle pravidel příslušného Folk. Hazmadulovo Mature se ukládá vedle věku 215 let. Pravidlový profil Clanhead (Royal) se volí existujícím plánovačem s přípustnou třídou, rolí a normálním vytvořením výstroje.
- **Folk a profese.** Khazar na v94.428 vyšel jako Human a v tomto průchodu získal profesi Fisher. Výslovné Kúzhai je nyní samostatná indicie a znalost lidských kultur nemění Folk. Nový průchod použil Mercantyler se zachováním titulu korunní princ. U Eldy zachycuje rozbor Apothecary a Herblore. Opraveny příliš široké shody v `hmk-generator-lexicon-cs.js` a `hmk-generator-traits.js`.
- **Přednost formuláře a doložené možnosti.** V `app.js` používají náhled i generování stejnou interpretaci. Explicitní Folk a profese mají přednost. Rozpoznaná profese vstupuje do existujícího plánovače. Nepřípustnou profesi může GM odmítnout nebo pokračovat až po potvrzení. U Fadrini je Bureaucrat jako nastavení karty pro Kúzhai v současném plánovači nedoložený. V této větvi GM potvrdil dostupný Mercantyler, titul pokladnice i původní záměr zůstaly v deníku. Mercantyler je katalogový návrh pro tuto účetní roli. Podobně je Man-at-arms návrhem pro velení gardě.
- **Uložení.** Věk, titul a další zjištěné údaje jsou v `hmk.creation.values.autoGeneration.semantic.biography`. Původní text a zvolené checkboxy zůstávají v `autoGeneration.preferences`. Chronicle Spread ukazuje věk vedle skupiny, titul vedle profese a podklady k jazykům a písmům v rozbalitelném přehledu. Tvrzená znalost je odlišena od schopnosti skutečně implementované dostupnou volbou a rozpočtem DP. Textový rys je vidět i bez příslušného checkboxu.

## Ověření na kartách

| Karta | Výsledek v94.429 |
| --- | --- |
| N01 Hazmadul | Kúzhai, 215 let, Mature, král a Clanhead (Royal). Hârnic je doložený v dovednostech po skutečném přidělení rodových DP. |
| N02 Nodra | Kúzhai, 163 let, královna a velení Rear Guard. Pravidlový návrh Man-at-arms. |
| N03 Khazar | Kúzhai, 111 let, korunní princ a Mercantyler. |
| N08 Fadrini | Téměř 300 let, bez tvrzení o přesném věku. Královská pokladnice, práce s účty, dostupný Mercantyler. U formulářové varianty doloženo výslovné potvrzení změny z Bureaucrat. |
| N12 Elda | Human, 33 let, Apothecary, přidělené Herblore. „Praktická“ a „čistou“ nevyrobily falešné Slings ani Script. Pravidlový Script z profilu Apothecary je nezávislý na chybném čtení textu. |
| N13 Darek | Kúzhai, 104 let, obchodník s dluhy odpovídá Mercantyler. Záporná zmínka o vrahovi nezměnila profesi. |
| N14 Falen | Kúzhai, 79 let, Scribe. Runic z popisu vstoupil do povolené volby písma a objevil se v dovednostech. |
| N50 Morrin | Kúzhai, věk výslovně neurčen. Volba Alchemist se použila v režimu podle nastavení karty. |
| N77 Sethyl a N337 Zuthwyrm | Formulář upozornil na ruční tvorbu dítěte a Bestiář. Nevznikla žádná postava v běžném dospělém průvodci. |

V každém úspěšném běhu generátoru se kontrolovalo potvrzení všech 14 kroků, připravený deník a uložený výsledek po reloadu. Zkoušeny byly také text bez rysů, samotné rysy, prázdný popis, kombinace textu a rysů, explicitní povahové zaměření a volba Human proti textu Kúzhai. Průchod s 55 lety u Human uložil Old bez d100. V náhledu prošel spor věků, cizí věk, doba cestování, minulá role, čtyři typy míst, diakritika a hranice 3000 znaků. Nedokončený pokus šel zrušit bez pozůstatků v postavách, inventáři či zápisech. Čistě náhodná tvorba prošla do deníku. Ruční průvodce byl cíleně zkontrolován na krocích 1 a 2.

## Hranice řešení a předání

Rozbor funguje lokálně deterministickými pravidly pro doložené situace a české tvary. Neurčité a katalogově neověřené údaje nepřepisují atributy, dosažené ML, rodiště ani skutečný majetek. Tato etapa se týká tvorby postavy a jejího deníku. Cloud a živé nasazení nebyly součástí ověření.

PATCH je určen pro v94.428. Výsledný strom souborů po překrytí patche je podle cest a SHA‑256 stejný jako FULL v94.429.

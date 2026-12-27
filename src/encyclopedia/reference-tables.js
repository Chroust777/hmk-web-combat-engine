// Reference data for the encyclopedia. It does not import the wizard or rules engine.
export const AGE = [
  ['Young', '01–35', '20–29 let', 'Sinái a Sidhé jsou Young (100–299 let). Malákta jsou obvykle Young.'],
  ['Mature', '36–85', '30–49 let', 'Kúzhai jsou Mature (75–125 let). U Malákta je Mature výjimečné.'],
  ['Old', '86–100', '50–69 let', 'Ænarin mají horní hranici Old o 20 let vyšší. Malákta nemají Old.'],
];

export const SUNSIGNS = [
  ['Ùlándus','4. Núzyæl – 3. Peónu','Nature 3, Social 1, Craft 1'],
  ['Arálius','4. Peónu – 2. Kelén','Nature 2, Craft 2'],
  ['Fenéri','3. Kelén – 3. Nólus','Craft 3, Nature 1, Combat 1'],
  ['Áhnù','4. Nólus – 4. Laránè','Craft 2, Combat 2'],
  ['Angberélius','5. Laránè – 6. Ágrazhâr','Combat 3, Craft 1, Physical 1'],
  ['Nadái','7. Ágrazhâr – 5. Azúra','Combat 2, Physical 2'],
  ['Hîrin','6. Azúra – 4. Halánè','Physical 3, Combat 1, Lore 1'],
  ['Táræl','5. Halánè – 3. Savôr','Physical 2, Lore 2'],
  ['Tai','4. Savôr – 2. Ilvín','Lore 3, Physical 1, Social 1'],
  ['Skôrus','3. Ilvín – 2. Návek','Lore 2, Social 2'],
  ['Masâra','3. Návek – 1. Morgát','Social 3, Lore 1, Nature 1'],
  ['Ládo','2. Morgát – 3. Núzyæl','Social 2, Nature 2'],
];

export const MASTERY_BOOSTS = [
  ['39 a méně','+10'],['40–44','+9'],['45–49','+8'],['50–59','+7'],
  ['60–69','+6'],['70–79','+5'],['80–99','+4'],['100 a více','+3'],
];

export const FATE_ML = [
  ['4–5','35','14–15','60'],['6–7','40','16–17','65'],['8–9','45','18–19','70'],
  ['10–11','50','20–21','75'],['12–13','55','22–23','80'],
];

export const TERRAIN = [
  ['Rovina',[
    ['Dlážděná silnice',5,10,5,5,'—'],
    ['Nedlážděná silnice',5,9,5,4,'—'],
    ['Venkovská cesta',5,9,4,3,'1 při trvalých srážkách'],
    ['Stezka v divočině',5,8,3,2,'1 při trvalých srážkách'],
    ['Pole a traviny',4,6,2,1,1],
    ['Řídký smíšený les',4,6,2,1,1],
    ['Vřesoviště',4,6,'0,5','0,5',1],
    ['Jehličnatý les',4,5,1,'0,5',1],
    ['Smíšený les',3,4,'0,5','0,5',1],
    ['Duny',3,4,'0,5','0,5',2],
    ['Mokřady',1,1,'—','—',2],
  ]],
  ['Členitá a kopcovitá krajina',[
    ['Dlážděná silnice',4,9,4,4,'—'],
    ['Nedlážděná silnice',4,8,4,3,'—'],
    ['Venkovská cesta',4,7,2,1,'1 při trvalých srážkách'],
    ['Stezka v divočině',4,6,1,'0,5','1 při trvalých srážkách'],
    ['Pole a traviny',3,5,1,'0,5',1],
    ['Řídký smíšený les',3,5,1,'0,5',1],
    ['Vřesoviště',3,5,'0,5','0,5',1],
    ['Jehličnatý les',3,3,'0,5','—',1],
    ['Smíšený les',2,2,'0,5','—',1],
  ]],
  ['Hory',[
    ['Dlážděná silnice',3,6,3,2,'—'],
    ['Nedlážděná silnice',3,6,2,1,'—'],
    ['Venkovská cesta',3,5,1,'0,5','1 při trvalých srážkách'],
    ['Stezka v divočině',3,4,'0,5',0,'1 při trvalých srážkách'],
    ['Řídký chladný les',2,4,0,0,1],
    ['Horská vegetace',2,4,0,0,1],
    ['Jehličnatý les',2,2,0,0,1],
    ['Led, sníh nebo suť',1,2,0,0,1],
    ['Smíšený les',1,1,0,0,1],
  ]],
];

export const FORAGE_SEASONS = [
  ['Horská vegetace','Slabé','Přijatelné','Slabé','Stopové'],
  ['Pole a pastviny','Přijatelné','Dobré','Výborné','Slabé'],
  ['Poušť','Slabé','Stopové','Stopové','Stopové'],
  ['Traviny a vřesoviště','Slabé','Přijatelné','Přijatelné','Slabé'],
  ['Led, sníh nebo suť','Stopové','Slabé','Stopové','Stopové'],
  ['Smíšený les','Přijatelné','Dobré','Průměrné','Slabé'],
  ['Řídký smíšený nebo chladný les','Přijatelné','Průměrné','Průměrné','Slabé'],
  ['Jehličnatý les','Přijatelné','Průměrné','Přijatelné','Slabé'],
  ['Mokřady','Podle převažujícího okolí','Podle okolí','Podle okolí','Podle okolí'],
];

export const FORAGE_RESULTS = [
  ['1–2','—','—','—',0,1,1],
  ['3–4','—','—',0,0,1,1],
  ['5–7','—',0,1,1,1,2],
  ['8–9',0,1,1,2,2,3],
  ['10',1,2,2,3,3,4],
];

export const TRACKING = [
  ['2 a méně','Stopu v tomto intervalu nelze sledovat.'],
  ['3–4','Úspěšné Awareness dovolí sledovat stopu náročnosti 1.'],
  ['5–9+','Výsledek 1–5 hvězd dovolí sledovat stopu se stejnou nebo nižší náročností. Hvězdy lze použít i ke ztížení vlastní stopy.'],
  ['CF','Družina získá jeden bezplatný Bearing pro následující hlídku.'],
];

export const TRAVEL_FATIGUE = [
  ['Pochod pěšky','+5 weariness za 4 h, úspěch v END SR přírůstek sníží o 5.'],
  ['Jízda na zvířeti či vedení vozu','+5 weariness za 4 h, +2 k cíli END SR.'],
  ['Ignorované Loaded','Pěšky +10 weariness za každých plných 10 ENC, při vedení zvířat za každých plných 20 ENC.'],
  ['Double Time','Pěšky +10 weariness za hodinu, při vedení zvířat +5. Hodinový úspěch v END SR snižuje přírůstek o 5.'],
  ['Odpočinek','Po 4 h −5 weariness, nejvýše jednou během 24 h.'],
  ['Spánek','Po 8 h −15 weariness, nejvýše jednou během 24 h.'],
];

export const BLEEDING = [
  ['CF','Krvácení trvá, po kontrole lze znovu zkusit zastavit krvácení.','+3 BP'],
  ['F','Jako CF, stejný léčitel má při příštím Staunch na téže ráně +10 EML.','+2 BP'],
  ['S','Rána přestane krvácet po jednom posledním hodu na ztrátu krve.','+1 BP'],
  ['CS','Rána přestane krvácet okamžitě.','0 BP'],
];

export const HLTH_TREATMENT = [
  ['Cauterisation','5 min','+30 EML k zastavení krvácení, potom vyšší riziko infekce rány.'],
  ['Clean & Dress','5 min za IL','Voda a obvaz. Vážné sečné a bodné rány vyžadují i jehlu a nit.'],
  ['Compress','15 min','Chladný mokrý obklad, při použití zmrazeného obkladu +10 EML.'],
  ['Extraction','30 min','Předepsaný nástroj na šípy a šipky. U G rány F nebo CF vyvolá krvácení.'],
  ['Set & Splint','15 min','U jednoduché zlomeniny je potřeba dlaha nebo její použitelná náhrada.'],
  ['Staunch','5 min','Zahrnuje Clean & Dress. Škrtidlo na krvácející končetině přidá +20 EML.'],
  ['Surgery','30 min','Chirurgické nástroje. F nebo CF způsobí nový Bleeder.'],
  ['Warming','2 h','Pozvolné zahřátí postiženého.'],
];

export const COLD = [
  ['Sucho',5,'4 h','—'],['Déšť a vlhko',4,'4 h','—'],
  ['Chladná voda',4,'2 h',5],['Studená voda',3,'1 h',6],
  ['Ledová voda',2,'30 min',7],
];

export const ALCHEMY_WORKSHOP = [
  ['10–12',1],['13–16',2],['17–19',3],['20–29',4],['30+',5],
];

export const ALCHEMY_PREPARATION = [
  ['SV 2 a méně','Příprava selže a případný další pokus začíná od začátku.'],
  ['SV 3–4','Hotová dávka má AS 6.'],
  ['SV 5–9+','Za každou hvězdu 1d10 proti kvalitě dílny (1–5). Každý úspěch zvýší AS o 1.'],
  ['CF','Poslední den ověř Will SR. Při selhání nastane Alchemical Dissolution a dávka se zničí.'],
];

export const IMBIBING = [
  ['CF','−2','Projeví se vedlejší účinky všech aktivních elixírů včetně právě požitého.'],
  ['F','−1','Podle popisu elixíru.'],
  ['S','0','Podle popisu elixíru.'],
  ['CS','+1','Podle popisu elixíru.'],
];

export const PROJECT_PROCEDURES = [
  ['Animalcraft · výcvik','6 měsíců, asi 1 h denně','Animalcraft SV', 'Odečti 1 SV za starší zvíře a 1 SV za divoké. Za každou hvězdu házej d10 proti Reasoning zvířete. Úspěch přidá Mastery Boost, celkový strop je polovina Creativity zaokrouhlená nahoru. CF prodlouží výcvik o d3 měsíce.', '65'],
  ['Brewing · jedna várka','5 gal. O dobách práce a zrání rozhoduje nápoj.','Brewing SV','Výsledný SV určuje kvalitu. U vína házej za každou hvězdu d10 proti kvalitě dílny. Za každý úspěch přidej 5 d k ceně várky.', '66'],
  ['Ceramics · keramika','Po vytvarování 1 den na každých 6 d prodejní ceny. Materiál stojí 3 d za den.','Ceramics SV','Sušení, výpal a glazování lze dělat u více kusů souběžně. Kvalitu urči samostatně pro každý výrobek.', '66'],
  ['Herblore · skladování','Přirozený úbytek účinnosti o stupeň za 2d6 dní','Herblore SV', 'Pro byliny uložené v suché temné dílně používej dobu 30 + 10 × SV dní na jeden stupeň. Při ztrátě stupně Mild bylinu už nelze použít na lektvar.', '74'],
  ['Herblore · příprava lektvaru','Přibližně 10 min. Lze připravit až polovinu Indexu dávek stejného typu i síly najednou.','Herblore SV', 'Účinek určuje recept. Hotový nepoužitý lektvar vydrží d6 + Index výrobce dní. Buď se požije, nebo se aplikuje na postižené místo podle receptu.', '74–75'],
  ['Shipwright · stavba lodě','Počítej v pracovních měsících po 24 dnech. Základ určuje plavidlo.','Shipwright SV s Woodworking', 'Vezmi Shipwright stavitele a vypočti Secondary Modifier z průměru Woodworking pracovníků. Cizí stavební styl má postih −40, u stavitelů z Palíthanè a Tríerzònu −20.', '84'],
];

export const BREWING = [
  ['Ale','2 d','20 h','2d2 dní','8 d'],
  ['Mead','10 d','10 h','24 + 6d6 dní','15 d'],
  ['Spirits','92 d','20 h','4 + 2d2 dní','120 d'],
  ['Wine','18 d','30 h','76 + 4d10 dní','20 d'],
];

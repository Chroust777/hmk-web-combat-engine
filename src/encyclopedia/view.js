import {PRINTED_ARMOUR_SUITS_P113_116} from '../rules/armour-suit-printed.js';
import {CRAFT_WORK_600} from '../integration/hmk-skill-crafts-600.js';
import {TIMED_CRAFT_ITEMS_599, printedCraftMaterialCost, timedSkillBaseMinutes591} from '../integration/hmk-skill-timed-work-591.js';
import {MELEE_REFERENCE, THROWN_REFERENCE, SHIELD_REFERENCE, RANGED_REFERENCE, MATERIAL_REFERENCE, ARTICLE_REFERENCE} from './gear-reference.js';
import {TREATMENT_OUTCOMES} from './treatment-reference.js';
import {CREATION_ANCHORS, CREATION_REFERENCE} from './creation-reference.js';
import {SKILL_INDEX, SPECIALIZATIONS} from './skill-index.js';
import {SKILL_NOTES, OPPOSITION} from './skill-notes.js';
import {CREATION, DEVELOPMENT, TEST_TYPES, TRAVEL_STEPS, TRAVEL_MODES, TRAVEL_BRANCHES, HEALTH, PROJECTS} from './chapters.js';
import {
  AGE, SUNSIGNS, MASTERY_BOOSTS, FATE_ML, TERRAIN, FORAGE_SEASONS, FORAGE_RESULTS,
  TRACKING, TRAVEL_FATIGUE, BLEEDING, HLTH_TREATMENT, COLD, ALCHEMY_WORKSHOP,
  ALCHEMY_PREPARATION, IMBIBING, PROJECT_PROCEDURES, BREWING,
} from './reference-tables.js';

const GROUPS = {
  Social:'Společenské', Lore:'Znalostní', Physical:'Tělesné', Nature:'Přírodní',
  Craft:'Řemesla', Esoterica:'Esoterika', Combat:'Bojové dovednosti', Attribute:'Atributy',
};
const INDEX = [
  ...SKILL_INDEX,
  ['Attribute','Eloquence','elo'], ['Attribute','Perception','per'], ['Attribute','Will','wil'],
].sort((a,b)=>a[1].localeCompare(b[1],'cs'));
const NOTES = {
  ...SKILL_NOTES,
  Eloquence:['40, 61','Atribut výřečnosti. Používá se přímo při některých mluvených projevech a jako základ několika společenských dovedností.'],
};
const CHAPTERS = [
  ['postava','Tvorba postavy',CREATION.map(([,label], index)=>[CREATION_ANCHORS[index],label])],
  ['skilly','Dovednosti a protihody',[['skupiny','Skupiny a základy'],['protikatalog','Katalog protihodů'],['specializace','Specializace a odvozené dovednosti']]],
  ['testy','Skill Checky',[['eml','ML, EML a asistence'],['opposed','Protihody a remízy'],['sv','Success Value'],['secondary','Secondary Mastery'],['rovnovaha','Rovnováha a gymnastika'],['lezeni','Lezení a pád'],['plavani','Plavání'],['rybolov','Rybolov'],['skok','Skok a dosah'],['fate','Fate']]],
  ['cesty','Cestování',[['cestovni-role','Doprava a role'],['pocasi','Počasí'],['predpoved','Předpověď a vítr'],['mody','Hvězdy a režimy'],['teren','Rychlost v terénu'],['cestovni-vetve','Činnosti a následky'],['foraging','Foraging a stopy'],['pasti','Pasti a výnos'],['cerstvost','Kažení a konzervace'],['unava','Únava a zotavení'],['setkani','Setkání a Surprise'],['vzdalenost','Vzdálenost setkání']]],
  ['zdravi','Zdraví & Expozice',[['shock','Shock a reakce'],['lecba','Ošetření'],['krvaceni','Krvácení'],['infekce','Infekce a trvalé následky'],['expozice','Expozice a zásoby'],['kuze','Omrzliny a spálení'],['nemoci','Nemoci a průběh']]],
  ['vystroj','Výstroj',[['zbrane','Zbraně'],['strelne','Střelné zbraně'],['stity','Štíty'],['zbroje','Zbroje a vrstvy'],['komplety','Komplety zbrojí'],['preprava','Doprava a nosnost']]],
  ['obory','Obory a projekty',[['vyroba','Výrobní postupy'],['dilny','Dílny a výrobky'],['predani','Předání výrobku'],['kvalita-dilny','Kvalita dílny'],['zamky','Lockcraft'],['plavidla','Shipwright'],['psani','Psaní a díla'],['elixiry','Příprava elixíru']]],
];

const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc = value => String(value).replace(/[&<>"']/g, character=>escapes[character]);
const id = key => 'hmk-encyklopedie-'+key;
const link = (key,label) => `<a href="#${id(key)}">${esc(label)}</a>`;
const heading = (key,label) => `<h3 id="${id(key)}" tabindex="-1">${esc(label)}</h3>`;
const source = pages => `<small class="hmk-ency-source">HMK ${esc(pages)}</small>`;

function table(label, columns, rows) {
  const scrollRegion = columns.length >= 4 ? ` tabindex="0" role="region" aria-label="${esc(label)}"` : '';
  return `<div class="hmk-ency-table-wrap"${scrollRegion}><table class="hmk-ency-table">
    <caption>${esc(label)}</caption><thead><tr>${columns.map(name=>`<th scope="col">${esc(name)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${esc(name)}</th>${cells.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
function referenceList(rows) {
  return `<dl class="hmk-ency-defs">${rows.map(([name,detail,pages])=>
    `<div><dt>${esc(name)}</dt><dd>${esc(detail)}${pages?source(pages):''}</dd></div>`).join('')}</dl>`;
}

function creation() {
  const extra = {
    vek: table('Věkové skupiny · HMK 21', ['Skupina','d100','Běžný lidský věk','Výjimky'], AGE),
    znameni: table('Znamení a rozvojové body · HMK 22–23', ['Znamení','Narozeniny','DP podle skupiny'], SUNSIGNS),
    atributy: table('Hody na atributy · HMK 38–39', ['Atributy a věk','PC','NPC'],[
      ['Tělesné · Young','5d6, odlož dvě nejnižší','4d6, odlož nejnižší'],
      ['Tělesné · Mature','4d6, odlož nejnižší','3d6'],
      ['Tělesné · Old','3d6','4d6, odlož nejvyšší'],
      ['Duševní','4d6, odlož nejnižší','3d6'],
    ]),
    rozvoj: table('Etapy rozdělování DP · HMK 45–49', ['Etapa','Co se započítává'], DEVELOPMENT)+
      table('Mastery Boost podle současného ML · HMK 46', ['ML před navýšením','Navýšení'], MASTERY_BOOSTS)+
      `<p>Skill Base je průměr dvou atributů. Při půlbodu zaokrouhli k prvnímu atributu. Hodnoty 13 a 10 dávají SB 12, v opačném pořadí SB 11. Při SB 14 a SM 5 je ML 70. Dva další body dají dva bonusy po +5 a ML 80, další bonus se už počítá z ML 80 a je +4. ${source('45–47')}</p>`,
    majetek: table('Počet vlastních kostek Wealth · HMK 51', ['Věk či původ','Počet před výhodou PC'], [
      ['Young',1],['Mature',2],['Old / Kúzhai / Sinái / Sidhé',3],
    ]),
    mysteries: table('Běžné Fate Roll ML při tvorbě PC · HMK 53', ['AUR','Fate ML','AUR','Fate ML'], FATE_ML),
  };
  return `<p>Čtrnáct kroků tvorby od původu k deníku. V popisu každého kroku najdeš způsob volby nebo hodu a jeho dopad na další rozhodnutí.</p>
    ${CREATION.map(([name,label,,pages], index)=>{
      const key = CREATION_ANCHORS[index];
      const {text, tables=[], example} = CREATION_REFERENCE[key];
      return `<div class="hmk-ency-creation-step">
        ${heading(key,`${index+1}. ${label}`)}
        <p class="hmk-ency-term">${esc(name)} ${source(pages)}</p>
        ${text.map(paragraph=>`<p>${esc(paragraph)}</p>`).join('')}
        ${extra[key]??''}
        ${tables.map(({caption,columns,rows})=>table(caption,columns,rows)).join('')}
        ${example?`<p><strong>Příklad.</strong> ${esc(example)}</p>`:''}
      </div>`;
    }).join('')}`;
}

function oppositionText(name) {
  const relevant = OPPOSITION.filter(entry=>entry.skills.includes(name)||entry.variants?.includes(name));
  if(!relevant.length)return '<p>Protihod se řídí konkrétní činností. GM při přímém odporu určí, jak protistrana působí proti záměru postavy.</p>';
  return `<ul>${relevant.map(({skills,situation,why,page,separate,reference})=>{
    const opponent = skills[0]===name?skills[1]:skills[0];
    const label = separate?'Srovnání podle postupu':reference?'Příklad z obecného pravidla':opponent;
    const prefix = label===opponent?'':opponent+' · ';
    return `<li><strong>${esc(label)}</strong> <span class="hmk-ency-term">${esc(prefix+situation)}</span><br>${esc(why)} ${source(page)}</li>`;
  }).join('')}</ul>`;
}

function skills() {
  const columns = ['Dovednost','Základ a použití','Protihod a důvod'];
  return `
    <p>Dovednost vybírej podle toho, jak postava jedná. Ledacos se dá vyřešit více způsoby. Lež může být Guile, věcná argumentace Discourse a převlek Theatrics. Pokud druhá strana aktivně odporuje, vyber protihod podle skutečné obrany a ${link('opposed','pravidla pro porovnání hodů')}.</p>
    ${heading('skupiny','Skupiny, Skill Base a výchozí SM')}
    ${table('Počet základních dovedností podle skupiny · HMK 46', ['Skupina','Počet','Příklad'], [
      ['Lore',14,'Physician'],['Social',8,'Discourse'],['Nature',10,'Tracking'],['Physical',9,'Awareness'],
      ['Combat',5,'Initiative'],['Craft',14,'Woodworking'],['Esoterica',9,'Spirit'],
    ])}
    <p>Katalog uvádí dvojici atributů vždy v pravidlovém pořadí. Při půlbodu zaokrouhli k prvnímu atributu. SM určuje násobek SB. Například SB 12 se SM 3 dává ML 36. Výchozí SM 0 se otevírá přidělením DP nebo jiným doloženým výcvikem. Mez výcviku je SB × 7. ${source('45–46, 60, 413')}</p>
    ${heading('protikatalog','Katalog dovedností a protihodů')}
    <p>Tabulka rozlišuje přímé protihody z konkrétních pravidel, obecné příklady a srovnání v samostatných postupech. V obecné situaci rozhoduje skutečná obrana, například všímavost, aktivní pátrání nebo vzdor. ${source('61, 93, 138, 147, 150')}</p>
    <div class="hmk-ency-filters">
      <label>Najít dovednost nebo protihod <input type="search" data-ency-search placeholder="Např. Stealth, převlek nebo Physician" autocomplete="off"></label>
      <label>Skupina <select data-ency-group><option value="">Všechny skupiny</option>${Object.entries(GROUPS).map(([key,title])=>
        `<option value="${key}">${esc(title)}</option>`).join('')}</select></label>
    </div>
    <p class="hmk-ency-count" role="status" data-ency-count>Zobrazeno ${INDEX.length} řádků.</p>
    <div class="hmk-ency-table-wrap"><table class="hmk-ency-table hmk-ency-skills" role="table">
      <caption>Katalog dovedností a doložených protihodů</caption>
      <thead role="rowgroup"><tr role="row">${columns.map(name=>`<th scope="col" role="columnheader">${esc(name)}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${INDEX.map(([group,name,primary,second,sm])=>{
        const [pages,note]=NOTES[name];
        const basis=second?`${primary.toUpperCase()} + ${second.toUpperCase()} · ${sm===null?'odvozená dovednost':'výchozí SM '+sm}`:`atribut ${primary.toUpperCase()}`;
        return `<tr role="row" data-ency-skill="${group}"><th scope="row" role="rowheader">${esc(name)}<small>${GROUPS[group]}</small></th>
          <td role="cell"><span class="hmk-ency-cell-label">Základ a použití</span><strong>${esc(basis)}</strong><p>${esc(note)} ${source(pages)}</p></td>
          <td role="cell"><span class="hmk-ency-cell-label">Protihod a důvod</span>${oppositionText(name)}</td></tr>`;
      }).join('')}</tbody>
    </table></div>
    ${heading('specializace','Specializace a odvozené dovednosti')}
    ${table('Rozvoj odvozených dovedností · HMK 49, 57, 82, 93', ['Dovednost','Odkud bere rozvoj','Vlastní SB'], [
      ['Shock','Initiative','STR a END'],['Dodge','Melee','AGL a PER'],
      ['Sight','Awareness při režimu samostatných smyslů','EYE a WIL'],
      ['Sound','Awareness při režimu samostatných smyslů','HRG a WIL'],
      ['Odour','Awareness při režimu samostatných smyslů','SML a WIL'],
    ])}
    <p><strong>Specializace.</strong> Language, Script a Ritual mají samostatné ML pro každý jazyk, každé písmo a každou víru. Talent se zaznamenává po konkrétní schopnosti. V režimu rozdělených smyslů mají Sight, Sound a Odour společný rozvoj z Awareness a vlastní atributové základy. Shock přebírá vývoj Initiative a Dodge vývoj Melee. ${source('47–49, 57, 82, 93')}</p>
    ${Object.entries(SPECIALIZATIONS).map(([name,names])=>
      `<details class="hmk-ency-details"><summary>${esc(name)} · příklady specializací v aplikaci</summary><p>${esc(names.join(', '))}</p></details>`).join('')}
  `;
}

function tests() {
  return `
    <p><strong>ML</strong> vyjadřuje výcvik postavy. <strong>EML</strong> je cílová hodnota po započtení okolností. U většiny d100 testů je EML mezi 5 a 95. <strong>Index</strong> je ML dělené 10 a zaokrouhlené dolů. Například ML 67 má Index 6 i tehdy, když se hází proti EML 57. ${source('60–62')}</p>
    ${heading('eml','Základní ML, EML a pomocníci')}
    ${table('Výpočet cíle d100 · HMK 60–62', ['Krok','Použití'], [
      ['ML','Vezmi úroveň vlastní dovednosti. U testu atributu je ML obvykle atribut × 5.'],
      ['EML před omezením','Přičti doložené bonusy, postihy, povinné Secondary Modifiers a způsobilou asistenci.'],
      ['Běžné EML','Při výsledku pod 5 použij 5, nad 95 použij 95. Konkrétní pravidlo může určit výjimku.'],
      ['Asistence','Každý způsobilý pomocník má alespoň polovinu ML hlavní postavy a přispívá svým Indexem. Celkem nejvýše +10 EML.'],
      ['Výchozí Index','Po úpravách si ponech Index původního ML pro určení SV.'],
    ])}
    <p>Příklad. Tracking ML 72 a pomocníci s ML 43 a 16. Započítá se pouze ML 43, které dává +4. EML před jinými úpravami je 76 a základ SV má stále Index 7.</p>
    ${table('Jaký hod vybrat', ['Druh testu','Vyhodnocení','Kdy se používá'], TEST_TYPES)}
    ${table('Stupně výsledku d100', ['Výsledek','Podmínka','Úprava pro SV'],[
      ['CF · kritický neúspěch','Nad EML, končí 5 nebo 0','−2'],
      ['F · neúspěch','Nad EML, jiná číslice','−1'],
      ['S · úspěch','Na EML nebo pod ní, jiná číslice','0'],
      ['CS · kritický úspěch','Na EML nebo pod ní, končí 5 nebo 0','+1'],
    ])}
    ${heading('opposed','Protihody a remízy')}
    <ol><li>Urči, podle čeho se má protistrana ubránit. V ${link('skilly','katalogu dovedností')} najdeš doložené případy.</li>
    <li>Každé straně spočítej vlastní EML. Obě provedou svůj d100.</li>
    <li>Běžně vítězí strana, která uspěla a má vyšší stupeň. Každý rozdíl stupně přidává jednu hvězdu vítězství. S proti CF znamená dvě hvězdy.</li>
    <li>Remíza běžně přináší nula hvězd. Pokud postup vyžaduje rozsouzení stejného úspěchu, rozhodne vyšší skutečný d100, pak vyšší ML a nakonec vyšší d10. Persuasion na str. 138 má výslovně rozsouzení i při shodě neúspěchů.</li></ol>
    ${table('Přímé protihody při Persuasion · HMK 138', ['Záměr','Dovednost','Protihod','Důvod'], [
      ['Svádění','Charm','Will','Cíl odolává přesvědčování přes emoce.'],
      ['Příkaz','Command','Will','Cíl odolává autoritě.'],
      ['Zastrašování','Command','Initiative','Cíl se snaží zachovat pohotovost pod tlakem.'],
      ['Spor o argumenty','Discourse','Discourse','Obě strany prosazují argumenty.'],
      ['Lež nebo bluf','Guile','Intrigue','Cíl zkoumá rozpory a motivaci.'],
      ['Hraná role','Theatrics','Intrigue','Cíl posuzuje, jestli role odpovídá záměru a situaci.'],
      ['Převlek či napodobení','Theatrics','Awareness','Cíl může postřehnout nesrovnalost ve vjemu.'],
    ])}
    <p>U Persuasion rozsuď i shodné neúspěchy. Při důležité znalosti jazyka může GM použít −10 za každý chybějící stupeň plynulosti. Omezený má Index 0–2, základní 3–5, pokročilý 6–7 a nejvyšší 8+. ${source('138')}</p>
    <p>Příklad. Guile s hodem 37 proti EML 62 dosáhne S. Intrigue s hodem 45 proti EML 48 dosáhne CS. Protistrana lež odhalí s náskokem jednoho stupně. ${source('61, 138')}</p>
    ${heading('sv','Success Value a Secondary Mastery')}
    <p>Postava s ML 67 a EML 57 hodí 40. Vyjde CS, proto je SV 6 + 1 = 7. Podle obecné tabulky SV jde o tři hvězdy. U některých činností se stejný výsledek čte z vlastní tabulky a CF může současně vyvolat zvláštní následek.</p>
    ${table('Obecná stupnice SV', ['SV','Výsledek'],[
      ['0 a méně','Bez použitelného výsledku'],['1–2','Omezený nebo vadný výsledek'],
      ['3–4','Běžný výsledek'],['5','1 hvězda navíc'],['6','2 hvězdy navíc'],['7','3 hvězdy navíc'],['8','4 hvězdy navíc'],['9 a více','5 hvězd navíc'],
    ])}
    ${heading('secondary','Secondary Modifier a Secondary Roll')}
    ${table('Sekundární odbornost · HMK 62', ['Typ','Při dostupném ML','Při chybějícím ML'], [
      ['Povinný Secondary Modifier','(Index − 5) × 5 ke skutečnému EML primárního d100','Hlavní test je blokovaný, dokud není požadovaný zdroj doložen.'],
      ['Secondary Roll','d10 ≤ TN. TN obvykle odpovídá Indexu a může mít vlastní úpravu. Bez kritických výsledků.','Primární d100 lze provést. Vyžadované vyhodnocení d10 má neúspěch.'],
      ['Proxy Secondary Modifier','Pokud to postup dovoluje, použij Index odborníka či domluvenou evidenci vyrobeného dílu.','Zvol přípustný zdroj podle konkrétního postupu.'],
    ])}
    <p>TN 0 a méně vždy selže, TN 10 a více vždy uspěje. EML hlavní dovednosti nemění Index používaný pro TN. ${source('62')}</p>
    <p>Secondary Modifier se počítá po pěti bodech od Indexu 5. Index 3 dává −10, Index 5 dává 0 a Index 7 dává +10. Předepsaný Secondary Modifier může v některých řemeslech dodat spolupracující odborník nebo doložený výrobek. Asistence při hlavní dovednosti je jiná možnost. Pomocník potřebuje alespoň polovinu ML hlavní postavy a přidá svůj Index. Celkový bonus asistence má strop +10. ${source('60–62')}</p>
    ${table('Secondary Modifier · HMK 62', ['Index','Úprava hlavní EML'],
      [...Array.from({length:11}, (_, index)=>[index, new Intl.NumberFormat('cs', {signDisplay:'exceptZero'}).format((index - 5) * 5)]),['Každý další Index nad 10','dalších +5']])}
    ${heading('rovnovaha','Balance a Gymnastics')}
    <p>Balance je test SV pro přesun po úzké cestě. Pro cestu širokou nejvýše 3 palce použij Acrobatics a odečti 1 SV za každý palec pod 4. Pro šířku 4–6 palců lze použít Agility SV bez této úpravy. Keeper’s Ledger používá celé palce. ${source('64')}</p>
    ${table('Balance · posun podle upraveného SV · HMK 64', ['Upravené SV','Pohyb'],[
      ['2 a méně','Žádný pohyb.'],['3–4','Úspěšný Will d100 dá 1 hvězdu, jinak žádný pohyb.'],
      [5,'1 ★ · 5 ft'],[6,'2 ★ · 10 ft'],[7,'3 ★ · 15 ft'],[8,'4 ★ · 20 ft'],['9 a více','5 ★ · 25 ft'],
    ])}
    <p>Pohyb nesmí překročit Half Move, tedy polovinu účinného Move zaokrouhlenou dolů na násobek 5 ft. Při původním SV 9 a šířce 3 palce vyjde SV 8 a 20 ft. Při účinném Move 35 ft je v tomto příkladu strop 15 ft. ${source('64, 160')}</p>
    ${table('Balance CF · následný Agility Test · HMK 64', ['Agility','Následek'],[
      ['CF nebo F','Postava padá. Případný dopad řeší pravidla pádu.'],
      ['S','Následující tah je bez pohybu, postava obnovuje rovnováhu.'],['CS','Žádný dodatečný následek.'],
    ])}
    <p>Počet hvězd při několikaminutovém gymnastickém vystoupení určuje jeho kvalitu. V pětisekundovém tahu při pohybu je přemet nebo salto samostatný Acrobatics Test s výsledkem podle tabulky. ${source('64, 68')}</p>
    ${table('Gymnastics · manévr během pohybu · HMK 64', ['Výsledek','Následek'],[
      ['CF','Manévr selže a postava spadne na zem (Prone).'],
      ['F','Manévr selže. Strength při S/CS udrží postavu na nohou.'],
      ['S','Manévr uspěje jako Difficult Movement.'],['CS','Manévr uspěje jako běžný pohyb.'],
    ])}
    ${heading('lezeni','Specializované testy lezení a pádu')}
    ${table('Snadný výstup · HMK 67', ['Climbing d100','Co následuje'], [
      ['CF','Výstup selže po 1 kole. Proveď Stumble Roll.'],
      ['F','Zvol neúspěch po 1 turnu, nebo zkus po 1 kole uspět testem Strength.'],
      ['S','Výstup uspěje jako Difficult Movement, nejvýše za polovinu Move.'],
      ['CS','Výstup uspěje, nejvýše za polovinu Move.'],
    ])}
    ${table('Náročný výstup · Climbing (Endurance SR) každou minutu · HMK 67', ['Podmínky','Minimální SV'], [
      ['Sklon 20° až pod 40°','SV 2 nebo méně podle okolností.'],
      ['Sklon 40° až pod 60°','SV 3–4.'],
      ['Sklon od 60°, velké a četné úchyty','SV 5.'],
      ['Sklon od 60°, drobné nebo řídké úchyty','SV 6.'],
      ['Sklon od 60°, občasné převisy','SV 7.'],
      ['Sklon od 60°, časté převisy','SV 8.'],
      ['Sklon od 60°, bez úchytů','SV 9+, vyžaduje pomůcky.'],
    ])}
    <p>Při dosažení potřebného SV urazí lezec 30 ft za minutu, za každý bod navíc dalších 30 ft. Za každý test přičti Windedness podle PF. Úspěšný Endurance SR sníží přírůstek o 5. CF vyžaduje Fumble (CF 0) nebo Stumble (CF 5). Pokud tento hod selže, lezec padá. ${source('67')}</p>
    <p>Osazení skob zabere 10 minut na 30 ft a končí testem Survival (Climbing) SV. Každá získaná hvězda přidá dalším lezcům +1 SV v tomto úseku. Pomocné lano přidá +2 SV. Při šplhu po samotném laně použij Strength (Climbing) SV a potřebuješ SV 4 s uzly nebo SV 6 bez nich. ${source('67')}</p>
    ${table('Nečekaný pád z více než 5 ft · úpravy Blunt Impact · HMK 67', ['Vzdálenost','Úprava d10','Povrch','Úprava d10'], [
      ['6–10 ft','−2','Voda hluboká alespoň 6 ft','−16'],
      ['11–20 ft','+2','Bláto nebo bažina','−12'],
      ['21–30 ft','+4','Seno nebo sníh','−8'],
      ['31–40 ft','+8','Tráva nebo hlína','−4'],
      ['41–50 ft','+12','Dlažba','−2'],
      ['Každých dalších započatých 10 ft','+4','Skála','0'],
    ])}
    ${table('Test při nečekaném pádu · úprava Impact podle výsledku', ['Technika','CF','F','S','CS'], [
      ['Jumping','+4 a další zásah',0,'−2','−4'],
      ['Acrobatics','+2 a další zásah',0,'−4','−6'],
      ['Swimming · dopad do vody','+4',0,'−2','−4'],
    ])}
    <p>U výstupu na strmém svahu výsledek S nebo CS v testu při pádu zruší Impact. Po F nebo CF jej sniž na polovinu. Velmi strmý svah Impact půlí při každém výsledku. Poté odečti skutečnou Blunt AV lokace a případný následek urči podle pravidel zranění. Úmyslný skok má vlastní modifikátory. ${source('67, 167–168')}</p>
    ${heading('plavani','Swimming · vítr, zatížení a únava')}
    <p>Za každou minutu vyhodnoť Swimming SV. Před hodem vynásob základní ENC zbroje a výbavy čtyřmi, přičti případnou zátěž mokrého oděvu a použij úpravu podle Strength. Mokrý Clothing Suit přidá 10 ENC, Heavy Clothing Suit přidá 20. Pokud EML před omezením klesne pod 0, postava se potápí bez hodu. ${source('86')}</p>
    ${table('Úprava SV podle Wind Force · HMK 86', ['Voda a vzdálenost od břehu','WF 0','WF 1','WF 2','WF 3','WF 4'], [
      ['Vnitrozemí nebo kryté pobřeží do 1 league',0,'−1','−2','−3','−4'],
      ['Otevřená voda 1–5 league',0,'−1','−3','−4','−6'],
      ['Otevřená voda 6–19 league',0,'−1','−4','−6','−8'],
      ['Otevřená voda od 20 league',0,'−1','−6','−8','−8'],
    ])}
    ${table('Vzdálenost po úpravě SV · HMK 86', ['Upravené SV','Výsledek za minutu'], [
      ['Pod 0','Potápí se'],[0,'Drží se na hladině'],
      ...[80,100,120,140,160,180,200,230,260,300].map((feet,index)=>[index===9?'10+':index+1,feet+' ft']),
    ])}
    <p>Plný výkon přidává Windedness každou minutu. Při upraveném SV alespoň 1 lze plavat nanejvýš poloviční rychlostí s Weariness jednou za hodinu. Příklad. SV 8 na otevřené vodě 7 league od břehu při WF 3 klesne na SV 2, tedy 100 ft rychle nebo nejvýše 50 ft pomalu. ${source('86, 176')}</p>
    ${heading('rybolov','Fishing · podmínky, technika a výtěžek')}
    <p>Jeden rybářský pokus trvá 4 hodiny. Vyhodnoť Fishing SV a podmínky revíru. GM může podmínky vybrat nebo hodit d100 a při velkém počtu rybářů v malém revíru TN snížit. Každý d10 úlovku porovnej samostatně s výsledným TN. ${source('70–71')}</p>
    ${table('Podmínky rybolovu · HMK 71', ['d100','Podmínky','TN'], [
      ['1–5','Poor',1],['6–25','Fair',3],['26–75','Average',5],['76–95','Good',7],['96–100','Excellent',9],
    ])}
    ${table('Výnos za rybářský pokus · HMK 71', ['Upravené SV','Osobodny z hvězd','d10 úlovku'], [
      ['0 a méně',0,'Žádný'],['1–2',0,'2 d10'],['3–4',0,'4 d10'],
      [5,1,'4 d10'],[6,2,'4 d10'],[7,3,'4 d10'],[8,4,'4 d10'],['9 a více',5,'4 d10'],
    ])}
    <p>Každý úspěšný d10 přidá jeden osoboden jídla. Pokud uspějí všechny čtyři d10, zdvojnásob počet osobodnů z hvězd. Jeden osoboden odpovídá 6 lb celých ryb nebo 3 lb jedlých částí. Například při SV 6 a čtyřech úspěších jsou to 2 × 2 + 4 = 8 osobodnů. ${source('70–71')}</p>
    ${table('Technika a voda · HMK 71', ['Volba','Jak mění test nebo výsledek'], [
      ['Rukama','Fishing (Dexterity), −2 SV.'],
      ['Kopí','Fishing (Melee nebo Dexterity).'],
      ['Síť','Dvojnásobek celkového úlovku.'],
      ['Slaná voda','CS přidá +2 SV místo obvyklé +1.'],
      ['Hluboké vody mimo pobřeží','Dvojnásobek celkového úlovku. Spolu se sítí jde o čtyřnásobek.'],
    ])}
    <p>Po CF následuje test Dexterity (CF 0) nebo Agility (CF 5). F v následném testu znamená ztrátu nebo poškození vybavení. CF v něm znamená náhodnou zasaženou lokaci s Impactem d10 Edge. Při S nebo CS se žádný z těchto následků nepřidá. ${source('71')}</p>
    ${heading('skok','Jumping · vzdálenost a dosah')}
    ${table('Výpočet skoku · HMK 77, 160', ['Způsob','Výpočet ve stopách','Další podmínky'], [
      ['Vodorovně','SV + 5 ft, +1 ft za každých plných 5 ft rozběhu','Pro bonus se počítá nejvýš délka Full Move.'],
      ['Svisle','Výška postavy + polovina SV','Zlomky se zachovávají. Uchopení předmětu může vyžadovat Dexterity.'],
      ['CF','Nejprve Stumble Mishap','Při úspěšném Stumble lze dopočítat skok z původního SV.'],
    ])}
    <p>Rozběh, skok a ostatní přesun se vejdou do povoleného pohybu téhož tahu. Při SV 7, rozběhu 10 ft a zbývajícím pohybu alespoň 14 ft skočí postava 14 ft daleko. Při svislém skoku s výškou 6 ft a SV 3 dosáhne na 7,5 ft, pokud jí zbývá aspoň 1,5 ft pohybu pro výskok. ${source('77, 160–161')}</p>
    <p>Stumble po Jumping CF se testuje před odrazem pomocí Agility nebo osvojeného Acrobatics. Po S či CS pokračuj s původním Jumping SV. Po F nebo CF postava upadne a skok se neprovede. U pádu z více než 5 ft pokračuj podle ${link('lezeni','pravidel pádu')}. ${source('67, 77, 161')}</p>
    ${heading('fate','Fate')}
    ${table('Fate Roll a spotřeba FP · HMK 276', ['Výsledek','Změna původního výsledku','Spotřeba'], [
      ['CF','Žádná','1 FP'],['F','Žádná','0 FP'],['S','+1 stupeň','1 FP'],
      ['CS','+1 stupeň podle volby hráče','0 FP'],['CS','+2 stupně podle volby hráče','1 FP'],
    ])}
    <p>Při shodě stupně vyhrává test zlepšený úspěšným Fate proti nezlepšenému. Fate Roll nezohledňuje únavu, impairment ani běžný Shock; Aural Shock brání osobnímu Fate. U atributu a Healing Rollu je modifikátor znamení nulový. ${source('276')}</p>
    <p>Osobní Fate Roll vyžaduje alespoň 1 Fate Point. Hod CF utratí 1 FP bez změny. F je bez změny. S zlepší výsledek o stupeň za 1 FP. Při CS se výsledek zlepší o jeden stupeň bez ztráty FP nebo o dva za 1 FP. Příslušný d10 SR může při úspěšném Fate přejít na úspěch společně se svým hlavním testem. Samostatný SR, náhodný hod a test zahrnující Aura jsou pro Fate vyloučeny. ${source('276')}</p>
  `;
}

function travel() {
  return `
    <p>Pravidlová sazba pochodu vychází ze čtyřhodinového základu HMK. V Keeper’s Ledgeru se pracuje se skutečnými minutami <strong>časovaného intervalu</strong>. Krajina, počasí a tempo určují způsob přepočtu. Jedna league odpovídá přibližně 4 km. ${source('141, 146')}</p>
    ${table('Devět kroků Trekking Routine', ['Krok','Co určit','HMK'], TRAVEL_STEPS.map(([name,text,pages],index)=>[`${index+1}. ${name}`,text,pages]))}
    ${heading('cestovni-role','Doprava, role a zatížení')}
    ${table('Doprava a zodpovědnost · HMK 141, 145–146', ['Situace','Co doložit','Drover Test'], [
      ['Pěší přesun bez zvířat','Průvodce, skutečné členy a jejich zatížení','—'],
      ['Jízda','Jezdce, vhodné zvíře, výstroj a zatížení','Riding'],
      ['Vedené nebo nákladní zvíře','Vodiče, zvíře a odpovídající výstroj','Animalcraft'],
      ['Kára nebo vůz','Vodiče, vozidlo, způsobilé spřežení, cestující a náklad','Animalcraft'],
    ])}
    <p>Nejpomalejší prostředek určí sazbu skupiny. Zatížení ověř u postav, zvířat i vozidla. Cestující ve vozidle a jeho vodič mají odlišné role. V aplikaci se pasivnímu cestujícímu při běžné jízdě nevyžaduje pohybový END SR. ${source('145–146, 150')}</p>
    ${heading('pocasi','Počasí a návazné zdravotní testy')}
    <p>Urči klima, roční dobu, výšku a suchou poušť. Hoď samostatný d10 na teplotu a srážky. Pro noc se používá tentýž teplotní hod s noční úpravou. Po určení dne se srážkami rozhodne d6 o průběhu srážek v konkrétním úseku. ${source('144')}</p>
    ${table('Úpravy počasí · HMK 144', ['Okolnost','Dopad'], [
      ['Členitá krajina','−1 k teplotě'],['Hory','−2 k teplotě'],['Alpínský terén','−4 k teplotě'],
      ['Suchá poušť v létě','+4 k teplotě'],['Suchá poušť v kterémkoli období','+2 k hodu na srážky'],
      ['Dosažení Cold TN','Chlad při upraveném hodu ≤ TN'],['Dosažení Heat TN','Horko při upraveném hodu ≥ TN'],
      ['Srážky','Při hodu ≤ TN. Za chladu je pod TN sníh, při rovnosti plískanice nebo mrznoucí déšť.'],
    ])}
    ${table('Endurance (Survival) po výskytu rizika · HMK 149', ['Výsledek','Chlad','Horko'], [
      ['CF','Cold Exposure a Frostbite','Heat Exposure HR 4 a Sunburn'],
      ['F','Cold Exposure','Heat Exposure HR 5'],
      ['S','+5 Weariness na čtyřhodinový základ','+10 Weariness na čtyřhodinový základ'],
      ['CS','Bez dodatečné újmy','+5 Weariness na čtyřhodinový základ'],
    ])}
    <p>Vzniklé termíny a léčba pokračují v oddílu ${link('zdravi','Zranění a zdraví')}. ${source('149, 185–186')}</p>
    ${table('Cold a Heat Hazard · HMK 149', ['Podmínka','Běžná kostka','Rodák z horkého klimatu','Kdy házet END (Survival)'], [
      ['Cold · běžné podmínky nebo úkryt','d6','d6','Hod > účinné Cold AV'],
      ['Cold · souvislá plískanice bez úkrytu','d10','d10','Hod > účinné Cold AV'],
      ['Heat · bez odpočinku','d4','d6','Hod ≤ účinné Area AV, základ nejméně 1'],
      ['Heat · klid bez pohybu','d6','d8','Hod ≤ účinné Area AV, základ nejméně 1'],
      ['Heat · odpočinek ve stínu','d10','d12','Hod ≤ účinné Area AV, základ nejméně 1'],
    ])}
    <p>U chladu je základ menší z Area AV a 4. Bedroll, přikrývka nebo plášť přidá 1, těžký bedroll nebo polstrovaný plášť 2, stan 2, mělká jeskyně 3 a oheň svou hodnotu FS. Výstroj a oheň zvyšují AV. d6 při plískanici vyžaduje skutečný úkryt. ${source('149')}</p>
    ${heading('predpoved','Weather Lore · předpověď a regionální vítr')}
    <p>Agriculture nebo Survival předpovídá teplotu, srážky a vítr na příští hlídku. Hoď běžný d100 proti EML. GM určuje skutečné podmínky, které vstupují do pochodu. ${source('64, 85, 144')}</p>
    ${table('Přesnost a doba předpovědi · HMK 64', ['Výsledek','Podrobnost','Doba'],[
      ['CF','Žádný údaj','—'],['F','Neúplná předpověď','4 h'],
      ['S','Obecný popis všech tří vlastností','4 h'],['CS','Konkrétní popis všech tří vlastností','2d3 hlídek po 4 h'],
    ])}
    <p>Keeper’s Ledger při F přijímá jednu nebo dvě vyplněné vlastnosti. Při CS s hody d3 (2) a d3 (3) předpověď pokrývá 5 hlídek, tedy 20 hodin.</p>
    ${table('Síla regionálního větru · HMK 64', ['d100','Wind Force','km/h'],[
      ['1–15','WF 0 · Light','0–8'],['16–55','WF 1 · Moderate','9–24'],
      ['56–84','WF 2 · Strong','25–48'],['85–99','WF 3 · Gale','49–88'],[100,'WF 4 · Storm','Viz poznámka'],
    ])}
    <p>Řádek Storm má v HMK 1.2 u rychlosti uvedeno „≤ 89“, přestože předchozí pásmo končí na 88 km/h. Aplikace určuje WF podle sloupce d100. ${source('64')}</p>
    ${table('Směr, odkud vítr vane · HMK 64', ['d12','Směr'],[
      ['1–2','N · sever'],[3,'NE · severovýchod'],['4–5','SE · jihovýchod'],['6–7','S · jih'],
      ['8–10','SW · jihozápad'],['11–12','NW · severozápad'],
    ])}
    <p>Doba regionálního větru je součet tří d4 v hodinách, tedy 3 až 12 h. Wind Force lze použít i v tabulce pro ${link('plavani','Swimming')}. ${source('64, 86')}</p>
    ${heading('mody','Hvězdy a režimy')}
    ${table('Úpravy Survival SV průvodce · HMK 145', ['Podmínka','Úprava SV'], [
      ['Znalost oblasti','+1'],['Stacionární Foraging v původním hexu','+2'],
      ['Velká skupina','−1 za každých plných 10 členů'],['Noc','−3, až +1 za každý doložený zdroj světla'],
      ['Drover F nebo CF','−1'],['Drover S nebo CS','0'],
    ])}
    <p>Orienteering SV 0 a méně přináší Lax i Slow, SV 1–2 jednu z těchto nevýhod. SV 3–4 dovoluje základní pohyb. Od SV 5 se podle počtu hvězd přidělují výhody. Survival CF vyvolá příslušný Survival Hazard. ${source('145–146, 148')}</p>
    ${referenceList(TRAVEL_MODES)}
    <p>Příklad. Sazba 4 league za čtyřhodinový základ po jednom zbývajícím Slow klesne na 2 league. Za jednu hodinu skutečného pohybu to odpovídá 0,5 league, tedy přibližně 2 km.</p>
    ${heading('teren','Rychlost v terénu')}
    <p>Sazby uvádějí league za čtyřhodinový interval před úpravami režimů. Sloupec Bearing říká, kolik takových režimů průvodce potřebuje proti ztrátě směru. Pomlčka ve sloupci dopravy označuje chybějící sazbu. Nula je v pravidlech uvedená jako nulová základní sazba. ${source('146')}</p>
    ${TERRAIN.map(([name,rows])=>table(name+' · HMK 146', ['Terén','Pěšky','Na zvířeti','Kára','Vůz','Bearing'], rows)).join('')}
    <p>Pouštní kamenité pláně mají sazbu rovinné venkovské cesty. Mimo vyznačenou či patrnou trasu použij 2 Bearing. Pěší chůze v dunách přidá 5 Weariness na čtyřhodinový základ, pokud družina nepřijme Slow. Rychlost pouštních hor odpovídá horskému skalnímu poli. ${source('146')}</p>
    <p>Každý Progress nejdřív vyruší jeden Slow. Za zbývající Progress hoď d10 proti dvojnásobku výchozí sazby. Jeden nebo více úspěchů přidává nanejvýš 1 league ke čtyřhodinové sazbě. Zbývající Slow půlí sazbu opakovaně, Loaded ji půlí ještě jednou. ${source('146')}</p>
    ${heading('cestovni-vetve','Činnosti a následky')}
    ${referenceList(TRAVEL_BRANCHES)}
    <p>Accident se použije při Survival Hazard d10 4–6. Urči náhodného účastníka původní skupiny a otestuj Agility. S a CS nehodu odvrátí. F dává d6 + 4 Blunt, CF d6 + 9 Blunt. Náhodná zóna používá d10. Po odečtení skutečné ochrany následují případné hody na zranění a Shock. Keeper’s Ledger eviduje skutečnou minutu nehody a zdravotní vyhodnocení otevírá na konci uloženého intervalu. ${source('148, 167–169')}</p>
    ${table('Hody na nebezpečí · HMK 148', ['Druh','d10','Následek'], [
      ['Direction', '1–4', 'Lost Time přidá Slow v aktuálním intervalu. Volný Progress ho může vyrovnat.'],
      ['Direction', '5–9', 'Misdirection vede mimo trasu. Průvodce může při vstupu do každého dalšího hexu zkusit Awareness.'],
      ['Direction', '10', 'Lost trvá do získání zvláštního Bearing. Awareness ze samotné odchylky se nehází.'],
      ['Survival', '1–3', 'Porucha, ztráta či poškození vybavení.'],
      ['Survival', '4–6', 'Nehoda postavy, zvířete či soupravy.'],
      ['Survival', '7–10', 'Další komplikace podle okolností.'],
    ])}
    <p>Může-li družina improvizovaně opravovat výstroj, vyber dovednost podle poškození. Hideworking patří k postroji či měchu, Metalcraft k podkově, Textilecraft k lanu a Woodworking ke kolu či nápravě. ${source('148')}</p>
    ${table('Equipment a Complication · důsledky hodu', ['Výsledek','Oprava výstroje','Překonání překážky'], [
      ['CS','Rychlá oprava bez ztráty času.','Družina projde bez ztráty času.'],
      ['S','Oprava se podaří, v příštím úseku přibude jeden Slow.','Družina projde, v příštím úseku přibude jeden Slow.'],
      ['F','Oprava zabere celý příští úsek.','Překonání zabere zbytek aktuálního a celý příští úsek.'],
      ['CF','Příští úsek zabere neúspěšná oprava. Předmět vyřaď z používání.','Zbytek aktuálního a celý příští úsek se ztratí. Změň trasu.'],
    ])}
    <p>Tabulka používá „úsek“ pro tištěnou časovou jednotku. V Keeper’s Ledgeru se zdržení vztahuje k minutám potvrzeného intervalu. Zdržení z překážky přechází do dalšího intervalu. U Equipment Hazard eviduje aplikace výsledek opravy a další práci řídí GM v Inventáři. U překážky GM určí, zda rozhoduje jeden řešitel, nebo testují všichni. Animalcraft řeší například paniku zvířat, Timbercraft uvolnění stezky a Swimming překonání hluboké či prudké vody. ${source('148–149')}</p>
    <p><strong>Příklad navazujícího pochodu.</strong> Po překážce zbývá 30 minut zdržení. Následující intervaly 10 a 20 minut spotřebují celé zdržení. Kalendář posune čas v obou případech, vzdálenost je 0 km. Při jediném navazujícím intervalu 40 minut připadá na zdržení 30 minut a na pohyb zbývá 10 minut. Při výsledku S přechází do dalšího intervalu jeden režim Slow. V Keeper’s Ledgeru se jeho zůstatek odčítá podle minut skutečného pohybu.</p>
    <p>Při nehodě losuj z původní skupiny včetně zvířat. U zasaženého zvířete použij jeho Agility, Shock, přirozenou ochranu a druhovou tabulku. Jestliže ZD d10 padne mimo rozsah zón, zvíře není zasažené a Shock se nehází. Po uložení rány otevři zdravotní kartu zvířete ve Stáji majitele. ${source('148, 355, 357')}</p>
    ${table('Příklady anatomie a přirozené ochrany', ['Zvíře','Tabulka','Zóny','Blunt AV','Shock ML'], [
      ['Osel / Warpony','B','1–16',4,'39 / 36'],
      ['Vůl / velbloud / mula','C','1–20','6 / 5 / 4','51 / 42 / 39'],
      ['Krysař','D','1–3',-1,25],
      ['Lovecký / strážní pes','E','1–6','2 / 3','40 / 55'],
      ['Jestřáb nebo sokol','I','1–3',-6,20],
      ['Slon','J','1–40',18,90],
    ])}
    <p>Slon má přirozené Blunt AV 18. Běžný pád podle Accident i při CF na Agility dává nejvýš 15 Blunt. V rámci tohoto postupu ochrana pohltí dopad. ${source('148, 357')}</p>
    ${heading('foraging','Foraging a stopy')}
    <p>Na každý získaný Foraging před hodem d10 rozhodni, jestli družina hledá jídlo s vodou, nebo určitý druh byliny. Kladné číslo udává počet osobodnů jídla i vody, případně počet dávek bylin. Při 0 lze najít jeden osoboden vody, ale žádné jídlo ani byliny. Pomlčka znamená nulový nález. ${source('147')}</p>
    ${table('Podmínky hledání podle sezóny', ['Terén','Jaro','Léto','Podzim','Zima'], FORAGE_SEASONS)}
    <div class="hmk-ency-grid-table">${table('Výsledky hledání', ['d10','Stop.','Slabé','Přij.','Prům.','Dobré','Výb.'], FORAGE_RESULTS)}</div>
    <p>V mokřadech použij prostředí, které v okolí převažuje. Ve smíšeném lese na jaře dají dva Foraging hody 3 a 7 v součtu jeden osoboden jídla a dva vody. Rybolov má vlastní ${link('rybolov','čtyřhodinový postup')}. ${source('70–71, 147')}</p>
    <p>V pochodu se Tracking zpřístupní po získání Stalking Mode. Hod může provést kterýkoliv člen družiny s osvojeným Tracking, například stopař, který není průvodcem. Keeper’s Ledger při výměně stopaře vyžaduje nový test. Před vyhodnocením stopy uprav SV podle doložených podmínek. ${source('147')}</p>
    ${table('Podmínky sledování · HMK 147', ['Podmínka','Úprava SV'], [
      ['Trvalé sněžení','+4'],['Trvalý déšť','−1'],['Velikost sledované skupiny','+1 za každých plných 5 osob'],
      ['Alpská vegetace','−1'],['Soumrak','−1'],['Noc','−3'],['Nezpevněná cesta','−2'],['Zpevněná cesta','−4'],
    ])}
    ${table('Sledování stopy · HMK 147', ['Výsledek','Čtení stopy'], TRACKING)}
    <p>Po Tracking CF Keeper’s Ledger přidá původní družině jeden bezplatný Bearing pro příští skutečný pochod. Hvězdy z Orienteering zůstávají k rozdělení. Například pokud terén vyžaduje jeden Bearing, získaný režim ho pokryje i při nulovém počtu hvězd. ${source('145–148')}</p>
    <p>Orientační náročnost stopy je 1 pro člověka či medvěda, 2 pro vlka a 3 pro lišku. Například při původním SV 6, sledování 11 osob na nezpevněné cestě a za soumraku vyjde SV 6 + 2 − 2 − 1 = 5, tedy jedna Spoor hvězda. ${source('147')}</p>
    ${heading('pasti','Trapping · lov do pastí')}
    <p>Rozmístění, kontrola a vybrání pastí na ploše přibližně jedné čtvereční league trvá 8 hodin práce. Poté hoď jeden Survival SV. Zvolit lze nejvýše jeden Secondary Modifier, Woodworking nebo Metalcraft. Ten podle pravidel ${link('secondary','Secondary Mastery')} upraví EML. Při S nebo CS navíc zvyšuje SV pro výnos o 1. ${source('61–62, 85')}</p>
    ${table('Výnos pastí · HMK 85', ['Upravené SV','Hvězdy','Osobodny masa'],[
      ['4 a méně',0,0],[5,1,1],[6,2,2],[7,3,3],[8,4,4],['9 a více',5,5],
    ])}
    <p>Příklad. Při Survival S se základním SV 5 a zvoleným Woodworking je výsledné SV 6. Pasti dají dva osobodny masa. V Keeper’s Ledgeru lze 480 minut práce potvrdit v několika částech. Úlovek se stane zásobou postavy až po převzetí s doloženou hmotností. ${source('85')}</p>
    ${heading('cerstvost','Čerstvé maso a ryby · kažení a konzervace')}
    <p>Za každý osoboden čerstvého masa se při denní kontrole hází jednou kostkou podle teploty skladování. Výsledek 1 daný podíl zkazí. U velkých množství dovoluje příručka namísto hodů přibližný procentní odpis. Keeper’s Ledger u čerstvých úlovků eviduje jednotlivé hody, včetně hodu za zbylý půlosoboden. ${source('85')}</p>
    ${table('Denní kontrola čerstvého úlovku · HMK 85', ['Teplota','Kostka na osoboden','Volitelná ztráta velké zásoby'],[
      ['Hot','d2','50 %'],['Warm','d4','25 %'],['Cool','d8','12 %'],['Cold','d12','8 %'],
    ])}
    <p>Konzervace solí zabere celý den a vyhodnotí se jedním Survival nebo Cookery SV. Každá hvězda prodlouží interval z původního jednoho dne o tři dny. Při SV 6 se tedy hází jednou za 7 dní. Zkažené jídlo v aplikaci už nelze sníst. Hmotnost nese postava dál, dokud úlovek skutečně neodloží. ${source('85')}</p>
    ${heading('unava','Únava a zotavení')}
    ${table('Únava na cestě a zotavení · HMK 150', ['Činnost','Weariness'], TRAVEL_FATIGUE)}
    ${heading('setkani','Setkání a Surprise')}
    ${table('Náhodná setkání · HMK 150', ['Prostředí','den d10 ≤','noc d10 ≤'], [
      ['Highway',2,1],['Rural',4,1],['Wilderness',1,'1, pouze jednou za 8 h'],['Underworld',9,9],
    ])}
    <p>Tabulka příručky platí pro čtyřhodinovou hlídku, v noční divočině pro osm hodin. Soumrak se pro tento hod počítá ke dni. Keeper’s Ledger používá minutovou variantu GM. Ze stejných TN vypočítá šanci podle skutečných minut světla a tmy a dvěma d100 určí počet setkání. Například 120 minut denním venkovem dává přibližně 22,54 % šanci na alespoň jedno setkání. Přesnou minutu a okolnosti setkání doloží GM. ${source('142, 150')}</p>
    ${table('Typ vyhodnocení Surprise · HMK 150', ['Ostražitost první strany','Druhá Lax','Druhá Normal','Druhá Alert'], [
      ['Lax','Protihod','Samostatný hod','Automaticky'],['Normal','Samostatný hod','Protihod','Samostatný hod'],
      ['Alert','Automaticky','Samostatný hod','Protihod'],
    ])}
    <p>Skupina s Lax je Lax, skupina s režimem Stalking nebo Vigilance je Alert a ostatní jsou Normal. Jízda nebo vedení zvířat snižuje ostražitost o stupeň, nejníže na Lax. Nespící zvíře protistrany je Alert. ${source('150')}</p>
    <p>Při samostatném hodu testuje ostražitější průvodce. Alert ve Stalking používá Stealth, Alert ve Vigilance používá Awareness. Normal nebo Lax při svém testu používá Awareness. U protihodu vítězí pouze průvodce, který uspěl a má vyšší stupeň úspěchu. Výše EML ani jednotlivý d100 tuto remízu nerozhodují. ${source('150')}</p>
    ${table('Výsledek Surprise · HMK 150', ['Situace','Co následuje'], [
      ['Stejný stupeň úspěchu','Obě strany jsou aware.'],
      ['Dva neúspěchy nebo neúspěšný samostatný hod','Obě strany jsou confused.'],
      ['Jedna strana získala Surprise','Může překvapit útokem, vyjednávat, pozorovat nebo odejít. Přepadená strana je obvykle confused, při Lax nebo spánku je unaware.'],
    ])}
    ${heading('vzdalenost','Vzdálenost zpozorování')}
    ${table('Viditelnost za dne · d4 × vzdálenost · HMK 150', ['Terén','Základ (ft)'], [
      ['Alpine Vegetation',200],['Cropland / Pasture',250],['Dunes',100],['Grassland',250],
      ['Heath / Moor',250],['Ice / Snow / Rockfield',300],['Mixed Forest',50],
      ['Mixed Woodland',100],['Needleleaf Forest',100],['Wetlands',150],
    ])}
    <p>Za soumraku použij polovinu denního výsledku. V noci při jasném měsíci čtvrtinu, při čtvrtměsíci desetinu, za tmavé noci dvacetinu. V lese a lesnaté krajině vynásob takto zjištěnou vzdálenost d10 pro doslech. ${source('142, 150')}</p>
    <p><strong>Plavba podle HMK.</strong> Voyage Routine má denní krok. Nejprve urči loď, vodní plochu, podmínky a kvalitu posádky. Seamanship popisuje práci posádky, Piloting znalost navigace. Denní odhad plavby využívá vlastní tabulky prostředí a trasy. ${source('82–84, 151–153')}</p>
    <p>Pro zdravotní výsledek nehody nebo expozice navazuje kapitola ${link('zdravi','Zranění a zdraví')}. Obecný způsob počítání hvězd je v kapitole ${link('testy','Skill Checky')}.</p>
  `;
}

function health() {
  return `
    <p>Každá rána má vlastní stav a průběh. <strong>Injury Level</strong> měří velikost rány, <strong>Healing Rate</strong> její schopnost hojení a <strong>Healing Base</strong> vychází z průměru END a WIL pacienta. Při půlbodu zaokrouhli nahoru, pokud má postava END vyšší než WIL, jinak dolů. ${source('177')}</p>
    ${heading('shock','Shock, Morale a zotavení psychiky')}
    ${table('Zdravotní postup podle příčiny', ['Stav nebo úkon','Vyhodnocení','HMK'], HEALTH)}
    <p>Bezprostřední Shock, Shock Reroll, následný Course a Morale jsou různé kontroly. Sleduj stav STN, INC nebo UNC, jeho zdroj a splatný termín. Při kómatu se dál vyhodnocuje i případný souběžný Extended Shock. Morale patří k předepsanému spouštěči Injury Morale nebo jiné konkrétní situaci. Psychické reakce mohou později vyžadovat samostatný Psyche Recovery. ${source('162, 169–170, 179, 187–189')}</p>
    ${table('Shock Reroll po zranění · HMK 169', ['Výsledek','Předchozí INC','Předchozí UNC'], [
      ['CS','Shock končí.','Shock končí.'],
      ['S','Přechod na STN.','Přechod na STN.'],
      ['F','Extended Shock začíná s HR 5.','Extended Shock začíná s HR 5.'],
      ['CF','Extended Shock začíná s HR 4.','Extended Shock začíná s HR 4 a současně nastává Coma.'],
    ])}
    <p>Pro INC a UNC odečti 20 a aktuální únavu od Shock ML. Při UNC je Shock Reroll splatný za 10 minut. Při INC odpovídá konci příštího tahu. Příklad. Zranění s Location Shock 4 a IL 3 dává při následném kómatu počáteční HR 5. Pokud Extended Shock skončí dříve, postava zůstává UNC, dokud neskončí také Coma. ${source('169, 179')}</p>
    ${heading('lecba','Ošetření a další průběh')}
    <p>Při volbě Treatment zohledni předepsaný postup, náčiní, ML léčitele a dobu od vzniku rány. Příklady z pravidel jsou +10 EML za zmrazený obklad u Compress a +10 EML při příštím Staunch po výsledku F stejného léčitele na stejném krvácení. ${source('178–180')}</p>
    ${table('Course podle zdravotního stavu', ['Stupeň','Změna HR','Jak pokračovat'],[
      ['CF','−2','Ověř dolní hranici podle konkrétního Course.'],
      ['F','−1','Stav obvykle pokračuje s nižším HR.'],
      ['S','+1','Ověř, zda výsledný HR dosáhl hranice zotavení.'],
      ['CS','+2','Ověř hranici zotavení a další aktuální zdravotní povinnosti.'],
    ])}
    <p>Tato stupnice platí například pro Extended Shock, Coma a Infection Course. U těchto stavů znamená HR 0 či méně smrt a HR 6 či více ukončení daného stavu. Samostatný Injury Healing Roll mění IL rány. ${source('179, 181')}</p>
    ${table('Termíny a podmínky léčby · HMK 179, 181', ['Kontrola','Příští hod','Důležitá okolnost'], [
      ['Extended Shock','Za 4 h','Při Physician SV může nejvyšší dosažený bonus přidat 5 EML za hvězdu. Počítej únavu.'],
      ['Coma','Za d10 dní','Výchozí HR u rány je 12 − Location Shock − IL. Nechráněné nebo neklidné prostředí přidává postih 20 EML.'],
      ['Infekce','Za 1 den','Počáteční HR je HR rány +1, nejvýš 5. Během infekce se přeruší Healing Rolls všech ran.'],
      ['Injury Healing','Za 5 dní','S ubere 1 IL, CS ubere 2 IL. Při IL 0 je rána vyhojená. U rány náchylné k infekci ji může spustit CF.'],
      ['Blood Loss Healing','Za 10 dní','Endurance na obnovení krevních bodů. Započti weakness z jiných příčin než z anémie.'],
    ])}
    <p>U opakovaných Course se používá aktuální HR z minulého hodu. Extended Shock pokračuje po dalších 4 hodinách. Při pokračujícím kómatu hoď nový d10 a počítej termín od právě vyhodnocené kontroly. Ukončený Course další termín nevytváří. Příklad. S Coma HR 5 sníží CF hodnotu na 3. Padne-li na d10 hodnota 2, čekají pacienta dva dny do dalšího Course. Další CF sníží HR na 1 a následné F na 0. Tím nastává úmrtí a další d10 se nehází. ${source('179')}</p>
    ${table('Doby a podmínky ošetření · HMK 178', ['Postup','Doba','Podmínka nebo účinek'], HLTH_TREATMENT)}
    ${heading('krvaceni','Krvácení')}
    <p>Blood Stoppage používá Physician. Blood Loss Advance používá Strength bez únavy a impairmentu. Ověř ho u každé trvající krvácivé rány jednou za 5 minut, po případném hodu léčitele. Více ran ošetřovaných jedním léčitelem v téže pětiminutovce znamená postih 10 EML za každou ránu nad první. ${source('178')}</p>
    ${table('Zastavení a ztráta krve', ['Výsledek','Physician · zastavení krvácení','Strength · ztráta krve'], BLEEDING)}
    <p>Při součtu 1 BP nastává STN, při 2 BP INC, při 3 BP UNC a při 4 BP KIA. Za každý BP se přidá 5 weakness do obnovení krve. Po zastavení všech krvácení odezní STN. Pro INC a UNC se provede Shock Reroll. ${source('169, 178')}</p>
    ${table('Treatment Roll · zákrok a změna Physician EML · HMK 180', ['Aspekt','Minor M1','Serious S2–S3','Grievous G4–G5'], [
      ['Blunt','Compress +30','Set & Splint +10','Surgery +0¹'],
      ['Edge','Clean & Dress +20','Clean & Dress +10','Surgery +0¹'],
      ['Point','Clean & Dress +10','Clean & Dress +0','Surgery −10¹'],
      ['Projectile','Clean & Dress +10','S2 Clean & Dress +0 / S3 Extraction +0¹','Extraction −10¹'],
      ['Fire','Compress +20','Clean & Dress +10','Clean & Dress +0'],
      ['Frost','Warming +40','Warming +20','Amputation +0¹, pouze vhodné lokace'],
    ])}
    ${table('Výsledky Treatment Roll · HMK 180', ['Aspekt','Rozsah','CF','F','S','CS'], TREATMENT_OUTCOMES)}
    <p>Samotná čísla představují HR. I označuje riziko infekce, P možnost trvalého impairmentu, B krvácení a R odstranění dočasného impairmentu drobné rány při pokračujícím hojení. Heal ránu ihned uzavře. U amputace vzniká nová Edge rána uvedené závažnosti a vyhodnotí se samostatně.</p>
    <p>¹ Připočti DEX Secondary Modifier. Broadhead přidává 0 u M1, −20 u S2–S3 a −30 u G4–G5. Plošné tepelné poranění přidává −20. Za každý celý den od vzniku rány odečti dalších 5. Jeden léčitel či asistent se na jednom Treatment rány podílí jednou. Další léčitel musí mít vyšší Physician Index než všichni předchozí. Platí nejlepší výsledek, pokud žádný hod neskončil CF. CF má přednost. ${source('179–180')}</p>
    <p><strong>Příklad.</strong> U G4 Edge dá samotné CS v tabulce HR 5. Physician Index 3 výsledek omezí na HR 3. Použij také příznaky buňky HR 3, tedy krvácení, riziko infekce a možnost trvalého impairmentu. ${source('180')}</p>
    ${heading('infekce','Infekce a trvalé následky')}
    <p>Dočasný impairment přehodnoť při změně IL. G4–G5 vyřazuje zónu. S2–S3 dává 10 impairment. U M1 se zachová 5 pouze při HR nejvýše 5. Pokud Treatment připouští trvalý impairment, započti do dne přechodu na Minor i období infekce a pro ránu používej vyšší z dočasné a trvalé hodnoty. ${source('180–182')}</p>
    ${table('Trvalý impairment · HMK 182', ['Dní do Minor','Impairment'], [['0–19',0],['20–39',5],['40–59',10],['60–79',15],['80–99',20],['100+',25]])}
    <p>Neošetřená rána přebírá pravidlové důsledky CF bez hodu. U Grim Wound se podle Location Shock kontroluje Shock každý den, dokud rána neztratí Grievous nebo CF Treatment. Při infekci jsou běžné Injury Healing Rolls pozastavené. Denní Infection Course přičte SV ošetřujícího lékaře. Odstranění infikované končetiny může infekci ukončit. ${source('180–181')}</p>
    ${heading('expozice','Expozice, zásoby a spánek')}
    ${table('Chlad · výchozí podmínky · HMK 185', ['Prostředí','Počáteční HR','Interval Advance','Výchozí Cold Shock'], COLD)}
    <p>Po ponoření vyhodnoť jako první Cold Shock. Jednorázový END test upraví jeho hodnotu o +2 za CF, +1 za F, 0 při S a −1 za CS. Při pozdějším Exposure Advance se proti HB × HR mění HR o −2 za CF či −1 za F. S HR zachová, CS navíc přeskočí příští Advance. ${source('185')}</p>
    ${table('Počátek stavu a kontrola', ['Stav','Počátek a další kontroly','HMK'],[
      ['Starvation','Po dni bez jídla či dvou dnech s půldávkami začíná HR 5. Advance je po 3 dnech bez jídla nebo po 6 dnech na půldávkách. Úplný klid prodlouží interval na dvojnásobek.','186'],
      ['Thirst','Po dni bez potřebné vody či dvou dnech s půldávkami začíná HR 4. Advance je po dni nebo po 2 dnech na půldávkách. Úplný klid prodlouží interval na dvojnásobek.','186'],
      ['Cold Exposure','Příslušná počáteční HR a interval závisejí na suchu, vlhku či teplotě vody. Cold Shock po ponoření vyhodnoť jako první.','185'],
      ['Heat Exposure','Počáteční stav podle prostředí a kontrola Advance po 4 hodinách. Sunburn může zasáhnout jednotlivé lokace a vede ke zvláštnímu vyhodnocení.','185–186'],
      ['Sleep Deprivation','Za 24 hodin bez spánku přibývá 15 weariness, úspěch END SR snižuje přírůstek na 10. Dlouhodobá ztráta spánku může vyvolat Psyche Stress.','186'],
    ])}
    <p>Starvation a Thirst sleduj odděleně. Zhoršení z Advance může snížit HR na nulu a stav je smrtelný. Při vzniku dává Starvation s HR 5 slabost 5 a Thirst s HR 4 slabost 10. Při HR 3 a méně projevy slabosti z tohoto zdroje vystřídá odpovídající Shock podle tabulky Outcome. ${source('184–186')}</p>
    <p>Plná denní dávka jídla či vody dovolí Healing Roll odpovídajícího stavu. Běžná potřeba při aktivním cestování je přibližně 3 lb potravy a v mírných podmínkách 1 gal vody za den. Klid ji snižuje a horko zvyšuje nároky na vodu. ${source('186')}</p>
    ${heading('kuze','Omrzliny a spálení sluncem')}
    ${table('Frostbite · vítr a doba expozice · HMK 185', ['Hod','d20 na vítr · základní období','d20 na délku expozice'], [
      ['1–3','Klid · 120 min','60 min'],['4–12','Běžný vítr · 60 min','60 min'],
      ['13–17','Běžný vítr · 60 min','120 min'],['18–19','Vichr · 30 min','180 min'],['20','Vichr · 30 min','240 min'],
    ])}
    <p>Házej d20 na vítr a druhou d20 na dobu. AV0 dostane 1 IL za každé celé období, AV1–3 za každá dvě celá období a AV4+ je chráněno. Keeper’s Ledger u krátkého intervalu omezí skutečnou dobu na potvrzené minuty epizody. U výsledku vyššího než IL5 vyžaduje výslovné rozhodnutí GM. ${source('185')}</p>
    ${table('Sunburn · d10 na každou exponovanou lokaci · HMK 185', ['Pleť','TN','M1','S2'], [
      ['Very Light',10,'1–6','7–10'],['Light',7,'1–6','7'],['Medium',4,'1–4','—'],['Dark',2,'1–2','—'],['Very Dark',1,'1','—'],
    ])}
    <p>Stejný d10 rozhodne, jestli došlo ke spálení i jaké je závažnosti. Hod nad TN je bez zranění. ${source('185')}</p>
    ${heading('nemoci','Nemoci a průběh expozice')}
    ${table('Disease · dva nezávislé d20 · HMK 183', ['Výsledek','Contagion Index · d20','Počáteční Virulence HR · d20'],[
      [1,'1–3','1–2'],[2,'4–9','3–5'],[3,'10–17','6–12'],[4,'18–19','13–16'],[5,'20','17–20'],
    ])}
    <p>Po doložené expozici házej proti CI × END. CF způsobí nákazu a zkrátí inkubaci na polovinu z d6 dní. F způsobí nákazu s plnou inkubací. S a CS nákaze zabrání. CS navíc zvyšuje CI o 1 při příští expozici téže nemoci. Čtyři d10 na příznaky se hází samostatně a duplicity mohou zůstat. ${source('183')}</p>
    ${table('Outcome podle aktuálního HR · HMK 184–186', ['HR','Stav','Weakness z této příčiny'],[
      ['6+','Překonáno',0],[5,'Slabost',5],[4,'Slabost',10],[3,'Stunned',0],
      [2,'Incapacitated',0],[1,'Unconscious',0],['0 nebo méně','Smrt u běžného smrtelného průběhu',0],
    ])}
    <p>Nový stav nahrazuje předchozí stav téže nemoci nebo expozice. Nemoc má obvykle denní Course proti HB × HR s případným bonusem za léčbu. ${source('184')}</p>
    ${table('Course, Advance a Healing · HMK 184–185', ['Výsledek','Disease Course','Exposure Advance','Exposure Healing'],[
      ['CF','−2 HR','−2 HR','Beze změny, přeskoč příští Healing'],
      ['F','−1 HR','−1 HR','Beze změny'],
      ['S','+1 HR','Beze změny','+1 HR'],['CS','+2 HR','Beze změny, přeskoč příští Advance','+2 HR'],
    ])}
    <p>Při léčbě expozice odstraň její příčinu. Warming používá HB × 5 po 120 minutách. Compress po 15 minutách, při ochlazování ve vodě po 5. Advance používá aktuální HB × HR. ${source('185')}</p>
  `;
}

function gear() {
  return `
    <p>WQ vyjadřuje kvalitu, HFT nároky na manipulaci, LNG pravidlovou třídu délky a ZD kostku zóny. Impact uvádí kostku, pevný modifikátor a aspekt. b znamená Blunt, e Edge a p Point. Hmotnost je v lb, vzdálenost v tabulkách střelby ve stopách, cena v d. U uvedených katalogových položek počítej s běžnými nepoškozenými kusy. ${source('97–98, 106–108')}</p>
    ${heading('zbrane','Zbraně a jejich režimy')}
    <p>Sloupec Režimy shrnuje základní a zapsané alternativní způsoby v katalogu. Změna zásahu může změnit aspekt i kostku Impact. Některé režimy dále mění parametry nebo mají vlastní podmínky, například obouruční držení, boj zblízka nebo hod. ${source('98–107')}</p>
    ${table('Referenční výpis z katalogu zbraní', ['Zbraň','Třída','WQ','HFT','LNG','ZD','Režimy · kostka, změna, aspekt','lb','d','HMK'], MELEE_REFERENCE)}
    ${heading('strelne','Střelné zbraně, střely a nátah')}
    <p>BR je základní dosah pro Direct Attack. U luků a kuší vybírej podle konkrétního Draw. Pull je Archery ML + Strength ML před násobením napínákem. U praku je základní kostka d10, u luku nebo kuše ji určí hmotnost střely. ${source('108–110')}</p>
    ${table('Luky, kuše a praky · HMK 109–110', ['Zbraň','WQ','Draw','BR (ft)','Impact','Volley','lb','d','HMK'], RANGED_REFERENCE)}
    ${table('Vrhací zbraně · HMK 110', ['Zbraň','HFT','BR (ft)','Volley','PB ZD','Impact'], THROWN_REFERENCE)}
    <p>Jiné vhodné vrhací zbraně mají BR 15 ft, Volley ×2 a PB ZD d8. Vycházejí z Melee Impact s postihem 2. ${source('110')}</p>
    ${table('Střely, špičky a napínáky · HMK 108', ['Položka','Účinek'], [
      ['Lehký dřík','d8, Volley ×4 pro luk / ×3 pro kuši. Cena 12 d za 12 kusů.'],
      ['Těžký dřík','d12, Volley ×3 pro luk / ×2 pro kuši. Cena 15 d za 12 kusů.'],
      ['Bodkin','AR 4 proti p, Impact TA 3.'],
      ['Blunt','Polovina Strike Impact po modifikátorech.'],
      ['Broad','+5 k Effective Impact pouze pro určení, zda vznikne Bleeder. Původní závažnost rány zůstává.'],
      ['Belt & Claw','Pull ×3, 2 kola, 2 lb, 10 d.'],
      ['Lever','Pull ×5, 4 kola, 3 lb, 25 d.'],
      ['Windlass','Pull ×10, 8 kol, 5 lb, 60 d.'],
    ])}
    ${heading('stity','Štíty')}
    ${table('Štíty · HMK 104', ['Štít','WQ','HFT','LNG','ZD','Impact','Shield Mod','Deflect TN','lb','d'], SHIELD_REFERENCE)}
    <p>Off-hand při Block nebo Press se štítem nepřidává obvyklé +5 k HFT ani minimální postih −10. Při švihu štítem v off-hand platí oba. Pasivní Deflect se posuzuje při zásahu střelou zpředu nebo ze strany štítu a používá d10 proti TN konkrétního typu. ${source('104, 164–165')}</p>
    ${heading('zbroje','Zbroje a vrstvy')}
    <p>V tabulce je AV samotného materiálu pro b/e/p/f. Ochranu počítej podle skutečně kryté lokace a aspektu. Před složením vrstev zkontroluj pořadí a omezení v každé zóně. Podle kombinace může vzniknout Bulk vedle celkového ENC. Kódy a/p u článku odkazují na pravidlo paží nebo postih Perception. ${source('111–119')}</p>
    ${table('AV podle materiálu · HMK 117', ['Materiál','Blunt','Edge','Point','Fire/Frost'], MATERIAL_REFERENCE)}
    ${table('Příklady pravidel vrstev · HMK 117–119', ['Pravidlo','Použití'], [
      ['Nejvýše pět vrstev','Posuzuj zónu a skutečné lokace. Z více materiálů v jedné pozici vybírej jednu možnost.'],
      ['Padded a Quilted','V rámci pěti vrstev je přípustná jediná vrstva jednoho z těchto materiálů.'],
      ['Povolené vnější vrstvy','Omezení posledního sloupce se týká konkrétních typů kusů. Padded nebo Quilted v této pozici přidá 5 ENC.'],
      ['Příklad pro hlavu','Plate jako základ může mít Padded Cap pod přilbou a Cloth pod ním. Použij jen vrstvy, které chrání danou lokaci.'],
    ])}
    ${table('Referenční výpis oděvů a kusů zbroje · HMK 118', ['Kus','Materiál','d','lb','ENC','Kryté lokace'], ARTICLE_REFERENCE)}
    ${heading('komplety','Tištěné komplety zbrojí')}
    <p>Souhrn platí pro celou vyobrazenou sestavu. PER je velikost postihu k Perception, Area udává referenční ochranu proti plošnému Fire/Frost. Při změně součástí ověř znovu zatížení, vrstvení a ochranu skutečně kryté lokace. ${source('112–119')}</p>
    ${table('Souhrny Armour Suits · HMK 113–116', ['Komplet','Cena (d)','ENC','Postih PER','Area','Hmotnost (lb)','HMK'],
      PRINTED_ARMOUR_SUITS_P113_116.map(suit=>[suit.name,suit.price,suit.enc,suit.per?'−'+suit.per:'0',suit.area,suit.weightLb,suit.page]))}
    ${PRINTED_ARMOUR_SUITS_P113_116.map(suit=>`<details class="hmk-ency-details"><summary>${esc(suit.name)} · ${suit.articles.length} součástí</summary><p>${esc(suit.articles.join(', '))} ${source(suit.page)}</p></details>`).join('')}
    <p>Cena Clothing a Heavy Clothing se může měnit podle společenské vrstvy. Tabulka uvádí cenu zobrazené sestavy. Převzetí kompletu v aplikaci vytvoří samostatné nesené kusy. Postava je může oblékat jednotlivě podle pravidel v oddílu ${link('zbroje','Zbroje a vrstvy')}. ${source('113, 117–119')}</p>
    ${heading('preprava','Vozidla a výstroj zvířat')}
    ${table('Vozidla a postroje · HMK 122', ['Položka','Výrobní dovednost','Hmotnost (lb)','Cena (d)'],[
      ['Bit & Bridle','Metalcraft',1,12],['Horse Blanket','Textilecraft',3,36],['Cart, 2-wheel','Woodworking',200,84],
      ['Horse Collar','Hideworking',15,20],['Harness, horse','Hideworking',8,20],['Harness, ox','Hideworking',7,20],
      ['Horseshoes, 4','Metalcraft',2,6],['Pack Harness','Hideworking',10,24],['Saddle Bags, 15 lb','Hideworking',3,36],
      ['Riding Saddle','Hideworking',10,80],['War Saddle','Hideworking',20,240],['Sled','Woodworking',200,80],
      ['Wagon, 4-wheel','Woodworking',800,220],['Wheel','Woodworking',20,18],
    ])}
    <p>Kára běžně uveze 2 500 lb s jedním volem nebo 2 000 lb s jedním tažným koněm. Vůz zvládne 8 000 lb se dvěma voly nebo 6 400 lb se dvěma tažnými koňmi. Na sněhu používají saně rychlost káry a obvyklé limity 2 000 lb s jedním a 3 000 lb se dvěma tažnými koňmi. U volů se počítá vrozený Slow Mode. ${source('122')}</p>
    ${table('Rozdílné hmotnosti v tištěných tabulkách HMK', ['Předmět','Knihovna · str. 121','Řemeslný projekt'],[
      ['Barrel, 10 gallon','8 lb','30 lb · Woodworking, str. 91'],
      ['Barrel, 50 gallon','40 lb','90 lb · Woodworking, str. 91'],
      ['Zdobená dřevěná krabička 12 × 8 × 6 in','1 lb','3 lb · Woodworking, str. 91'],
      ['Keramická nádoba s víkem, 1 quart','2 lb','3 lb · Ceramics, str. 66'],
    ])}
    <p>Při kontrole hmotnosti používej hodnotu doloženou u toho konkrétního předmětu. Na straně 121 a v řemeslných tabulkách jsou u těchto položek vytištěné odlišné hmotnosti. ${source('66, 91, 121')}</p>
    <p>Inventář může uchovávat vlastní kopii zakoupeného kusu. Stav, aktuální WQ a modifikace se u konkrétního předmětu mohou lišit od základního katalogového řádku.</p>
  `;
}

function projects() {
  return `
    <p>Obor určuje, kdo a s jakým zázemím může práci provést. Projekt určuje výstup, materiál, dobu a způsob vyhodnocení. Třeba u plavidla Shipwright posuzuje výrobu a Woodworking může dodat odborný příspěvek pracovníků. ${source('62, 84, 93')}</p>
    <ol><li>Urči, co vzniká a které dovednosti se použijí. Ověř potřebné ML, osvojení a případnou specializaci.</li>
    <li>Připrav materiál, vybavení a odpovídající dílnu. Pokud přispívá jiný řemeslník, uveď jeho výrobek nebo pomoc.</li>
    <li>Započítej práci do skutečných termínů. Kvalitu, množství a následky čti z tabulky konkrétní činnosti po předepsaném hodu.</li></ol>
    ${table('Přehled oborů a projektů', ['Obor','Typ práce','Podmínky a podklady','HMK'], PROJECTS)}
    ${heading('vyroba','Výrobní postupy s časem')}
    ${table('Dílenské a terénní projekty', ['Projekt','Čas a rozsah','Hod','Dokončení','HMK'], PROJECT_PROCEDURES)}
    ${table('Brewing · náklady a čas na várku o 5 galonech · HMK 66', ['Nápoj','Náklady','Práce','Čas do použití','Základní cena'], BREWING)}
    <p>Lihoviny lze běžně nechat dále zrát 3–6 měsíců. Při sběru bylin určí d10 účinnost nově získané dávky. 1–6 dává Mild, 7–9 Strong a 10 Great. Strong přidá +1 SV při použití v běžném receptu, Great +2 SV. ${source('66, 74')}</p>
    <p>Ve výrobě nápojů eviduj dobu práce a dobu zrání zvlášť. Brewing SV určuje kvalitu pěti galonů. U vína po dozrání házej jeden d10 za každou hvězdu z původního SV proti TN dílny. Za každý úspěch přidej 5 d k základním 20 d. Třeba pět hvězd a hody 1, 10, 1, 10, 1 dají v dílně s TN 3 cenu 35 d. Keeper’s Ledger uloží várku do inventáře s doloženou celkovou hmotností v přepravní nádobě. ${source('66')}</p>
    ${table('Fletching · výroba dvanácti střel · HMK 71–72', ['Výrobek','Materiál (d)','Práce (h)','Povinné Secondary Modifiers'],[
      ['Lehké šípy',2,20,'Woodworking a Metalcraft'],['Těžké šípy',3,25,'Woodworking a Metalcraft'],
      ['Lehké střely do kuše',3,20,'Woodworking a Metalcraft'],['Těžké střely do kuše',3,25,'Woodworking a Metalcraft'],
    ])}
    <p>Dělí-li se práce s dodavatelem hrotů, použij jeho Metalcraft, zdvojnásob cenu materiálu a zkrať práci na polovinu. Běžný pracovní den má pro tento postup nejvýše 10 hodin. CF prodlužuje práci o polovinu. Hvězdy rozděl mezi Masterwork d10 proti TN dílny a zkrácení práce o 10 % za hvězdu až do 30 %. Na střely se použijí nejvýše dva Masterwork úspěchy. Dva použité úspěchy dávají střelám +1 Impact a trojnásobnou hodnotu. Při fyzickém předání eviduj typ hrotu a skutečnou hmotnost celé sady. ${source('71–72, 108')}</p>

    ${heading('dilny','Dílny, čas a cena výrobku')}
    <p>Nejprve rozliš spotřebu materiálu, dobu práce a prodejní hodnotu. Orientační výpočet ze základní ceny výrobku má každý obor vlastní. Čas zpracování nemusí být stejný jako okamžik, kdy lze hotový výrobek použít. ${source('66, 73, 80, 91')}</p>
    ${table('Dílenské postupy', ['Obor','Vstupy a pomůcky','Čas a materiál','Hod a výsledek','HMK'],[
      ['Ceramics','Hlína, formování, pec, sušení a glazování. Více kusů může schnout a vypalovat se společně.','1 den za každých 6 d prodejní hodnoty. Materiál 3 d/den.','Ceramics SV určí kvalitu.','66'],
      ['Glassworking','Sklářská dílna a materiál pro zvolený kus.','1 den za každých 6 d prodejní hodnoty. Materiál 2,5 d/den.','Glassworking SV určí kvalitu.','73'],
      ['Woodworking','Dřevo a potřebné vybavení. U zbraní platí zvláštní postup.','10 h na každé 3 d prodejní hodnoty. Materiál 1 d za 30 lb.','Woodworking SV určí kvalitu.','88, 91'],
      ['Milling','Mlýn, obilí a obsluhované domácnosti.','Roční základ 36 bušlů na domácnost. Pro 20 domácností zhruba 40 000 lb.','Milling SV umožní GM odhadnout odchylku od ročního objemu.','80'],
      ['Pečení chleba','Mouka a vybavení k pečení.','Doba podle provedení, bez univerzální doby v tabulce.','Cookery SV hodnotí kvalitu.','80'],
    ])}
    <p><strong>Příklad.</strong> Sklářská láhev za 6 d má 1 den práce a 2,5 d materiálu. Dřevěný soudek o 10 galonech má cenu 12 d a váží 30 lb. Výroba zabere 40 hodin a materiál stojí 1 d. ${source('73, 91')}</p>
    ${heading('predani','Od zakázky k předmětu v inventáři')}
    <p>Při založení vznikne termín a výdaj za materiál. Po uplynutí práce proveď Success Value příslušného oboru. Výsledný předmět se řídí záznamem dané zakázky.</p>
    ${[['glassworking','Glassworking',73],['woodworking','Woodworking',91]].map(([kind,label,page])=>{
      const rows=Object.entries(TIMED_CRAFT_ITEMS_599[kind]).map(([scope,item])=>[
        item.name,item.weightLb,item.priceD,timedSkillBaseMinutes591(kind,scope)/60,
        printedCraftMaterialCost(kind,scope).toLocaleString('cs-CZ',{maximumFractionDigits:4}),
      ]);
      return `<details class="hmk-ency-details"><summary>${label} · ${rows.length} výrobků</summary>
        ${table(label+' · HMK '+page,['Výrobek','lb','Cena (d)','Práce (h)','Materiál (d)'],rows)}</details>`;
    }).join('')}
    ${[['hideworking','Hideworking',76],['metalcraft','Metalcraft',80],['textilecraft','Textilecraft',86]].map(([kind,label,page])=>{
      const rows=Object.values(CRAFT_WORK_600[kind]).map(item=>[
        item.name,item.durationDays?item.durationDays+' dní':item.hours+' h',item.costD,
      ]);
      return `<details class="hmk-ency-details"><summary>${label} · ${rows.length} výrobků</summary>
        ${table(label+' · HMK '+page,['Výrobek','Práce','Materiál (d)'],rows)}</details>`;
    }).join('')}

    ${table('Příklady navazujícího použití výrobků', ['Zakázka','Práce a materiál','Po úspěšném dokončení','HMK'], [
      ['Glassworking · Vial, 4 oz','16 h a 1⅔ d','Převzatá lahvička váží 0,25 lb a odpovídá běžné lahvičce pro uložení alchymistického nebo bylinného přípravku.','73'],
      ['Woodworking · Barrel, 10 gal','40 h a 1 d','Převzatý soudek z této zakázky váží 30 lb. Pro koupený kus platí hmotnost z jeho katalogové položky.','91, 121'],
      ['Fletching · výroba střel','Výrobní dávka podle receptu a dokladu materiálu','Při předání sady se doloží typ hrotu, protože Bodkin, Blunt a Broad mají rozdílné účinky.','71, 108'],
    ])}
    ${heading('kvalita-dilny','Dílna podle Wealth a odbornosti')}
    ${table('Kvalita dílny · HMK 51 a 121', ['Hvězdy','Běžná dílna · Wealth','Alchymistická dílna · Wealth'],[
      [1,'0–4','10–12'],[2,'5–6','13–16'],[3,'7–12','17–19'],[4,'13–16','20–29'],[5,'17+','30+'],
    ])}
    <p>Vlastní profesní dílna se odvozuje při ML alespoň 50 v odpovídajícím oboru. Záznam profesní dílny neurčuje, které místo má postava aktuálně k dispozici. Kvalita zvolené dílny je TN tam, kde ji pravidla výslovně používají, například u d10 na cenu vína. ${source('51, 66, 121')}</p>
    ${heading('zamky','Lockcraft · výroba a otevírání')}
    ${table('Složitost a základ projektu · HMK 78', ['Complexity','Materiál (d)','Práce (h)'], [
      [1,2,50],[2,3,75],[3,4,100],[4,6,150],[5,12,240],[6,24,400],[7,36,450],[8,60,600],[9,120,1000],
    ])}
    <p>Výroba používá vybavenou dílnu a Lockcraft (Metalcraft) SV. SV pod 3 znamená nepoužitelný výsledek a ztrátu 2d6 dní. Se SV 3–4 lze vyrobit Complexity 1–4, každý použitelný MWS umožní bod navíc. Základní prodejní hodnota je šestinásobek materiálových nákladů. Při otevírání správným náčiním je postih 10 za každý stupeň Complexity a CF přidává kumulativních −20 pro další pokusy o stejný zámek. Jeden pokus trvá 3d6 kol, při CS polovinu. ${source('78, 88')}</p>
    ${table('Otevírání zámku · d100 · HMK 78', ['Výsledek','Zámek','Následky','Doba'],[
      ['CF','Zavřený','Další pokus stejného zámečníka má další −20 ML.','3d6 kol'],
      ['F','Zavřený','Lze zkusit znovu.','3d6 kol'],['S','Otevřený','Běžné otevření.','3d6 kol'],
      ['CS','Otevřený','Rychlé otevření.','Polovina 3d6 kol'],
    ])}
    <p>Keeper’s Ledger zaokrouhluje zlomkové kolo při CS nahoru. ML 65 proti Complexity 3 dává před dalšími vlivy ML 35. Po jednom CF zbývá ML 15, po druhém ML klesne na −5 a další pokus se neotevře. ${source('7, 78')}</p>
    ${heading('plavidla','Shipwright · stavba lodí')}
    ${table('Plavidla · základ na jednoho pracovníka · HMK 84', ['Plavidlo','Délka ft','Pracovní měsíce','Základní cena £'], [
      ['Dak',48,110,68],['Karúnè',60,200,120],['Kárvik',54,100,60],['Larú',60,125,75],['Larúmar',90,340,203],
      ['Nívik',36,45,27],['Pínda',15,5,3],['Raém',48,80,48],['Tálbar',24,15,10],['Vasérskåb',60,150,90],
    ])}
    <p>Pracovní měsíc znamená 24 dní. Výpočet času zohlední počet pracovníků. Hlavní hod používá Shipwright ML mistra a Woodworking SM z průměru pracovníků. Cizí styl snižuje Shipwright ML o 40, u mistra z Palíthanè nebo Tríerzònu o 20. Chelemby zná obě konstrukce a je zdrojem návrhu Karúnè. V Keeper’s Ledger se doložené úpravy času a nákladů zadávají u konkrétního projektu. ${source('84, 123')}</p>
    ${heading('psani','Psaní, opis a čtení')}
    ${table('Rozsah autorského textu · HMK 132', ['Dílo','Stran','Základní čas','Insight','Náklad (d)'],[
      ['Missive',1,'10 minut',0,3],['Tract',8,'5 dní',1,30],['Treatise',32,'1 měsíc',3,120],['Disquisition',128,'4 měsíce',5,360],
    ])}
    <p>Urči jazyk, písmo a zda autor píše sám či diktuje. Scribing používá Script (Language a Drawing). U opisu je alternativou Drawing se snížením výsledku o 2 SV. Při diktování se odečte 20 od EML Script. Retest stejného díla vyžaduje zlepšení příslušného Script nebo Language o 10 ML. ${source('83, 132')}</p>
    ${heading('elixiry','Příprava elixíru')}
    <p>Běžná příprava vyžaduje Alchemy ML 60+, známou nebo dostupnou recepturu, odpovídající dílnu a 10 + 3d6 dní. Použij Alchemy SV s Herblore a Mineralogy jako Secondary Modifiers. Mathematics SR může výsledek podpořit. U nové receptury vyžaduje vlastní vynález ML 100+. Úspěšnou dávku posuzuj podle její Alchemical Strength, konkrétního použití a následného Decay. ${source('265–269')}</p>
    <p>Počítej s přibližně 10 hodinami práce v dílně denně po celou souvislou dobu. Pomoci mohou až dva alchymisté s ML nejméně 40 a zároveň alespoň s polovinou ML hlavního alchymisty. Každý přispěje svým Indexem, společně nejvýše +10 EML. Na EML dále působí Znamení vůči konvokaci elixíru, neutrální má 0. ${source('268')}</p>
    ${table('Kvalita soukromé alchymistické dílny · HMK 268', ['Wealth','Hvězdy dílny'], ALCHEMY_WORKSHOP)}
    ${table('Výsledek přípravy · HMK 268', ['Hod','Výsledek dávky'], ALCHEMY_PREPARATION)}
    <p>Při S nebo CS v hlavním hodu přidá úspěch v Mathematics SR +1 SV. U nové receptury má vynálezce −3 SV do první úspěšné dávky. Zasvěcený následovník má −1 SV do vlastní první úspěšné dávky. Skladovaná dávka má po každých 30 dnech Decay d10 proti aktuální AS. Úspěch ubere 1 AS, neúspěch 2 AS. ${source('268')}</p>
    ${table('Požití elixíru · HMK 269', ['Aura nebo Alchemy','Úprava AS','Další účinek'], IMBIBING)}
    <p>Při požití se do hodu nebere únava ani impairment. Při AS 0 či nižší účinek zaniká. Délka se řídí jednotlivým elixírem. ${source('269–274')}</p>
    <p>Příklad. Alchemy ML 72 má Index 7. Herblore ML 43 dává −5 a Mineralogy ML 65 dává +5, proto vychází EML 72 před ostatními podmínkami. Hod 40 je CS a samotný základ SV je 8. Mathematics se vyhodnotí zvlášť. ${source('62, 268')}</p>
  `;
}

export function encyclopediaView() {
  const bodies = [creation,skills,tests,travel,health,gear,projects];
  return `<div class="journal-book-page hmk-ency-page" id="${id('uvod')}" tabindex="-1">
    <header class="folio-chapter-heading hmk-ency-title"><h1>Encyklopedie</h1><p>Pravidlová příručka k HârnMaster Kèthîra 1.2</p></header>
    <div class="hmk-ency-layout">
      <nav class="hmk-ency-contents" aria-label="Obsah Encyklopedie">
        <h2>Obsah</h2>
        <button type="button" class="hmk-ency-toggle" aria-expanded="false" aria-controls="${id('obsah')}">Obsah</button>
        <ol id="${id('obsah')}">${CHAPTERS.map(([key,title,sections])=>`<li>
          ${link(key,title)}${sections?`<ul>${sections.map(([subkey,subtitle])=>`<li>${link(subkey,subtitle)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ol>
      </nav>
      <div class="hmk-ency-chapters">
        ${CHAPTERS.map(([key,title],index)=>`<section class="hmk-ency-chapter" aria-labelledby="${id(key)}">
          <h2 id="${id(key)}" tabindex="-1">${title}</h2>${bodies[index]()}
          <p class="hmk-ency-up">${link('uvod','↑ Zpět na obsah')}</p>
        </section>`).join('')}
      </div>
    </div>
  </div>`;
}

const normalize = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function mountEncyclopedia(root) {
  const page = root.querySelector('.hmk-ency-page');
  const search = page.querySelector('[data-ency-search]');
  const group = page.querySelector('[data-ency-group]');
  const count = page.querySelector('[data-ency-count]');
  const contents = page.querySelector('.hmk-ency-contents');
  const toggle = contents.querySelector('.hmk-ency-toggle');
  const expanded = ()=>toggle.getAttribute('aria-expanded') === 'true';
  const setExpanded = open=>toggle.setAttribute('aria-expanded', String(open));
  toggle.addEventListener('click', ()=>setExpanded(!expanded()));
  contents.addEventListener('keydown', event=>{
    if(event.key==='Escape' && expanded()){
      event.preventDefault();
      setExpanded(false);
      toggle.focus();
    }
  });
  const rows = [...page.querySelectorAll('[data-ency-skill]')].map(element=>({
    element, group:element.dataset.encySkill, text:normalize(element.textContent),
  }));
  function filter() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for(const row of rows) {
      const match = (!group.value || group.value===row.group) && terms.every(term=>row.text.includes(term));
      row.element.hidden = !match;
      if(match) shown++;
    }
    count.textContent = shown? `Zobrazeno ${shown} z ${rows.length} řádků.` : 'Zadanému hledání neodpovídá žádný řádek.';
  }
  search.addEventListener('input', filter);
  group.addEventListener('change', filter);
  page.addEventListener('click', event=>{
    const anchor = event.target.closest('a[href^="#hmk-encyklopedie-"]');
    if(!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    const target = page.querySelector(anchor.getAttribute('href'));
    if(!target)return;
    event.preventDefault();
    for(const entry of contents.querySelectorAll('[aria-current]'))entry.removeAttribute('aria-current');
    const current = contents.querySelector(`a[href="${anchor.getAttribute('href')}"]`);
    current?.setAttribute('aria-current','location');
    if(contents.contains(anchor))setExpanded(false);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  });
}

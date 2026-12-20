import {SKILL_INDEX, SPECIALIZATIONS} from './skill-index.js';
import {SKILL_NOTES, OPPOSITION} from './skill-notes.js';
import {CREATION, DEVELOPMENT, TEST_TYPES, TRAVEL_STEPS, TRAVEL_MODES, TRAVEL_BRANCHES, HEALTH, PROJECTS} from './chapters.js';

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
  ['postava','Tvorba postavy',[['rozvoj','Rozvoj dovedností']]],
  ['skilly','Dovednosti a protihody'],
  ['testy','Skill Checky',[['opposed','Protihody a remízy'],['sv','Success Value'],['fate','Fate']]],
  ['cesty','Cestování',[['mody','Hvězdy a režimy'],['cestovni-vetve','Činnosti a následky']]],
  ['zdravi','Zranění a zdraví',[['lecba','Ošetření'],['expozice','Expozice a zásoby']]],
  ['obory','Obory a projekty',[['elixiry','Příprava elixíru']]],
];

const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc = value => String(value).replace(/[&<>"']/g, character=>escapes[character]);
const id = key => 'hmk-encyklopedie-'+key;
const link = (key,label) => `<a href="#${id(key)}">${esc(label)}</a>`;
const heading = (key,label) => `<h3 id="${id(key)}" tabindex="-1">${esc(label)}</h3>`;
const source = pages => `<small class="hmk-ency-source">HMK ${esc(pages)}</small>`;

function table(label, columns, rows) {
  return `<div class="hmk-ency-table-wrap"><table class="hmk-ency-table">
    <caption>${esc(label)}</caption><thead><tr>${columns.map(name=>`<th scope="col">${esc(name)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${esc(name)}</th>${cells.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
function referenceList(rows) {
  return `<dl class="hmk-ency-defs">${rows.map(([name,detail,pages])=>
    `<div><dt>${esc(name)}</dt><dd>${esc(detail)}${pages?source(pages):''}</dd></div>`).join('')}</dl>`;
}

function creation() {
  return `
    <p>Čtrnáct kroků vede od původu k hotové postavě. Stejnou posloupnost lze použít při ruční tvorbě i při čtení hotové PC nebo NPC.</p>
    <ol class="hmk-ency-steps">${CREATION.map(([name,label,detail,page])=>
      `<li><strong>${esc(label)}</strong> <span class="hmk-ency-term">${esc(name)}</span><p>${esc(detail)} ${source(page)}</p></li>`).join('')}</ol>
    <p>Přehled zahrnuje sedm původů dostupných při tvorbě v Keeper’s Ledgeru. Patří sem Human, Kúzhai, Ænarin, Sinái, Sidhé, Malákta a Nâdi. Řiď se omezeními daného původu a místa narození. ${source('20–25, 416–423')}</p>
    ${table('Hody na tělesné atributy', ['Věk','PC','NPC'],[
      ['Young','5d6, odlož dvě nejnižší','4d6, odlož nejnižší'],
      ['Mature','4d6, odlož nejnižší','3d6'],
      ['Old','3d6','4d6, odlož nejvyšší'],
    ])}
    <p>Na každý duševní atribut PC použij 4d6 a odlož nejnižší kostku. NPC hází 3d6. Po sečtení ponechaných kostek použij minimum 5 a pak příslušnou úpravu původu. ${source('38–39')}</p>
    ${heading('rozvoj','Rozvoj dovedností')}
    <p><strong>Skill Base (SB)</strong> je průměr dvou atributů. Při půlbodu zaokrouhli nahoru, je-li první atribut vyšší, jinak dolů. Například 13 a 10 dávají SB 12, v opačném pořadí SB 11.</p>
    <p><strong>Skill Multiple (SM)</strong> určuje násobek SB. Při tvorbě přidá 1 Development Point (DP) obvykle jeden SM. Dovednost se SM 0 získá první ML teprve otevřením. Nad SM 5 se další DP převádějí na Mastery Boosts podle aktuálního ML. ${source('45–49')}</p>
    ${table('Etapy rozdělování DP', ['Etapa','Co se započítává'], DEVELOPMENT)}
    <p>Během hry se rozhodni podle pravidel kampaně pro Skill Development Rolls (SDR), Experience Points (XP) nebo povolenou kombinaci. U SDR přičti k d100 Skill Base a překonej současné ML. Zvýšení o 1 ML pomocí XP obvykle stojí současný Index, minimálně 1 XP. Horní mez je SB × 7. Neosvojená dovednost má vlastní podmínky výcviku. ${source('413')}</p>
  `;
}

function oppositionText(name) {
  const relevant = OPPOSITION.filter(entry=>entry.skills.includes(name)||entry.variants?.includes(name));
  if(!relevant.length)return '<p>HMK pro běžné použití této dovednosti neurčuje pevný protihod. Použij postup dané činnosti.</p>';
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
    <p><strong>Specializace.</strong> Language, Script a Ritual mají samostatné ML pro každý jazyk, každé písmo a každou víru. Talent se zaznamenává po konkrétní schopnosti. V režimu rozdělených smyslů mají Sight, Sound a Odour společný rozvoj z Awareness a vlastní atributové základy. Shock přebírá vývoj Initiative a Dodge vývoj Melee. ${source('47–49, 57, 82, 93')}</p>
    ${Object.entries(SPECIALIZATIONS).map(([name,names])=>
      `<details class="hmk-ency-details"><summary>${esc(name)} · příklady specializací v aplikaci</summary><p>${esc(names.join(', '))}</p></details>`).join('')}
  `;
}

function tests() {
  return `
    <p><strong>ML</strong> vyjadřuje výcvik postavy. <strong>EML</strong> je cílová hodnota po započtení okolností. U většiny d100 testů je EML mezi 5 a 95. <strong>Index</strong> je ML dělené 10 a zaokrouhlené dolů. Například ML 67 má Index 6 i tehdy, když se hází proti EML 57. ${source('60–62')}</p>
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
    <p>Příklad. Guile s hodem 37 proti EML 62 dosáhne S. Intrigue s hodem 45 proti EML 48 dosáhne CS. Protistrana lež odhalí s náskokem jednoho stupně. ${source('61, 138')}</p>
    ${heading('sv','Success Value a Secondary Mastery')}
    <p>Postava s ML 67 a EML 57 hodí 40. Vyjde CS, proto je SV 6 + 1 = 7. Podle obecné tabulky SV jde o tři hvězdy. U některých činností se stejný výsledek čte z vlastní tabulky a CF může současně vyvolat zvláštní následek.</p>
    ${table('Obecná stupnice SV', ['SV','Výsledek'],[
      ['0 a méně','Bez použitelného výsledku'],['1–2','Omezený nebo vadný výsledek'],
      ['3–4','Běžný výsledek'],['5–9+','Jedna až pět hvězd navíc'],
    ])}
    <p>Secondary Modifier se počítá po pěti bodech od Indexu 5. Index 3 dává −10, Index 5 dává 0 a Index 7 dává +10. Předepsaný Secondary Modifier může v některých řemeslech dodat spolupracující odborník nebo doložený výrobek. Asistence při hlavní dovednosti je jiná možnost. Pomocník potřebuje alespoň polovinu ML hlavní postavy a přidá svůj Index. Celkový bonus asistence má strop +10. ${source('60–62')}</p>
    ${heading('fate','Fate')}
    <p>Osobní Fate Roll vyžaduje alespoň 1 Fate Point. Hod CF utratí 1 FP bez změny. F je bez změny. S zlepší výsledek o stupeň za 1 FP. Při CS se výsledek zlepší o jeden stupeň bez ztráty FP nebo o dva za 1 FP. Příslušný d10 SR může při úspěšném Fate přejít na úspěch společně se svým hlavním testem. Samostatný SR, náhodný hod a test zahrnující Aura jsou pro Fate vyloučeny. ${source('276')}</p>
  `;
}

function travel() {
  return `
    <p>Pravidlová sazba pochodu vychází ze čtyřhodinového základu HMK. V Keeper’s Ledgeru se pracuje se skutečnými minutami <strong>časovaného intervalu</strong>. Krajina, počasí a tempo určují způsob přepočtu. Jedna league odpovídá přibližně 4 km. ${source('141, 146')}</p>
    ${table('Devět kroků Trekking Routine', ['Krok','Co určit','HMK'], TRAVEL_STEPS.map(([name,text,pages],index)=>[`${index+1}. ${name}`,text,pages]))}
    ${heading('mody','Hvězdy a režimy')}
    <p>Orienteering SV 0 a méně přináší Lax i Slow, SV 1–2 jednu z těchto nevýhod. SV 3–4 dovoluje základní pohyb. Od SV 5 se podle počtu hvězd přidělují výhody. Survival CF vyvolá příslušný Survival Hazard. ${source('145–146, 148')}</p>
    ${referenceList(TRAVEL_MODES)}
    <p>Příklad. Sazba 4 league za čtyřhodinový základ po jednom zbývajícím Slow klesne na 2 league. Za jednu hodinu skutečného pohybu to odpovídá 0,5 league, tedy přibližně 2 km.</p>
    ${heading('cestovni-vetve','Činnosti a následky')}
    ${referenceList(TRAVEL_BRANCHES)}
    <p><strong>Plavba podle HMK.</strong> Voyage Routine má denní krok. Nejprve urči loď, vodní plochu, podmínky a kvalitu posádky. Seamanship popisuje práci posádky, Piloting znalost navigace. Denní odhad plavby využívá vlastní tabulky prostředí a trasy. ${source('82–84, 151–153')}</p>
    <p>Pro zdravotní výsledek nehody nebo expozice navazuje kapitola ${link('zdravi','Zranění a zdraví')}. Obecný způsob počítání hvězd je v kapitole ${link('testy','Skill Checky')}.</p>
  `;
}

function health() {
  return `
    <p>Každá rána má vlastní stav a průběh. <strong>Injury Level</strong> měří velikost rány, <strong>Healing Rate</strong> její schopnost hojení a <strong>Healing Base</strong> vychází z průměru END a WIL pacienta. Při půlbodu zaokrouhli nahoru, pokud má postava END vyšší než WIL, jinak dolů. ${source('177')}</p>
    ${table('Zdravotní postup podle příčiny', ['Stav nebo úkon','Vyhodnocení','HMK'], HEALTH)}
    ${heading('lecba','Ošetření a další průběh')}
    <p>Při volbě Treatment zohledni předepsaný postup, náčiní, ML léčitele a dobu od vzniku rány. Příklady z pravidel jsou +10 EML za zmrazený obklad u Compress a +10 EML při příštím Staunch po výsledku F stejného léčitele na stejném krvácení. ${source('178–180')}</p>
    ${table('Course podle zdravotního stavu', ['Stupeň','Změna HR','Jak pokračovat'],[
      ['CF','−2','Ověř dolní hranici podle konkrétního Course.'],
      ['F','−1','Stav obvykle pokračuje s nižším HR.'],
      ['S','+1','Ověř, zda výsledný HR dosáhl hranice zotavení.'],
      ['CS','+2','Ověř hranici zotavení a další aktuální zdravotní povinnosti.'],
    ])}
    <p>Tato stupnice platí například pro Extended Shock, Coma a Infection Course. U těchto stavů znamená HR 0 či méně smrt a HR 6 či více ukončení daného stavu. Samostatný Injury Healing Roll mění IL rány. ${source('179, 181')}</p>
    ${heading('expozice','Expozice, zásoby a spánek')}
    ${table('Počátek stavu a kontrola', ['Stav','Počátek a další kontroly','HMK'],[
      ['Starvation','Po dni bez jídla či dvou dnech s půldávkami začíná HR 5. Advance je po 3 dnech bez jídla nebo po 6 dnech na půldávkách. Úplný klid prodlouží interval na dvojnásobek.','186'],
      ['Thirst','Po dni bez potřebné vody či dvou dnech s půldávkami začíná HR 4. Advance je po dni nebo po 2 dnech na půldávkách. Úplný klid prodlouží interval na dvojnásobek.','186'],
      ['Cold Exposure','Příslušná počáteční HR a interval závisejí na suchu, vlhku či teplotě vody. Cold Shock po ponoření vyhodnoť jako první.','185'],
      ['Heat Exposure','Počáteční stav podle prostředí a kontrola Advance po 4 hodinách. Sunburn může zasáhnout jednotlivé lokace a vede ke zvláštnímu vyhodnocení.','185–186'],
      ['Sleep Deprivation','Za 24 hodin bez spánku přibývá 15 weariness, úspěch END SR snižuje přírůstek na 10. Dlouhodobá ztráta spánku může vyvolat Psyche Stress.','186'],
    ])}
    <p>Plná denní dávka jídla či vody dovolí Healing Roll odpovídajícího stavu. Běžná potřeba při aktivním cestování je přibližně 3 lb potravy a v mírných podmínkách 1 gal vody za den. Klid ji snižuje a horko zvyšuje nároky na vodu. ${source('186')}</p>
  `;
}

function projects() {
  return `
    <p>Obor určuje, kdo a s jakým zázemím může práci provést. Projekt určuje výstup, materiál, dobu a způsob vyhodnocení. Třeba u plavidla Shipwright posuzuje výrobu a Woodworking může dodat odborný příspěvek pracovníků. ${source('62, 84, 93')}</p>
    <ol><li>Urči, co vzniká a které dovednosti se použijí. Ověř potřebné ML, osvojení a případnou specializaci.</li>
    <li>Připrav materiál, vybavení a odpovídající dílnu. Pokud přispívá jiný řemeslník, uveď jeho výrobek nebo pomoc.</li>
    <li>Započítej práci do skutečných termínů. Kvalitu, množství a následky čti z tabulky konkrétní činnosti po předepsaném hodu.</li></ol>
    ${table('Přehled oborů a projektů', ['Obor','Typ práce','Podmínky a podklady','HMK'], PROJECTS)}
    ${heading('elixiry','Příprava elixíru')}
    <p>Běžná příprava vyžaduje Alchemy ML 60+, známou nebo dostupnou recepturu, odpovídající dílnu a 10 + 3d6 dní. Použij Alchemy SV s Herblore a Mineralogy jako Secondary Modifiers. Mathematics SR může výsledek podpořit. U nové receptury vyžaduje vlastní vynález ML 100+. Úspěšnou dávku posuzuj podle její Alchemical Strength, konkrétního použití a následného Decay. ${source('265–269')}</p>
    <p>Příklad. Alchemy ML 72 má Index 7. Herblore ML 43 dává −5 a Mineralogy ML 65 dává +5, proto vychází EML 72 před ostatními podmínkami. Hod 40 je CS a samotný základ SV je 8. Mathematics se vyhodnotí zvlášť. ${source('62, 268')}</p>
  `;
}

export function encyclopediaView() {
  const bodies = [creation,skills,tests,travel,health,projects];
  return `<div class="journal-book-page hmk-ency-page" id="${id('uvod')}" tabindex="-1">
    <header class="folio-chapter-heading hmk-ency-title"><h1>Encyklopedie</h1><p>Pravidlová příručka k HârnMaster Kèthîra 1.2</p></header>
    <div class="hmk-ency-layout">
      <nav class="hmk-ency-contents" aria-label="Obsah Encyklopedie"><h2>Obsah</h2>
        <ol>${CHAPTERS.map(([key,title,sections])=>`<li>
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
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  });
}

import {kinshipStanding,kinshipPenalty,conspiracyNextStep,CONSPIRACY_PERSUASION_SKILLS} from './hmk-social-routines.js?v=94.214';
import {ROUNDS_PER_MINUTE} from '../state/scheduler.js';
import {mediumConflictStep,mediumConflictTurns} from './hmk-medium-conflict-turns.js?v=94.199';
import {MEDIUM_ROUND_PHASES,mediumRemainingRounds,mediumStartPhase} from './hmk-medium-invocation.js?v=94.199';
import {knowsView,viewRounds} from './hmk-view-spell.js?v=94.190';
import {ENERGY_USES,energyWieldingProfile,energyWieldingBonus} from './hmk-ambient-energy.js?v=94.189';
import {IVASHU_SPECIES,IVASHU_PROXIMITIES,ivashuCleric,ivashuAssistants,awaitingIvashu,ivashuControlSource,ivashuControlWindow} from './hmk-ivashu-hailing.js?v=94.188';
import {energyRitePowers,energyRiteChoices,energyRiteFatePoints} from './hmk-energy-spirit-rite.js?v=94.187';
import {fishingCatchCandidate} from './hmk-fishing-catch-548.js';
import {animalTrainingCandidate} from './hmk-animal-training-548.js';
import {engineeringDesignCandidate,ENGINEERING_DESIGN_DAYS} from './hmk-engineering-design-548.js?v=94.007';
/** Skill Workbench v93.274: clearer HMK pp.60–62 separation.
 * Secondary Mastery is no longer a standalone d10-only gadget.
 */
import {availableMasteries,canResolveOpposedTie} from './hmk-skill-test-engine.js?v=94.014';
import {automaticSkillContext} from './hmk-skill-auto-context.js?v=93.979';
import {skillLoadEvidenceHTML,skillLoadModifierDisplay} from './hmk-skill-load-evidence.js';
import {skillSecondaryRoutines,skillSecondaryRoutineEligible} from './hmk-skill-secondary-routines.js';
import {specialSecondaryById,SPECIAL_SECONDARY_ROLLS,HMK_CEREMONY_STYLES} from './hmk-special-secondary-routines.js?v=94.200';
import {doctrineChoices} from './hmk-creation-doctrine.js';
import {activeDoctrineModifier,sharedDivineBenedictions} from './hmk-special-outcome-commit.js?v=94.200';
import {activeShamanSkillModifier,dueTalismanExtensions} from './hmk-shaman-talisman-state.js?v=94.182';
import {darkvisionSkillEvidence} from './hmk-alchemy-darkvision-skill.js';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=n=>n>0?'★'.repeat(Math.min(10,n)):'—';
function masteries(character,name,selected=''){const entries=availableMasteries(character,{includeGMSenses:true});return `<select name="${name}" required>${entries.map(x=>`<option value="${E(x.name)}" ${x.name===selected?'selected':''}>${E(x.name)} · ML ${x.ml}</option>`).join('')}</select>`;}
function optional(character,name){return `<select name="${name}"><option value="">— žádný —</option>${availableMasteries(character).map(x=>`<option value="${E(x.name)}">${E(x.name)} · ML ${x.ml}</option>`).join('')}</select>`;}
function fletchingSecondaryFields(rivals,firstSkill){
 const makers=rivals.flatMap(actor=>{
  const metalcraft=availableMasteries(actor).find(skill=>skill.name==='Metalcraft'&&skill.ml>0);
  return metalcraft?[{actor,metalcraft}]:[];
 });
 return `<fieldset data-fletching-secondary ${firstSkill==='Fletching'?'':'hidden'}><legend>Fletching · střely (HMK 62, 71–72)</legend>
 <label>Vyráběný předmět<select name="fletchingSVKind"><option value="">— Jiný Fletching test —</option><option value="projectiles">Šípy nebo střely do kuše</option></select></label>
 <div data-fletching-projectiles hidden>
 <label>Kdo vyrobil hroty<select name="metalcraftProvider" disabled><option value="">Testující postava · vlastní Metalcraft</option>
 ${makers.map(({actor,metalcraft})=>`<option value="${E(actor.id)}">${E(actor.name)} · Metalcraft ML ${metalcraft.ml}</option>`).join('')}</select></label>
 <p class="tiny muted">Test používá Woodworking testujícího a Metalcraft skutečného výrobce hrotů. U již hotových hrotů od jiné postavy počítejte s dvojnásobnou cenou materiálu a poloviční dobou výroby střel.</p>
 </div></fieldset>`;
}
function result(id){return `<output id="${id}" class="hsk-workbench-result hsk-result-slot" role="status" aria-live="polite">Výsledek testu se zobrazí zde.</output>`;}
function automaticPreview(actor,inventory,skill,minute=null){try{
 const ctx=automaticSkillContext({actor,inventory,name:skill,gearPolicy:'advisory'});const ml=availableMasteries(actor).find(x=>x.name===skill)?.ml??0;
 const ancestor=activeShamanSkillModifier({actor,skill,minute,inventory});
 const blessing=activeDoctrineModifier(actor,skill,minute);const parts=[['Primary ML',ml],['Secondary\u00a01 (nezvoleno)',0],['Secondary\u00a02 (nezvoleno)',0],...ctx.breakdown.map(x=>[x.label,x.value]),...(blessing?[['Doctrine Blessing',blessing]]:[]),...(ancestor?[['Ancestor Rite/Talisman',ancestor]]:[])];
 const e=Math.max(5,Math.min(95,parts.reduce((a,x)=>a+x[1],0)));
 return `<div class="hsk-calculation"><b>${E(actor.name)} · rozklad EML</b><div class="hsk-eml-trace">${parts.map(([k,v],i)=>`<span class="hsk-eml-chip"><small>${E(k)}</small><b class="${v<0?'hsk-negative':v>0?'hsk-positive':'hsk-zero'}">${skillLoadModifierDisplay(ctx,k,v,i===0)}</b></span>`).join('')} <strong class="hsk-eml-total">EML ${e}</strong></div>${skillLoadEvidenceHTML(ctx,E)}</div>`;
 }catch(e){return `<div class="hsk-calculation hsk-unready"><b>Pravidlová kontrola:</b> ${E(e.message)}<p class="tiny">Neověřené zbrojní postihy může GM výslovně posoudit v rozbalovací nabídce. Postava může test provést bez zásahu do inventáře.</p></div>`;}}
function svQuickGuide(character,selected){
 const ml=availableMasteries(character).find(x=>x.name===selected)?.ml;
 if(!Number.isSafeInteger(ml))return '';
 const idx=Math.floor(ml/10),levels=[['CF',-2],['F',-1],['S',0],['CS',1]];
 return `<div class="hsk-sv-guide"><strong>Primary ML ${ml} → Index ${idx}</strong><p class="tiny muted">Index z původního ML, nikoli z EML. Hod d100 určí CF / F / S / CS a tím úpravu SV.</p><div class="hsk-sv-outcomes">${levels.map(([lv,mod])=>{const sv=idx+mod;return `<span><b>${lv}</b> ${mod>0?'+':''}${mod} → SV ${sv} · ${stars(Math.max(0,Math.min(5,sv-4)))}</span>`;}).join('')}</div></div>`;
}
function actorsOptions(roster,selected){return roster.map(x=>`<option value="${E(x.id)}" ${x.id===selected?'selected':''}>${E(x.name)}</option>`).join('');}
function helpers(actors){return Array.from({length:Math.max(4,actors.length)},(_,i)=>`<label>Pomocník ${i+1}<select name="assist${i+1}"><option value="">— bez pomocníka —</option>${actors.map(x=>`<option value="${E(x.id)}">${E(x.name)}</option>`).join('')}</select></label>`).join('');}

export function sheetCombatActionHTML(character,roster){
 const rivals=roster.filter(c=>c.id!==character.id);
 return `<section class="panel wide hmk-sheet-combat-action"><h3>Konkrétní bojová akce → Mishap</h3><p class="muted">Napojení na jediný původní Combat průvodce podle HMK str.161,163–166. Akce, obrana i všechny fyzické hody proběhnou výhradně tam; Skill Workbench nevytvoří duplicitní hod ani Combat stav.</p><form id="hmk-sheet-combat-action-form"><div class="hsk-form-grid"><label>Akce<select name="kind"><option value="melee">Melee Strike</option><option value="missile">Missile / Volley</option><option value="press">Press – deklarovat před útokem</option><option value="trip">Trip – deklarovat před útokem</option><option value="grab">Grab – deklarovat před útokem</option></select></label><label>Protivník / cíl<select name="targetId" required><option value="">Vyberte skutečný cíl…</option>${rivals.map(c=>`<option value="${E(c.id)}">${E(c.name)}</option>`).join('')}</select></label></div><button type="submit" ${rivals.length?'':'disabled'}>Připravit v Combat – bez hodu</button></form><p class="tiny muted">Připravení vyžaduje potvrzené střetnutí, aktivní Initiative, vlastní tah a žádnou dřívější splatnou událost. Zbraň, použitou ruku, obranu (Block/Dodge/Counterstrike/Ignore) a další okolnosti pak ověří původní průvodce. Příprava nic nezapíše.</p></section>`;
}

function secondaryActivityPicker(side='A',mode='success',primary='',actor=null){
 const hasRoutines=skillSecondaryRoutines(primary,mode).some(r=>skillSecondaryRoutineEligible(r,actor,availableMasteries(actor)));
 const label=side==='B'?'Obránce – předepsaná činnost':'Předepsaná činnost se Secondary Roll';
 return `<div class="hsk-sr-activity" data-sr-side="${side}" ${hasRoutines?'':'hidden'}><label>${label}<select name="srActivity${side}"><option value="">— bez předepsaného SR —</option></select></label><p class="tiny muted" data-sr-context>Bez konkrétní činnosti se žádný TN / d10 nepřidává.</p><div data-sr-fields="${side}" hidden><div class="hsk-sr-info"><strong data-sr-name></strong><p class="tiny muted" data-sr-effect></p></div><div class="hsk-form-grid"><label>Secondary Roll · TN dle Indexu <output class="hsk-tn-readout" data-sr-tn="${side}">—</output></label><label>Hod d10 (ruční zadání)<input name="roll10${side}" type="number" min="1" max="10" step="1" disabled></label></div></div></div>`;
}
function armourDecision(prefix,{actor=null,journal=[],minute=null,campaignId=null}={}){
 const darkvisionRelevant=!!(actor&&Number.isSafeInteger(minute)&&campaignId&&darkvisionSkillEvidence({journal,campaignId,minute,actorId:actor.id}));
 const sequelae=actor?.hmk?.healthState?.ailmentSequelae||[];
 const hasSensory=sequelae.some(x=>x.active&&['deafness','blindness'].includes(x.condition));
 const phases=Number.isSafeInteger(minute)&&campaignId?new Set(journal
  .filter(row=>row.calendarCampaignId===campaignId&&(prefix==='B'||row.characterId===actor?.id))
  .flatMap(row=>mediumRemainingRounds(row,minute))):new Set();
 const phaseSelection=phases.size?`<label data-medium-awareness-phase="${prefix}">Fyzické Awareness · kolo v minutě (Medium)
  <select name="mediumAwarenessPhase${prefix}"><option value="">Vyberte kolo …</option>
  ${MEDIUM_ROUND_PHASES.map(n=>`<option>${n}</option>`).join('')}</select></label>`:'';
 return `${phaseSelection}${hasSensory?`<details class="hsk-sensory-rules"><summary>Smyslové výjimky · hluchota / slepota (jen u postižené postavy)</summary><div class="hsk-form-grid hsk-sensory-grid"><label>Sluchový základ PER/Awareness (jen při hluchotě)<select name="sensoryBasis${prefix}"><option value="">— GM určí, když je postava hluchá —</option><option value="hearing">Ano · test vyžaduje sluch → automatické CF (bez d100)</option><option value="other">Ne · test používá jiný smysl</option></select></label><label>Slepota: proveditelnost testu s DEX / AGL ve Skill Base<select name="blindnessDecision${prefix}"><option value="">— GM rozhodne, jen u slepé postavy —</option><option value="possible">Proveditelné · postih −40 EML (HMK 184)</option><option value="impossible">Nemožné · nehází se</option></select></label><label>Slepota: PER/Awareness používá zrak?<select name="visionBasis${prefix}"><option value="">— GM určí, jen u slepé postavy —</option><option value="sight">Ano · zrak je nezbytný, test nemožný</option><option value="other">Ne · založeno na jiném smyslu</option></select></label></div></details>`:''}<div class="hsk-form-grid"><label>GM situační modifier EML (±)<input name="gmModifier${prefix}" type="number" min="-1000" max="1000" step="1" placeholder="0"></label><label>Důvod GM modifikátoru<input name="gmReason${prefix}" type="text" maxlength="160" placeholder="Např. počasí, terén, okolnosti"></label></div>${darkvisionRelevant?`<details class="hsk-gm-controls"><summary>Darkvision · zrakový kontext (HMK 269–271)</summary><p class="tiny muted">Při aktivním Darkvision nebo neléčeném CF je rozhodnutí GM povinné. Citlivost na světlo platí jen pro činnost využívající zrak v jasném/přímém světle. Vidění v úplné tmě je omezeno aktuální AS × 5 stop; bez automatického bonusu k EML.</p><div class="hsk-form-grid"><label>Činnost skutečně používá zrak?<select name="darkvisionSense${prefix}"><option value="">— GM potvrdí, pokud postava má Darkvision / CF —</option><option value="sight">Ano, zrakový test</option><option value="non-sight">Ne, činnost není zraková</option></select></label><label>Osvětlení cíle / činnosti<select name="darkvisionLight${prefix}"><option value="">— GM potvrdí u zrakového testu —</option><option value="pitch-black">Úplná tma</option><option value="dim-shadow">Stín / šero</option><option value="bright">Jasné / přímé světlo</option></select></label><label>Vzdálenost cíle v úplné tmě (ft)<input name="darkvisionDistance${prefix}" type="number" min="0" max="100000" step="1" placeholder="povinné při Darkvision ve tmě"></label></div></details>`:''}<details class="hsk-gm-controls"><summary>Výjimka při nedoloženém zbrojním postihu (jen pokud je nutná)</summary><p class="tiny muted">Známé ENC, Bulk a PER postihy (HMK 112, 117, 160) se přebírají z autoritativního vybavení automaticky. Tuto výjimku otevřete pouze při nedoloženém pravidlovém údaji. Nesprávné vrstvení zde neopravujte skrytým potvrzením; nejprve upravte vybavení v Arsenal & Gear. Při chybějícím přesném postihu nesmí výsledek předstírat plné pravidlové ověření.</p><label class="hsk-check"><input type="checkbox" name="gearConfirmed${prefix}">Potvrzuji rozhodnutí GM u neověřených zbrojních postihů</label><div class="hsk-form-grid"><label>Upravené ENC podle GM<input type="number" name="gmENC${prefix}" min="0" max="500" step="5" placeholder="jen při neověřeném ENC"></label><label>Bulk postih – absolutní hodnota<input type="number" name="gmBulk${prefix}" min="0" max="500" step="5" placeholder="jen při neověřeném Bulk"></label><label>PER zbrojní postih – absolutní hodnota<input type="number" name="gmPer${prefix}" min="0" max="500" step="5" placeholder="jen při neověřeném PER"></label></div></details>`;}

function energyRitePanel(roster,actor,journal,minute,campaignId){
 const powers=energyRitePowers(actor);
 const trance=availableMasteries(actor).find(x=>x.name==='Trance');
 const rites=energyRiteChoices(journal,actor,minute,campaignId);
 const performed=journal.find(row=>row.calendarCampaignId===campaignId&&row.campaignMinute===minute&&
  row.characterId===actor.id&&row.energyRiteProof?.kind==='rite');
 const rollField=(name,faces)=>`<input type="number" name="${name}" min="1" max="${faces}" step="1">`;
 const forms=rites.map(row=>{
  const proof=row.energyRiteProof;
  const leader=roster.find(c=>c.id===row.characterId)?.name||'Šaman';
  const spirit=availableMasteries(actor).find(x=>x.name==='Spirit');
  const outsider=row.characterId!==actor.id;
  return `<form data-hmk-energy-oracle data-energy-stars="${proof.stars}" data-energy-spirit-index="${spirit?.index??0}"><h5>${E(leader)} · ${E(proof.subject)} · ${proof.stars}★</h5>
  <input type="hidden" name="riteId" value="${E(row.id)}">
  ${outsider?`<label class="hsk-check"><input type="checkbox" name="outsider"> Outsider · Spirit SR d10 proti Indexu ${spirit?.index??0} pro každou hvězdu</label>`:''}
  ${Array.from({length:proof.stars},(_,i)=>`<label>Spirit SR ${i+1}${rollField('energySpirit'+i,10)}</label><label>Orakulární d10 ${i+1}${rollField('energyOracle'+i,10)}</label>`).join('')}
  <button type="submit">${outsider?'Potvrdit účast a zapsat věštbu':'Zapsat věštbu šamana'}</button></form>`;
 }).join('');
 return `<section class="hsk-special-commits" data-hmk-gm-only><h4>Energy Spirit Rite · HMK str. 300, 305</h4>
 <p>Každá hvězda Trance SV dává šamanovi a každému účastníkovi jeden orakulární d10. Outsider k němu nejprve potřebuje úspěšný Spirit SR. Výsledek d10 vyšší než aktuální Fate Points postavy přidává bod i nad 5. Při další Energy věštbě v období 30 dnů se připisuje jen rozdíl nad předchozí nejvyšší Energy věštbu.</p>
 ${performed?`<p>${E(performed.body)}</p>`:powers.length&&trance&&!actor.hmk?.arcane?.auralShockLevels?`<form data-hmk-energy-rite>
 <label>Uložená Energy Spirit Power<select name="powerIndex">${powers.map(x=>`<option value="${x.index}">${E(x.subject)} · Anima III</option>`).join('')}</select></label>
 <p class="tiny">Trance ML ${trance.ml} · předepsaná doba obřadu ${15-trance.index} h. Kalendář před zápisem nastavte na konec obřadu.</p>
 <label>Trance d100${rollField('energyTrance',100)}</label><label>Will d100 při Trance CF${rollField('energyWill',100)}</label>
 <button type="submit">Potvrdit dokončení obřadu a zapsat Trance</button></form>` : '<p class="tiny muted">K vedení obřadu je potřeba Trance a uložená Anima III Energy Spirit Power. Trance během Aural Shock není dostupný.</p>'}
 ${forms?`<h5>Věštby dostupné pro ${E(actor.name)} · aktuálně ${energyRiteFatePoints(actor)} FP</h5>${forms}`:''}</section>`;
}

function ivashuHailingPanel(actor,journal,minute,campaignId,context){
 if(!context)return '';
 const {members,targets}=context,cleric=ivashuCleric(actor,minute),present=members.some(c=>c.id===actor.id);
 const assistants=cleric.ritual?ivashuAssistants(members,actor,cleric.ritual.ml):[];
 const diceField=name=>`<input type="number" name="${name}">`;
 const arrival=awaitingIvashu(journal,actor.id,minute,campaignId).map(row=>`<form data-hmk-ivashu-arrival data-ivashu-successes="${row.ivashuHailing.successes}">
 <h5>Příchod Ívashù · ${E(row.ivashuHailing.area)} · ${row.ivashuHailing.successes} úspěchů</h5>
 <input type="hidden" name="sourceId" value="${E(row.id)}">
 <div class="hsk-form-grid"><label>Skutečný druh<select name="species" required>${IVASHU_SPECIES.map(x=>`<option value="${E(x.id)}">${E(x.name)}</option>`).join('')}</select></label>
 <label>Počet tvorů podle rozhodnutí GM<select name="group"><option value="solitary">Jeden samotář</option><option value="per-success">Jeden za každý úspěch</option><option value="d6-per-success">d6 za každý úspěch</option></select></label></div>
 <label>Označení konkrétní skupiny (volitelné)<input name="name" maxlength="75"></label>
 <label>Počet tvorů · d6${diceField('ivashuGroupDice')}</label>
 <button type="submit">Potvrdit skutečný příchod a zařadit do Bestiáře</button></form>`).join('');
 const control=cleric.qualified&&present?targets.map(target=>{
  const known=ivashuControlSource(journal,actor.id,campaignId,target.id);
  const active=ivashuControlWindow(journal,campaignId,target.id,minute);
  if(active){
   const p=active.ivashuHailing;
   return `<p><strong>${E(target.name)}</strong> · ${p.outcome.winner==='a'?'kontrola · '+E(members.find(x=>x.id===active.characterId)?.name||'kněz'):'odolává kontrole'} · ještě ${p.until-minute} min · ${p.outcome.stars}★</p>`;
  }
  if(!availableMasteries(actor).some(x=>x.name==='Command'))return '';
  const wil=target.profile?.attributes?.wil;
  return `<form data-hmk-ivashu-control>
  <h5>Control Test · ${E(target.name)}</h5>
  <p class="tiny">${known?'Příchod po vlastním Hailing.':'Náhodné setkání · −20 EML k Ivashi (Command).'}</p>
  <input type="hidden" name="creatureId" value="${E(target.id)}">
  ${Number.isSafeInteger(wil)?`<p class="tiny">Will tvora ${wil} · ML ${wil*5}</p>`:'<label>Skutečný Will vygenerovaného tvora<input type="number" name="creatureWill" min="1" max="40" required></label>'}
  <label>Ivashi d100${diceField('ivashuLanguage')}</label><label>Will d100${diceField('ivashuWill')}</label>
  <label>Rozstřel d10${diceField('ivashuTieDice')}</label>
  <button type="submit">Potvrdit setkání a výsledek kontroly</button></form>`;
 }).join(''):'';
 return `<section class="hsk-special-commits" data-hmk-gm-only><h4>Hailing Ívashù · HMK str. 372</h4>
 <p>Ilvîrův kněz od Circle III potřebuje Ivashi a alespoň 1 Piety. Po 10 minutách se hází Ritual (Ivashi · Creativity SR). Každá získaná hvězda dává jeden Hailing d10 proti vzdálenosti nejbližšího tvora.</p>
 ${cleric.qualified&&cleric.ritual&&present&&cleric.piety>0?`<form data-hmk-ivashu-attempt>
 <p class="tiny">Ritual ML ${cleric.ritual.ml} · Ivashi ML ${cleric.language.ml} · Piety ${cleric.piety}</p>
 <div class="hsk-form-grid"><label>Stálé označení oblasti o 5 leagues<input name="area" required minlength="2" maxlength="100"></label>
 <label>Vzdálenost nejbližšího Ívashù<select name="proximity" required><option value="">— zvolte —</option>${IVASHU_PROXIMITIES.map(x=>`<option value="${x.id}">${E(x.label)} · TN ${x.tn}</option>`).join('')}</select></label></div>
 ${assistants.length?`<fieldset><legend>Přítomní pomocníci</legend>${assistants.map(x=>`<label class="hsk-check"><input type="checkbox" name="ivashuAssistant" value="${E(x.id)}"> ${E(x.name)} · Ritual ML ${x.ml}</label>`).join('')}</fieldset>`:''}
 <label>Ritual d100${diceField('ivashuRitual')}</label><label>Creativity d10${diceField('ivashuCreativity')}</label><label>Hailing d10${diceField('ivashuHailDice')}</label>
 <button type="submit">Potvrdit uplynutí 10 minut a utratit 1 Piety</button></form>`:'<p class="tiny muted">Pro volání musí být způsobilý kněz s Piety členem aktuální kampaně.</p>'}
 ${arrival}${control}
 ${cleric.qualified&&!availableMasteries(actor).some(x=>x.name==='Command')?'<p class="tiny muted">Control Test vyžaduje také Command.</p>':''}
 </section>`;
}

function ambientEnergyPanel(actor,journal,minute,campaignId){
 const profile=energyWieldingProfile(actor);
 const context={actorId:actor.id,campaignId,minute};
 const ready=profile.qualified&&Number.isSafeInteger(minute)&&!actor.hmk?.arcane?.auralShockLevels;
 const ambient=profile.spirit&&profile.free>=2;
 const stored=profile.trance?profile.stored:[];
 const diceField=name=>`<input type="number" name="${name}">`;
 const last=journal.findLast(row=>row.characterId===actor.id&&row.calendarCampaignId===campaignId&&
  row.campaignMinute<=minute&&row.ambientEnergyProof);
 return `<section class="hsk-special-commits" data-hmk-gm-only><h4>Energy Wielding · Ambient Field · HMK str. 305, 398</h4>
 <p>V Ambient Field se po deseti minutách uvnitř pole hází Spirit d100 a Trance SR d10. Neúspěšný SR sníží výsledek Spirit o jednu úroveň. Anima I/II/III vyžaduje 2/4/6 volných bodů Spirit Indexu. Síla se ihned použije.</p>
 ${profile.qualified?`<p class="tiny">Spirit Index ${profile.spirit?.index??0} · uložená zátěž ${profile.burden} · volné body ${profile.free} · Trance TN ${profile.trance?.index??0}</p>`:''}
 ${ready&&(ambient||stored.length)?`<form data-hmk-ambient-energy data-ambient-trained="${profile.trance?'yes':'no'}">
 <div class="hsk-form-grid"><label>Zdroj síly<select name="energySource">
  <option value="ambient" ${ambient?'':'disabled'}>Ambient Field</option>
  ${stored.map(p=>`<option value="stored:${p.index}" data-element="${E(p.subject)}" data-anima="${p.anima}">Uložená síla · ${E(p.subject)} · Anima ${p.anima}</option>`).join('')}</select></label>
 <label>Účinek<select name="energyUse">${Object.entries(ENERGY_USES).map(([name,power])=>`<option value="${name}" data-element="${power.element}" data-help="${E(power.help)}" data-bonus="${energyWieldingBonus(journal,context,power.element)?'20':'0'}">${power.element} · ${name}</option>`).join('')}</select></label>
 <label data-ambient-only>Úroveň a cena<select name="ambientAnima">${[1,2,3].map(level=>`<option value="${level}" ${level*2>profile.free?'disabled':''}>Anima ${level} · ${level*2} bodů</option>`).join('')}</select></label>
 <label data-ambient-only>Konkrétní Ambient Field<input name="ambientField" minlength="2" maxlength="120"></label>
 <label>Konkrétní cíl nebo oblast účinku<input name="energyTarget" required minlength="2" maxlength="120"></label></div>
 <p class="tiny muted" data-energy-help></p>
 <label>Energy Wielding d100${diceField('energyWieldingD100')}</label>
 <label>Trance SR d10${diceField('energyTranceD10')}</label><label>Will d100${diceField('energyFailureWill')}</label>
 <label data-ambient-manifestation hidden>Doložené okamžité použití síly<textarea name="energyManifestation" minlength="3" maxlength="500" rows="2" disabled></textarea></label>
 <button type="submit">Potvrdit 10 minut a zapsat účinek hodu</button></form>`:
 '<p class="tiny muted">Volání vyžaduje použitelného šamana v kampani. Pro Ambient Field jsou potřeba nejméně dva volné body Spirit Indexu.</p>'}
 ${last?`<p class="tiny"><strong>Poslední vyhodnocení</strong> · ${E(last.body)}</p>`:''}</section>`;
}

function viewSpellPanel(actor,journal,minute,campaignId,members=[]){
 if(!members.some(c=>c.id===actor.id))return '';
 const casters=members.filter(knowsView);
 const rows=journal.filter(row=>row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.viewSpellProof);
 const rolls=rows.filter(row=>row.viewSpellProof.kind==='cast').map(row=>{
  const p=row.viewSpellProof,rounds=viewRounds(rows,row,minute);
  if(!rounds.length)return '';
  return `<form data-hmk-view-round data-view-extended="${p.extended?'yes':'no'}">
   <input type="hidden" name="viewSource" value="${E(row.id)}">
   <p><strong>${E(p.point)}</strong> · ${p.distance} stop · TN ${p.si} · ${p.extended?'prodloužený':'základní'} dosah</p>
   <label>Kolo účinku v aktuální minutě<select name="viewRound">${rounds.map(round=>`<option value="${round}">${round} / ${p.si}</option>`).join('')}</select></label>
   <label class="hsk-check"><input type="checkbox" name="viewObscurity"> Ve výhledu je průsvitná mlha, dým nebo prach</label>
   <label>Prodloužený dosah d10<input type="number" name="viewRangeD10"></label>
   <label>Průsvitná překážka d10<input type="number" name="viewObscurityD10"></label>
   <button type="submit">Potvrdit výhled v tomto kole</button></form>`;
 }).join('');
 if(!casters.length&&!rows.length)return '';
 const latest=rows.findLast(row=>row.viewSpellProof.kind==='round');
 return `<section class="hsk-special-commits" data-hmk-gm-only><h4>View · Lyáhvi III · HMK str. 236</h4>
 <p>Na prodloužený dosah od SI 7 a při průsvitné překážce se hází samostatné View SR proti SI sesilatele. Každý požadovaný hod musí uspět, aby byl v daném kole jasný výhled.</p>
 ${casters.length?`<details><summary>Zapsat doložený Spellfire</summary><form data-hmk-view-cast>
 <p class="tiny">Zapište výsledek již odehraného seslání v aktuální minutě. Pro View SR potvrďte známé kouzlo, skutečný bod v přímé viditelnosti a původní hodnoty Spellfire.</p>
 <div class="hsk-form-grid"><label>Sesilatel<select name="viewCaster">${casters.map(c=>`<option value="${E(c.id)}">${E(c.name)}</option>`).join('')}</select></label>
 <label>Spell ML<input type="number" name="viewML" min="10" max="1000" required></label>
 <label>Casting EML<input type="number" name="viewEML" min="-1000" max="1000" required></label>
 <label>Spellfire d100<input type="number" name="viewCastingD100"></label>
 <label>Vzdálenost bodu ve stopách<input type="number" name="viewDistance" min="0.1" step="any" required></label>
 <label>Bod v přímé viditelnosti<input name="viewPoint" minlength="2" maxlength="120" required></label>
 <label>Kolo Spellfire v aktuální herní minutě<select name="viewPhase">${MEDIUM_ROUND_PHASES.map(n=>`<option>${n}</option>`).join('')}</select></label></div>
 <label class="hsk-check"><input name="viewTouch" type="checkbox"> Sesilatel se při seslání dotýká jiného pozorovatele (SI 8+)</label>
 <button type="submit">Potvrdit Spellfire pro ${E(actor.name)}</button></form></details>`:''}
 ${rolls}${latest?`<p class="tiny">${E(latest.body)}</p>`:''}</section>`;
}
function mediumTurnForm(actor,opening,rows,step,minute,action,fields){
 const earliest=step.side==='shade'&&step.step==='turn'?step.phase+1:step.phase;
 const phases=step.step==='decision'?[step.phase]:MEDIUM_ROUND_PHASES.filter(phase=>minute>step.minute||phase>=earliest);
 if(!phases.length)return '<p>Další tah je v následující minutě kampaně.</p>';
 const submit={attack:'Uložit výměnu Spirit Conflict',turn:'Uložit tah',possession:'Potvrdit rozhodnutí o Possession',
  release:'Ukončit Possession',schedule:'Uložit termín podle d6',recover:'Uložit Possession Recovery'}[action];
 const aural=actor.hmk?.arcane?.auralShockLevels??0;
 return `<form data-hmk-medium-turn data-medium-turn-kind="${action}" data-medium-aural="${aural}" class="hc-recovery-form">
  <input type="hidden" name="characterId" value="${E(actor.id)}">
  <input type="hidden" name="openingId" value="${E(opening.id)}">
  <input type="hidden" name="after" value="${E(rows.at(-1)?.id??opening.id)}">
  ${action==='turn'?'':`<input type="hidden" name="action" value="${action}">`}
  ${['attack','turn','recover'].includes(action)?`<label>Pětisekundové kolo <select name="phase">${phases.map(n=>`<option>${n}</option>`).join('')}</select></label>`:
   `<input type="hidden" name="phase" value="${phases[0]}">`}
  ${fields}<button type="submit">${submit}</button><output role="status" aria-live="polite"></output></form>`;
}
const mediumPossessionDie=faces=>`<div class="hc-calendar-recovery-die"><label>${faces===6?'Interval Possession Recovery d6':'Will d100'}
 <input name="die" type="number" min="1" max="${faces}" step="1" required></label>
 <button type="button" data-hmk-recovery-generate="${faces}">⚄ Vygenerovat d${faces}</button></div>`;
const mediumNote=label=>`<label>${label}<input name="note" maxlength="200"></label>`;

function mediumConflictContinuation(actor,opening,journal,minute,calendar=false){
 const rows=mediumConflictTurns(journal,opening),step=mediumConflictStep(opening,rows);
 if(minute<step.minute)return '';
 const last=rows.at(-1)?.mediumConflictProof;
 const receipt=last?`<p data-medium-turn-receipt>${E(rows.at(-1).body)}</p>`:'';
 const form=(action,fields)=>mediumTurnForm(actor,opening,rows,step,minute,action,fields);
 const aural=actor.hmk?.arcane?.auralShockLevels??0;
 const psyche=actor.hmk?.arcane?.pendingPsycheTraitChoice;
 const possessed=['possessed','waiting'].includes(step.step)||step.step==='turn'&&step.recovery;
 const death=actor.hmk?.healthState?.shock==='KIA';
 if(calendar&&!possessed)return '';
 if(possessed&&actor.hmk?.arcane?.mediumPossessionId!==opening.id)return '';
 const release=possessed?form('release',`<label>Důvod <select name="choice" required>
  <option value="">Vyberte…</option><option value="withdraw">Stín dobrovolně opustil tělo</option>
  <option value="exorcised">Doložený výsledek vyhnání stínu</option>${death?'<option value="death">Smrt těla</option>':''}
  </select></label>${mediumNote('Okolnosti podle GM')}`):'';
 if(death)return possessed?receipt+release:receipt;
 if(step.step==='closed')return receipt;
 if(step.step==='decision')return receipt+form('possession',`<p>Stín rozpustil duši média ve stejné astrální oblasti. Possession může zvolit v tomto tahu.</p>
  <label>Rozhodnutí <select name="choice" required><option value="">Vyberte…</option>
  ${minute===step.minute?'<option value="accept">Stín převezme kontrolu nad tělem</option>':''}
  <option value="decline">Stín nevyužije Possession</option></select></label>`);
 if(possessed&&step.step!=='turn'){
  const heading=`<p data-medium-possessed>${E(step.shade)} ovládá tělo · osobnost média je mute.</p>`;
  const recovery=aural>0?'<p>Nejprve dokončete denní Aural Shock Recovery v Kalendáři.</p>':
   psyche?'<p>Nejprve uzavřete volbu Psyche Traitu v Kalendáři.</p>':
   step.step==='possessed'?form('schedule',mediumPossessionDie(6)):minute<step.dueMinute?
   `<p>Will d100 bude splatný ${step.dueMinute-minute} herních minut od aktuálního času.</p>`:
   form('recover',mediumPossessionDie(100));
  return receipt+heading+recovery+release;
 }
 if(calendar)return receipt+'<p>Probuzené médium pokračuje v Skill Tests → Situační → Medium.</p>'+release;
 const side=step.side==='shade'?step.shade:actor.name;
 const awaitingFirstRecoveryAttack=step.recovery&&!step.recoveryStarted;
 const attack=step.side==='shade'||step.recovery;
 const alternate=awaitingFirstRecoveryAttack?'':form('turn',`<label>Akce <select name="action">
  <option value="pass">Pass</option>
  ${step.recovery?'':step.side==='shade'?'<option value="spirit">Jiná astrální akce stínu</option>':'<option value="physical">Fyzická akce média</option>'}
  ${step.recovery?'':'<option value="separate">Ukončit střet po rozchodu</option>'}
  </select></label>${mediumNote('Provedená akce nebo důvod ukončení')}`);
 return receipt+`<p data-medium-next-turn>Na tahu · ${E(side)}${step.bonus?' · Spirit média +20 (Critical Possession Recovery)':''}.</p>`+
  (attack?form('attack',`<p>${aural?'Aural Shock vynucuje CF média bez hodu.':
   step.side==='shade'?'Médium se brání ve vlastním těle a získá +1 SL.':'Médium útočí bez obranného bonusu +1 SL.'}</p>
   <input name="conflictShadeDie"><input name="conflictMediumDie"><input name="conflictTies">`):'')+alternate+release;
}

export function mediumPossessionCalendarHTML(actor,journal,minute,campaignId){
 const id=actor.hmk?.arcane?.mediumPossessionId;
 const opening=id&&journal.find(row=>row.id===id&&row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.mediumShadeProof);
 return opening?`<section data-medium-calendar-possession><h4>${E(actor.name)} · Possession Recovery (HMK 190)</h4>
  ${mediumConflictContinuation(actor,opening,journal,minute,true)}</section>`:'';
}

function mediumShadePanel(source,exchange,minute,actor,journal){
 const p=source.mediumInvocationProof;
 const summary=`<p>Crucial Misfire · stín zahájil Spirit Conflict v oblasti ${E(p.locale)} · kolo ${mediumStartPhase(p)}.</p>`;
 if(exchange){
  const x=exchange.mediumShadeProof;
  return `<section data-medium-conflict>${summary}<p data-medium-shade-receipt>${E(x.shade)} · d100 (${x.roll}) proti EML ${x.eml} ·
   ${E(x.shadeLevel)} proti F obránce · Windedness média +${x.windedness}.
   ${x.stars?`Stín vyhrál za ${x.stars} ★ · Aural Shock +${x.auralShock}.`:'Bez vítěze.'}</p>
   ${mediumConflictContinuation(actor,exchange,journal,minute)}</section>`;
 }
 if(minute!==source.campaignMinute)return `<section data-medium-conflict>${summary}<p>Úvodní výměna patří k minutě, kdy nastal Misfire. Výsledek staršího střetu řeší GM.</p></section>`;
 return `<section class="hsk-special-commits" data-medium-conflict>${summary}<form data-hmk-medium-shade>
  <input type="hidden" name="mediumShadeSource" value="${E(source.id)}">
  <p>HMK str. 190, 296. Aural Shock vynutí automatický CF. Obrana ve vlastním těle ho zvýší na F. Háže pouze stín.</p>
  <div class="hsk-form-grid"><label>Označení stínu<input name="shadeName" maxlength="100" required></label>
  <label>Spirit ML stínu<input name="shadeML" type="number" min="1" max="1000" step="1" required></label>
  <label>Modifikátor Spirit stínu<input name="shadeModifier" type="number" min="-100" max="100" step="1" value="0" required></label>
  <input name="shadeRoll" type="number" min="1" max="100" step="1"></div>
  <button type="submit">Uložit úvodní výměnu Spirit Conflict</button>
 </form></section>`;
}
function mediumInvocationPanel(actor,journal,minute,campaignId){
 if(!actor||!campaignId)return '';
 const mastery=availableMasteries(actor).find(x=>['Talent (Medium)','Medium'].includes(x.name));
 const history=journal.filter(row=>row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.mediumInvocationProof);
 if(!mastery&&!history.length)return '';
 const active=history.flatMap(row=>{
  const phases=mediumRemainingRounds(row,minute);
  return phases.length?[`<p data-medium-active>Účinek v této minutě · kola ${phases.join(', ')} · ${E(row.mediumInvocationProof.locale)}. Postava zůstává ve svém těle. V místní astrální oblasti může použít Spirit Sensing, Communing a Conflict. Ve fyzickém světě může přerušovaně mluvit a házet Awareness s postihem −40.</p>`]:[];
 }).join('');
 const last=history.at(-1)?.mediumInvocationProof;
 const latest=last?`<p data-medium-receipt>Poslední vyvolání · ${E(last.level)} · d100 (${last.invocation.roll}) proti EML ${last.eml}${last.misfire?' · Talent Misfire d100 ('+last.misfire.roll+')':''} · Windedness +${last.windedness} · Aural Shock +${last.auralShock}${last.duration?' · trvání '+last.duration+' kol':''}.</p>`:'';
 const exchanges=new Map(journal.filter(row=>row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.mediumShadeProof)
  .map(row=>[row.mediumShadeProof.sourceId,row]));
 const conflict=history.filter(row=>row.mediumInvocationProof.hostileShade).slice(-5).reverse()
  .map(row=>mediumShadePanel(row,exchanges.get(row.id),minute,actor,journal)).join('');
 const reason=!mastery||mastery.ml<20?'Aktivní Medium vyžaduje ML 20+.':
  actor.hmk?.arcane?.possessed?'Possession brání médiu samostatně jednat.':
  actor.hmk?.arcane?.auralShockLevels>0?'Aural Shock brání vyvolání Medium.':
  minute<10?'V Kalendáři ještě nemohla uplynout desetiminutová seance.':'';
 return `<details data-medium-panel data-hmk-gm-only><summary>Medium · aktivní seance · HMK 259–260, 262</summary>
 ${latest}${active}${conflict}${reason?`<p>${reason}</p>`:`<form data-hmk-medium-invocation>
 <p>Talent Medium · ML ${mastery.ml} · TI ${Math.floor(mastery.ml/10)}. Zapište hod po deseti minutách nepřerušeného soustředění, až Kalendář ukazuje minutu dokončení.</p>
 <div class="hsk-form-grid"><label>Místní astrální oblast<input name="mediumLocale" maxlength="120" required></label>
 <label>Pětisekundové kolo v této minutě<select name="mediumPhase">${MEDIUM_ROUND_PHASES.map(n=>`<option>${n}</option>`).join('')}</select></label>
 <input name="mediumInvocationRoll" type="number" min="1" max="100" step="1"><input name="mediumMisfire" type="number" min="1" max="100" step="1"></div>
 <label class="hsk-check"><input name="mediumNoise" type="checkbox"> Hlasitý hluk při vyvolání (−10 EML)</label>
 <label class="hsk-check"><input name="mediumSeance" type="checkbox" required> GM potvrzuje deset minut nepřerušeného soustředění v této oblasti</label>
 <button type="submit">Uložit vyvolání Medium</button></form>`}</details>`;
}
function specialSRPanel(roster,selected,journal=[],minute=null,inventory=[],campaignId=null,ivashuContext=null){
 const categories={fatigue:'Únava · HMK 149, 176',recovery:'Regenerace únavy',astral:'Astrální sekvence',arcane:'Arkánní zvláštní hody',divine:'Náboženské obřady'};
 const options=Object.entries(categories).map(([category,title])=>'<optgroup label="'+E(title)+'">'+SPECIAL_SECONDARY_ROLLS.filter(r=>r.family===category&&!['arcane-elixir-will','fatigue-sleep'].includes(r.id)).map(r=>'<option value="'+E(r.id)+'">'+E(r.name)+' · str. '+r.page+'</option>').join('')+'</optgroup>').join('');
 const pending=journal.filter(x=>x.characterId===selected&&x.skillTestProof?.type==='special-secondary-roll'&&x.skillTestProof.routineId!=='arcane-medium-passive'&&
  !journal.some(j=>j.specialOutcomeProof?.sourceId===x.id)).slice(-12).reverse();
 const actor=roster.find(c=>c.id===selected);
 const faith=actor?.hmk?.startingDoctrine?.religion||actor?.hmk?.religiousStatus?.ritualSkill?.match(/^Ritual \((.*)\)$/)?.[1]||'';
 const subjects=[...new Set(['Low','Mid','High'].flatMap(level=>{try{return doctrineChoices(faith,level)}catch(_){return []}}))];
 const shared=sharedDivineBenedictions(journal,{actor,minute,campaignId});
 const usedSharedIds=new Set(journal.filter(row=>row.characterId===selected).map(row=>row.skillTestProof?.sharedBenedictionId));
 const sharedOptions=shared.filter(x=>!usedSharedIds.has(x.id)).map(({id,proof,details})=>{
  const leader=roster.find(c=>c.id===proof.priestId);
  if(!leader)return '';
  const service=details.ceremonyName?`${details.ceremonyName} (${details.ceremonyLevel})`:'Festival';
  const first=roster.find(c=>c.id===proof.actorId)?.name;
  return `<option value="${E(id)}" data-routine="${E(proof.routineId)}">${E(service)} · ${E(leader.name)} · d100 (${E(proof.primaryResult.roll)})${first?' · první zápis: '+E(first):''}</option>`;
 }).join('');
 const availablePowers=actor?.hmk?.startingSpiritPowers?.powers||[];
 const dueTalismans=dueTalismanExtensions(actor,inventory,minute);
 const specialCommitUI=pending.map(row=>{
  const p=row.skillTestProof,id=p.routineId;
  const supported=id!=='fatigue-sleep'&&((id==='astral-recovery'&&Number.isInteger(p.spiritPowerIndex))||p.outcome.kind==='fatigue'||p.outcome.kind==='recovery'||(id==='astral-talisman'&&p.talismanGrantId&&dueTalismans.some(t=>t.sourceId===p.talismanGrantId))||['festival-style','ceremony-style','astral-rite-member'].includes(id));
  const original=shared.find(x=>x.id===p.sharedBenedictionId);
  const identity=p.sharedBenedictionId?`<p class="tiny muted">${original?`${E(original.details.ceremonyName)} · ${E(original.details.ceremonyLevel)} · převzatá Benediction`:'Původní obřad již není v aktuální minutě dostupný.'}</p>`:
   `<label>Konkrétní Ceremony (název)<input name="ceremonyName" required maxlength="100" placeholder="např. Soratir"></label><label>Skutečná úroveň Ceremony<select name="ceremonyLevel"><option value="Low">Low</option><option value="Mid">Mid</option><option value="High">High</option></select></label>`;
  const choices=original?.details.ceremonyLevel?doctrineChoices(faith,original.details.ceremonyLevel):subjects;
  const extras=id==='ceremony-style'?`${identity}<fieldset><legend>Doctrinal Subjects (jen doložené předměty)</legend>${choices.map(s=>`<label class="hsk-check"><input type="checkbox" name="subjects" value="${E(s)}">${E(s)}</label>`).join('')}</fieldset>`:
    id==='astral-recovery'?'<input type="hidden" name="spiritPowerIndex" value="'+E(p.spiritPowerIndex)+'">':
    id==='astral-rite-member'?`<label>Uložená Anima III Power vedoucího šamana<select name="powerIndex" required><option value="">— vyber Anima III —</option>${(roster.find(c=>c.id===p.priestId)?.hmk?.startingSpiritPowers?.powers||[]).map((x,i)=>({...x,i})).filter(x=>x.anima===3&&['Ancestor','Totem'].includes(x.family)).map(x=>`<option value="${x.i}">${E(x.family)} · ${E(x.subject)}</option>`).join('')}</select></label>`:
    id==='astral-talisman'?'<input type="hidden" name="talismanItemId" value="'+E(p.talismanItemId)+'">':'';
  return `<div class="hsk-verdict-section"><strong>${E(p.routineName)}</strong><p class="tiny muted">Doložený hod ${id==='astral-recovery'&&p.primaryResult?`Spirit d100 (${E(p.primaryResult.roll)}) · ${E(p.primaryResult.level)}`:`${E(p.outcome.rolls.join(', ')||'—')} · úspěchy ${p.outcome.successes}/${p.outcome.rolls.length}`} · zdroj ${E(row.id)}</p>${id==='fatigue-sleep'?'<p class="notice">Starší Endurance hod. Pro zápis celého období použijte Nedostatek spánku výše.</p>':supported?`<form data-hsk-special-commit><input type="hidden" name="sourceId" value="${E(row.id)}">${extras}${specialSecondaryById(id)?.movementMinutes>0?'<p class="tiny muted">Před hodem nastavte kalendář na konec činnosti. Airtap snižuje únavu za minuty, kdy dávka působila.</p>':id==='fatigue-sprint'?'<p class="tiny muted">Použijte pro sprint mimo průvodce Initiative, který při Double Move zapisuje únavu sám.</p>':''}<label class="hsk-check"><input type="checkbox" name="attestedPeriod" value="yes" required> GM potvrzuje, že uplynulo potřebné období / obřad skutečně proběhl a došlo k následku.</label><label class="hsk-check"><input type="checkbox" name="gmConfirmed" value="yes" required> Potvrzuji zápis do trvalého stavu postavy (pouze jednou).</label><button type="submit">Převést potvrzený následek do Character Sheet</button></form>`:`<p class="notice">Tato činnost dosud nemá bezpečný automatický zápis: samotný SR nedokládá konkrétní cíl, trvání a počáteční podmínky. Původní hod zůstává v deníku.</p>`}</div>`;
 }).join('');
 const shaman=roster.find(c=>c.id===selected),shamanPowers=shaman?.hmk?.startingSpiritPowers?.powers||[];
 const eligiblePowers=shamanPowers.map((pow,i)=>({...pow,i})).filter(pow=>pow.talisman===true&&['Ancestor','Totem'].includes(pow.family)&&!(shaman?.hmk?.liveEffects?.lostSpiritPowers||[]).includes(pow.i));
 const recipientCandidates=roster.filter(c=>c.id!==selected);
 const carried=inventory.filter(i=>recipientCandidates.some(c=>c.id===i.characterId)&&i.quantity===1&&i.snapshot?.category==='other'&&['carried','main_hand','off_hand'].includes(i.slot||'none'));
 const talismanPanel=eligiblePowers.length&&recipientCandidates.length?`<section class="hsk-special-commits"><h4>Shaman · Talisman Bestowal · HMK str. 300</h4><p class="tiny muted">Původní Trance d100 určuje S/CS/F/CF; při CF následuje Will a případný Aural Shock. V případě S/CS vznikne skutečný časovaný talisman na konkrétním předmětu příjemce. Při F se uloží 30denní zákaz dalšího pokusu. Obřad trvá 15 − Trance Index minut; GM potvrzuje skutečný čas, který aplikace sama neposouvá.</p><form id="hsk-talisman-bestowal" class="hsk-shaman-form"><div class="hsk-form-grid"><label>Uložená Spirit Power s placeným Talisman anima<select required name="talismanPower">${eligiblePowers.map(x=>`<option value="${x.i}">${E(x.family)} · ${E(x.subject)} · Anima ${E(x.anima)}</option>`).join('')}</select></label><label>Jiný příjemce<select name="talismanRecipient" required>${recipientCandidates.map(x=>`<option value="${E(x.id)}">${E(x.name||x.id)}</option>`).join('')}</select></label><label>Skutečný předmět příjemce<select name="talismanItem" required><option value="">— vyber předmět z inventáře —</option>${carried.map(x=>`<option value="${E(x.id)}">${E(roster.find(c=>c.id===x.characterId)?.name||'')} · ${E(x.snapshot?.name||'')}</option>`).join('')}</select></label><label>Trance d100 (povinný fyzický hod)<input name="talismanTranceRoll" type="number" min="1" max="100" step="1"></label><label>Will d100 (fyzický, pouze při CF Trance)<input name="talismanWillRoll" type="number" min="1" max="100" step="1"></label></div><label class="hsk-check"><input type="checkbox" name="recipientWilling" value="yes" required> Příjemce s předáním souhlasí</label><label class="hsk-check"><input type="checkbox" name="ritualElapsed" value="yes" required> GM potvrzuje dokončení obřadu a uplynutí předepsané doby</label><label class="hsk-check"><input type="checkbox" name="gmConfirmed" value="yes" required> GM potvrzuje trvalý zápis původních hodů a následků</label><button type="submit">Provést Trance Bestowal a bezpečně zapsat následek</button></form></section>`:'';
 return `<details class="hsk-special-container" open><summary>Situační Secondary Rolls – jen při skutečné události (HMK)</summary><p class="hsk-special-actor">Postava: <strong>${E(actor?.name||'—')}</strong> · tato procedura používá její skutečně uložené ML a navazující historii.</p><p class="tiny muted">Volitelné situační d10 podle konkrétní doložené události, nikoli obecná schopnost povolání. TN se načte z příslušného Skill/Attribute Indexu. U obřadů se počet Style SR odvodí z právě provedeného Ritual SV; v případech s opakovanými hody se generuje každý d10 samostatně. Samotný hod je neměnný důkaz. Po potvrzení období/obřadu lze doložené následky zapsat do autoritativního stavu postavy; kalendář se nikdy neposouvá automaticky.</p>
 <p class="tiny">Will SR proti Alchemical Dissolution se hází u konkrétního elixíru po doloženém Preparation CF. <button type="button" class="secondary hc-small" data-hsk-alchemy-calendar-982>Otevřít Alchemy v deníku postavy ↗</button></p>
 <p class="tiny">Endurance za 24 hodin bez spánku se zapisuje společně s Weariness a Psyche Stress. <button type="button" class="secondary hc-small" data-hsk-sleep-deprivation>Otevřít nedostatek spánku ↗</button></p>
 <form id="hsk-special-sr-form"><div class="hsk-form-grid"><label>Skutečná činnost podle pravidel<select name="specialRoutine">${options}</select></label>
 <label>Hod d10 / více d10 (ručně, oddělené čárkou)<input name="specialDice" type="text" maxlength="80" placeholder="např. 4, 7"><small>Zadejte všechny skutečně hozené kostky d10.</small></label></div>
 <div class="hsk-form-grid" data-special-period><label>Únava před Secondary Roll (jen při proměnlivé hodnotě)<input name="baseFatigue" type="number" min="0" max="20" step="5"></label></div>
 <div class="hsk-form-grid" data-special-divine hidden><label data-special-divine-source hidden>Benediction<select name="specialDivineSource"><option value="">Nový obřad – provést hod kněze</option>${sharedOptions}</select></label><label data-special-leader data-special-priest>Vedoucí kněz / šaman<select name="specialPriest">${actorsOptions(roster,selected)}</select></label><label data-special-leader>Ritual / Trance vedoucí postavy<select name="specialRitual"></select></label><label data-special-style>Typ obřadu<select name="specialStyle">${HMK_CEREMONY_STYLES.map(o=>`<option value="${E(o.id)}">${E(o.label)} (${E(o.skill)})</option>`).join('')}</select></label><label data-special-recovery hidden>Uložená Spirit Power<select name="specialRecoveryPower"><option value="">— vyber sílu —</option>${availablePowers.map((power,i)=>`<option value="${i}">${E(power.family)} · ${E(power.subject)}</option>`).join('')}</select></label><label><span data-special-primary-label>Primární fyzický d100 Ritual / Trance</span><input name="specialPrimaryRoll" type="number" min="1" max="100" step="1"></label><label>Fyzický Will d100 při kritickém selhání Ritual / Trance<input name="specialWillRoll" type="number" min="1" max="100" step="1"></label></div>
 <div class="hsk-form-grid" data-special-astral hidden><label><input type="checkbox" name="specialOutsider"> Účastník je outsider (vyžadují se 2 úspěšné Spirit SR)</label></div>
 <div class="hsk-form-grid" data-special-talisman hidden><label>Talisman na konci období<select name="specialTalismanItem"><option value="">— vyber talisman —</option>${dueTalismans.map(t=>`<option value="${E(t.itemId)}">${E(inventory.find(i=>i.id===t.itemId)?.snapshot?.name||t.itemId)} · ${E(t.family)} ${E(t.subject)}</option>`).join('')}</select></label></div>
 <div class="hsk-form-grid" data-special-medium hidden>
  <label>Stálé označení duše pro GM<input name="mediumSoul" maxlength="100"></label>
  <label>Aura aktivní duše<input name="mediumAura" type="number" min="1" max="200" step="1"></label>
  <label>Vzdálenost při přiblížení ve stopách<input name="mediumDistance" type="number" min="0" step="any"></label>
  <label class="hsk-check"><input name="mediumActiveSoul" type="checkbox"> Postava je ve fyzickém světě a právě vstoupila do dosahu aktivní duše v duchovním světě</label>
 </div>
 <div class="hsk-form-grid" data-special-sensitivity hidden><label>Vzdálenost od zdroje při vstupu do dosahu (ft)<input name="sensitivityDistance" type="number" min="0" step="any"></label><label class="hsk-check"><input type="checkbox" name="sensitivityConfirmed"> GM potvrzuje, že se postava právě přiblížila ke zdroji arkánní energie.</label></div>
 <div data-special-unbedded-sleep hidden><label class="hsk-check"><input type="checkbox" name="unbeddedSleep">
  Postava právě dokončila 8 hodin spánku bez použitého bedrollu.</label></div>
 <div data-special-sprint hidden><label>Pětisekundové kolo sprintu v aktuální minutě
  <select name="physicalFatigueRound"><option value="">Vyberte kolo…</option>${Array.from({length:ROUNDS_PER_MINUTE},(_,i)=>`<option>${i+1}</option>`).join('')}</select>
 </label></div>
 <div class="hsk-form-grid" data-special-festival hidden><label class="hsk-check"><input type="checkbox" name="specialSolitaryPrayer"> Solitary Prayer místo společného Festivalu</label><p class="tiny muted" data-special-solitary-will hidden></p><label>Odchylka od nejbližší Orthodox MOR podle náboženství<input name="moralityDifference" type="number" min="0" max="20" step="1" placeholder="povinné, pokud není v profilu doloženo"></label></div>
 <p class="tiny muted" data-special-description aria-live="polite"></p><button type="submit">Vyhodnotit zvláštní Secondary Roll</button></form><div id="hsk-special-result" role="status" aria-live="polite"></div><section class="hsk-special-commits"><h4>Čekající následky · oddělený potvrzený zápis</h4><p class="tiny muted">Po hodu se zde objeví převod do trvalého stavu. Vyžaduje potvrzený Kalendář, správnou postavu a nelze jej provést dvakrát. Když není doložen cíl/čas, výsledek zůstane pouze v deníku.</p>${specialCommitUI||'<p class="tiny muted">Žádný dosud neuzavřený SR.</p>'}</section>${talismanPanel}${energyRitePanel(roster,actor,journal,minute,campaignId)}${ivashuHailingPanel(actor,journal,minute,campaignId,ivashuContext)}${ambientEnergyPanel(actor,journal,minute,campaignId)}${viewSpellPanel(actor,journal,minute,campaignId,ivashuContext?.members)}${mediumInvocationPanel(actor,journal,minute,campaignId)}</details>`;
}
/** An SV by itself does not catch fish: p.71 requires independent physical
 * conditions d100 and 0/2/4 catch d10 rolls, plus an attested 4h interval.
 * The Fishing CF equipment/injury branch remains a separate pending event. */
function fishingCatchNextHTML(journal,actorId,campaignId){
 const pending=journal.filter(j=>j.characterId===actorId&&(!campaignId||j.calendarCampaignId===campaignId)&&
   fishingCatchCandidate(j.skillTestProof)&&
   !journal.some(q=>q.skillTestProof?.type==='fishing-catch'&&q.skillTestProof.originId===j.id));
 if(!pending.length)return '';
 return '<section class="hsk-special-commits"><h3>Fishing · úlovek ze skutečného SV (HMK 71)</h3>'+pending.map(j=>{
 const c=fishingCatchCandidate(j.skillTestProof),extra=c.level==='CF'?' · CF vyžaduje ještě samostatné vyhodnocení vybavení/zranění':'';
 return `<form data-hmk-fishing-catch class="hsk-critical-next"><input type="hidden" name="origin" value="${E(j.id)}"><h4>Fishing SV ${c.sv} · d100 ${c.roll}${E(extra)}</h4>
 <p>Čtyřhodinová činnost. Vyplňte skutečné podmínky (d100) a všechny předepsané d10 úlovku; počet je 0, 2 nebo 4 podle upraveného SV. Pokud GM použil jiné než doložené Secondary Modifiers, nelze výsledek domyslet.</p>
 <details class="hsk-followup-guide"><summary>Proč jsou tyto hodnoty potřebné? · HMK 71</summary><p>Fyzický <b>Conditions d100</b> nebo doložená volba GM určují revír a TN; zvolte jen jeden postup. <b>Saturation</b> snižuje podmínky pouze při doloženém přeplnění revíru. Počet skutečných <b>Catch d10</b> vychází z upraveného SV a techniky; Salt Water a Offshore platí jen ve skutečných podmínkách rybolovu. Původní Fishing SV a d100 se nepřepisují.</p></details>
 <div class="hsk-form-grid"><label>Technika<select name="technique"><option value="line">Hook and line</option><option value="bare">Bare Hands · Fishing (Dexterity), −2 SV</option><option value="net">Net · úlovek ×2</option><option value="spear">Spear · Fishing (Melee/Dexterity)</option></select></label>
 <label>Podmínky · způsob určení<select name="conditionsMode"><option value="roll">Fyzický d100</option><option value="gm">GM zvolil konkrétní podmínky</option></select></label>
 <label>Podmínky · fyzický d100 (jen pokud se hází)<input name="conditionsD100" type="number" min="1" max="100" step="1"></label>
 <label>Podmínky · GM volba (jen bez hodu)<select name="gmCondition"><option value="">— podle d100 —</option><option value="Poor">Poor · TN1</option><option value="Fair">Fair · TN3</option><option value="Average">Average · TN5</option><option value="Good">Good · TN7</option><option value="Excellent">Excellent · TN9</option></select></label>
 <label>GM snížení Conditions TN kvůli přeplněnému revíru (0–100)<input name="saturation" type="number" min="0" max="100" value="0" step="1" required></label>
 <label>d10 úlovku · všechny hody oddělené čárkou; při SV ≤0 prázdné<input name="catchD10" placeholder="např. 2, 4, 8, 10"></label></div>
 <label><input type="checkbox" name="saltWater"> Salt water · při původním CS další +1 SV místo standardního +1</label>
 <label><input type="checkbox" name="offshore"> Offshore · úlovek ×2 (navíc k síti)</label>
 <label><input type="checkbox" name="periodConfirmed" required> GM potvrzuje skutečné uplynutí čtyř hodin rybolovu</label>
 <label><input type="checkbox" name="baseSVConfirmed" required> GM potvrzuje, že v původním SV není už započten postih Bare Hands ani bonus za slanou vodu (žádné dvojí započtení)</label>
 <button type="submit">Vyhodnotit úlovek a uložit důkaz</button><output role="status" aria-live="polite"></output></form>`;
 }).join('')+'</section>';
}
/** HMK p65 Animal Training must not become a generic Animalcraft SV without the
 * follow-on d10 rolls, CRE limit or actual time, and it cannot affect combat ML
 * until the GM has identified/updated the real creature. */
export function animalTrainingNextHTML(journal,actorId,campaignId){
 const pending=journal.filter(j=>j.characterId===actorId&&(!campaignId||j.calendarCampaignId===campaignId)&&
  animalTrainingCandidate(j.skillTestProof)&&j.skillTestProof?.animalTrainingSV590?.format==='hmk-animal-training-sv-93893-v1'&&
  !journal.some(q=>q.skillTestProof?.type==='animal-training'&&q.skillTestProof.originId===j.id));
 if(!pending.length)return '';
 return '<section class="hsk-special-commits"><h3>Animalcraft · Animal Training (HMK 65)</h3>'+pending.map(j=>{
  const c=animalTrainingCandidate(j.skillTestProof);
  return `<form data-hmk-animal-training class="hsk-critical-next"><input type="hidden" name="origin" value="${E(j.id)}"><h4>${c.level==='CF'?'Pravidlový následek CF · Animalcraft · A · ':''}Animalcraft SV ${c.sv} · d100 ${c.roll}</h4>
  <p>Výcvik trvá 6 měsíců (asi 1 hodinu denně); výsledné SV: −1 není-li zvíře čerstvě narozené, −1 bylo-li divoké. Při SV 5+ následuje 1–5 skutečných d10 proti REA zvířete; případné zkrácení o 1 měsíc spotřebuje jeden d10. Opakovaný výcvik dává nové hody jen při dosažení alespoň předchozího nejlepšího hvězdného výsledku. Tato evidence sama nepřepisuje ML zvířete.</p>
  <p class="tiny hsk-followup-provenance" data-animal-training-provenance>Zdroj: původní uložený Animalcraft SV (výše). Při výběru zvířete ze stáje se ověřené REA, CRE, předchozí nejlepší hvězdy a MB načtou z jeho identifikované historie; pro jiné zvíře je třeba uvést doložené údaje. Nulové výchozí hodnoty nejsou důkazem, že nikdy nebylo cvičeno.</p>
  <details class="hsk-followup-guide"><summary>Co znamenají pole a odkud pocházejí? · HMK 65</summary><p><b>REA:</b> atribut Reasoning zvířete, hranice úspěchu každého skutečného d10. <b>CRE:</b> atribut Creativity, maximální MB = CRE/2 zaokrouhleno nahoru. <b>Předchozí ★:</b> nejlepší dřívější výcvik – ovlivňuje možnost získat nové hody při opakování. <b>Předchozí MB:</b> již dosažené Mastery Boosty zvířete, nikoli aktuální počet hvězd. <b>Training d10:</b> nové hody odpovídající upravenému SV, nikoli d100 primárního Animalcraft. <b>CF d3:</b> pouze skutečná časová komplikace po původním Critical Failure. Zvolené zvíře ve stáji poskytuje identitu a ověřené statistiky, ale samo o sobě nepotvrzuje šest měsíců výcviku.</p></details>
  <div class="hsk-form-grid"><label>Identita cvičeného zvířete<input name="animalName" maxlength="120" required></label>
  <label>REA zvířete (skutečný atribut)<input name="reasoning" type="number" min="1" max="100" step="1" required></label>
  <label>CRE zvířete (skutečný atribut)<input name="creativity" type="number" min="1" max="100" step="1" required></label>
  <label>Nejlepší předchozí počet hvězd (0–5)<input name="previousBestStars" type="number" min="0" max="5" step="1" value="0" required></label>
  <label>Dosavadní Mastery Boosty zvířete<input name="previousMasteryBoosts" type="number" min="0" max="50" step="1" value="0" required></label>
  <label>Skutečné d10 Training Rolls (oddělené čárkami)<input name="trainingD10" placeholder="např. 2, 7"></label>
  <label>Dodatečné měsíce · skutečný d3 jen při CF<input name="criticalD3" type="number" min="1" max="3" step="1"></label></div><div class="hsk-physical-d3-controls"><button type="button" class="secondary" data-animal-training-die>⚄ Vygenerovat d3</button><button type="button" class="secondary" data-animal-training-d3-confirm>Potvrdit d3</button><output data-animal-training-d3-status role="status" aria-live="polite">d3 zatím nepotvrzen.</output></div>
  <label><input type="checkbox" name="notNewborn"> Zvíře nebylo nedávno narozené (−1 SV)</label>
  <label><input type="checkbox" name="wasWild"> Zvíře bylo divoké (−1 SV)</label>
  <label><input type="checkbox" name="shorten"> Vyměnit jeden existující d10 za zkrácení výcviku o jeden měsíc</label>
  <label><input type="checkbox" name="periodConfirmed" required> GM potvrzuje dokončený výcvik, jeho čas a skutečné zvíře</label>
  <label><input type="checkbox" name="baseSVConfirmed" required> V původním SV dosud nejsou započtené postihy věku/divokosti</label>
  <button type="submit">Vyhodnotit Training Rolls a uložit důkaz</button><output role="status" aria-live="polite"></output></form>`;
 }).join('')+'</section>';
}
/** HMK p70 Engineering Design: independent Maths d10, capped Construction bonus,
 * and real designers/builders. The actual Construction Roll is another test. */
function engineeringDesignNextHTML(journal,actorId,campaignId){
 const pending=journal.filter(j=>j.characterId===actorId&&(!campaignId||j.calendarCampaignId===campaignId)&&
  engineeringDesignCandidate(j.skillTestProof)&&
  (!j.calendarSkillProjectSV591||journal.some(q=>q.id===j.calendarSkillProjectSV591.startId)&&
   !journal.some(q=>q.calendarProjectCancellation?.startId===j.calendarSkillProjectSV591.startId))&&
  !journal.some(q=>q.skillTestProof?.type==='engineering-design'&&q.skillTestProof.originId===j.id||q.calendarEngineeringDesignTiming?.sourceId===j.id));
 if(!pending.length)return '';
 return '<section class="hsk-special-commits"><h3>Engineering · Design Roll (HMK 70)</h3>'+pending.map(j=>{
  const c=engineeringDesignCandidate(j.skillTestProof);
  const project=journal.find(q=>q.id===j.calendarSkillProjectSV591?.startId)?.calendarSkillProjectStart591;
  return `<form data-hmk-engineering-design data-design-stars="${Math.min(5,Math.max(0,c.sv-4))}" class="hsk-critical-next"><input type="hidden" name="origin" value="${E(j.id)}"><h4>Engineering SV ${c.sv} · d100 ${c.roll}</h4>
  <p>Podle SV vznikne 0–5 hvězd. Za každou se hodí skutečný d10 proti Mathematics Index. První dva úspěchy dávají nejvýše +2 SV do následujícího Construction Rollu; další úspěchy zkracují dobu projektování. Náhodný časový rozptyl ±20 % je volitelný a vyžaduje dva skutečné d3.</p>
  <details class="hsk-followup-guide"><summary>Zdroj předvyplnění a nové hody · HMK 70</summary><p><b>Engineering SV</b> je již uložený výsledek výše, nikoli nové zadání. <b>Mathematics Index</b> se načítá z ověřené dovednosti návrháře při vyhodnocení. Za každou skutečnou hvězdu hoďte nové <b>Design d10</b> proti tomuto Indexu. <b>Dílo</b> určuje pravidlovou dobu z tabulky. Dva <b>d3</b> se zadávají pouze při zapnuté volitelné náhodné úpravě doby; Construction se tím ještě nevyhodnocuje.</p></details>
  <div class="hsk-form-grid"><label>Dílo<select name="edifice" required ${project?'disabled':''}>${Object.entries(ENGINEERING_DESIGN_DAYS).map(([name,days])=>`<option value="${E(name)}" ${project?.scope===name?'selected':''}>${E(name)} · ${days} dní</option>`).join('')}</select></label>
  <label>Design d10 dle hvězd · oddělené čárkami<input name="designD10" placeholder="např. 4, 7, 1"></label>
  <label>První d3 pro volitelný rozptyl času<input name="timeD3A" type="number" min="1" max="3" step="1"></label>
  <label>Druhý d3 pro volitelný rozptyl času<input name="timeD3B" type="number" min="1" max="3" step="1"></label></div>
  <label><input type="checkbox" name="randomizeTime" ${project?.engineeringRandomTime?'checked':''} ${project?'disabled':''}> GM používá volitelný náhodný rozptyl projektování ±20 %</label>
  <label><input type="checkbox" name="constructionConfirmed" required> GM potvrzuje skutečného konstruktéra i budoucí stavitele (oba přímo zapojeni do projektu)</label>
  <label><input type="checkbox" name="baseSVConfirmed" required> Původní Engineering SV nemá již započtený výsledný design bonus do Construction Rollu</label>
  <button type="submit">${project?'Uložit Design Roll a vypočítat termín':'Spočítat Design Roll'}</button><output role="status" aria-live="polite"></output></form>`;
 }).join('')+'</section>';
}
/** The latest source SV can open its specific next step immediately after
 * recording, without requiring tab navigation or repeating a primary d100. */
export function skillSpecificNextHTML(journal,actorId,campaignId,originId=null,only=null){
 const startId=originId?journal.find(row=>row.id===originId)?.calendarSkillProjectSV591?.startId:null;
 const subset=originId?journal.filter(j=>j.id===originId||j.skillTestProof?.originId===originId||
  j.calendarEngineeringDesignTiming?.sourceId===originId||(startId&&(j.id===startId||j.calendarProjectCancellation?.startId===startId))):journal;
 // UI may select one concrete continuation. Keep the complete ledger in the
 // candidate functions so earlier completion proofs still suppress used rolls.
 return (only===null||only==='fishing'?fishingCatchNextHTML(subset,actorId,campaignId):'')+
  (only===null||only==='animal'?animalTrainingNextHTML(subset,actorId,campaignId):'')+
  (only===null||only==='engineering'?engineeringDesignNextHTML(subset,actorId,campaignId):'');
}
function situationalField(name,label,control){
 return `<label hidden style="display:none!important">${label}${control.replace('@name',name)}</label>`;
}
function situationalSuccessFields(side){
 return situationalField('olfactory'+side,'Čich · HMK 66','<select name="@name" disabled><option value="">Běžný test</option><option value="odour">Čichový podnět</option></select>')+
  situationalField('performanceSource'+side,'Vystoupení ve stejné hodině · HMK 68','<select name="@name" disabled><option value="">Bez vlivu vystoupení</option></select>')+
  situationalField('cookerySource'+side,'Persuasion při podávání jídla · HMK 68','<select name="@name" disabled><option value="">Bez vlivu jídla</option></select>');
}
function situationalValueFields(){
 return situationalField('performance','Vystoupení · HMK 68','<select name="@name" disabled><option value="">Běžný SV</option><option value="yes">Vyhodnotit vliv na Persuasion</option></select>')+
  situationalField('climbAid','Jištěné lezení · HMK 67','<select name="@name" disabled><option value="">Běžný SV</option><option value="pitons">Osadit skoby</option><option value="rope-knotted">Šplh po zauzlovaném laně</option><option value="rope-bare">Šplh po hladkém laně</option></select>')+
  situationalField('anchorName','Úsek se skobami','<input name="@name" maxlength="120" disabled>')+
  situationalField('anchorFeet','Délka osazeného úseku (stopy)','<input name="@name" type="number" min="1" max="1000" disabled>')+
  situationalField('anchorMinutes','Skutečně uplynulá doba osazování (minuty)','<input name="@name" type="number" min="10" max="10000" disabled>')+
  situationalField('pitonSource','Skoby na tomto úseku','<select name="@name" disabled><option value="">Bez skob</option></select>')+
  situationalField('ropeAid','Lano jako pomůcka při výstupu · +2 SV','<input name="@name" type="checkbox" disabled>');
}
function acrobaticsContextField(){return `<label data-acrobatics-context hidden style="display:none!important">Činnost · HMK 64<select name="acrobaticsContext" disabled>
 <option value="">Běžný test</option><option value="agility-balance">Balance · cesta široká 4–6 palců</option>
 <option value="gymnastics">Gymnastics · pohybový manévr</option></select></label>`;}
function swimmingPreflightField(side='A'){return `<label data-swimming-preflight hidden style="display:none!important">Mokrý oděv · HMK 86<select name="swimmingWetENC${side==='B'?'B':''}" disabled>
 <option value="">Vyberte výstroj ve vodě…</option><option value="0">0 · bez oděvního kompletu</option>
 <option value="10">10 · Clothing Suit</option><option value="20">20 · Heavy Clothing Suit</option></select></label>`;}
function socialRoutinesHTML(actor,roster,journal,campaignId){
 const masteries=availableMasteries(actor),standing=kinshipStanding(actor);
 const penalty=kinshipPenalty(journal,actor.id);
 const outcome=(type,id=null)=>journal.findLast(row=>row.characterId===actor.id&&row.skillTestProof?.type===type&&
  (id===null||row.skillTestProof.originId===id));
 const kinship=outcome('kinship-roll')?.skillTestProof;
 const options=(entries,label)=>entries.map(entry=>`<option value="${E(entry.value)}">${E(label(entry))}</option>`).join('');
 const previous=journal.filter(row=>row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.skillTestProof?.type==='conspiracy-roll');
 const remaining=previous.find(row=>conspiracyNextStep(journal,row));
 const conspiracy=remaining??previous.at(-1),pending=remaining&&conspiracyNextStep(journal,remaining);
 const nextOptions=masteries.filter(m=>CONSPIRACY_PERSUASION_SKILLS.includes(m.name)).map(m=>({value:m.name,label:m.name+' · ML '+m.ml}));
 const socialDice='<label>Skutečný d100<input name="rollA" type="number" min="1" max="100" step="1" required></label>';
 const intrigue=masteries.find(m=>m.name==='Intrigue');
 const languageChoices=roster.flatMap(person=>availableMasteries(person).filter(m=>/^Language(?:\s*\(|:|$)/i.test(m.name)).map(m=>({
  value:JSON.stringify([person.id,m.name]),label:(person.id===actor.id?'':person.name+' · tlumočník · ')+m.name+' · Index '+m.index
 })));
 const assistants=roster.filter(person=>person.id!==actor.id).flatMap(person=>{
  const mastery=availableMasteries(person).find(m=>m.name==='Intrigue');
  return mastery&&mastery.ml*2>=intrigue?.ml?[{value:person.id,label:person.name+' · Intrigue ML '+mastery.ml}]:[];
 });
 const recent=conspiracy?.skillTestProof?.conspiracy;
 const recentRows=recent?journal.filter(row=>row.characterId===actor.id&&(row.id===conspiracy.id||row.skillTestProof?.originId===conspiracy.id)):[];
 return `<details class="panel" ${pending?'open':''}><summary>Intrigue · Conspiracy Routine · HMK 139–140</summary>
 ${recent?`<ul>${recentRows.map(row=>`<li>${E(row.body)}</li>`).join('')}</ul>`:''}
 ${pending?`<form id="skill-conspiracy-persuasion-form"><input type="hidden" name="originId" value="${E(conspiracy.id)}">
 <h4>${pending==='exposure'?'CF · ověřit riziko odhalení':'SV 3–4 · pokus o záchranu intriky'}</h4>
 <div class="hsk-form-grid"><label>Persuasion<select name="skill" required><option value="">Vyberte dovednost</option>${options(nextOptions,o=>o.label)}</select></label>${socialDice}</div>
 <button type="submit">Potvrdit Persuasion</button>
 ${pending==='salvage'?'<button type="button" class="secondary" data-conspiracy-decline>Vzdát se druhého pokusu</button>':''}<output role="status"></output></form>`:
 campaignId&&intrigue?`<form id="skill-conspiracy-form"><p>Uveďte skutečně odehranou dobu. Jako vodítko použijte den za Market Size nebo d6 hodin v malé osadě. Opakování stejného záměru po přiměřeném odstupu posuzuje GM.</p>
 <div class="hsk-form-grid"><label>Záměr<select name="task"><option value="gather">Sběr informací</option><option value="plot">Rozšířit intriku</option></select></label>
 <label>Místo<input name="location" maxlength="120" required></label><label>Předmět intriky<input name="target" maxlength="160" required></label>
 <label>Skutečně uplynulá doba (minuty)<input name="minutes" type="number" min="1" max="1000000" required></label>
 <label>Místní jazyk<select name="language" required><option value="">Vyberte jazyk nebo tlumočníka</option>${options(languageChoices,o=>o.label)}</select></label>
 <label>Vedlejší místní jazyk<select name="secondaryLanguage"><option value="0">Hlavní jazyk</option><option value="1">Vedlejší · −1 SV</option><option value="2">Vedlejší · −2 SV</option></select></label>
 <label>Rozdíl sociálních tříd (−1 SV za stupeň)<input name="classGap" type="number" min="0" max="20" value="0" required></label>
 <label>Odpovídající dovednost povolání<select name="occupation"><option value="">Bez modifikátoru</option>${options(masteries.filter(m=>m.name!=='Intrigue').map(m=>({value:m.name,label:m.name})),o=>o.label)}</select></label>
 ${assistants.length?`<label>Pomocníci (Intrigue)<select name="helpers" multiple>${options(assistants,o=>o.label)}</select></label>`:''}
 ${socialDice}</div><button type="submit">Vyhodnotit Intrigue SV</button><output role="status"></output></form>`:
 '<p>Pro Conspiracy Roll je nutná aktivní kampaň a osvojené Intrigue.</p>'}</details>
 <details class="panel"><summary>Kinship Roll · pomoc rodiny · HMK 34</summary>
 ${kinship?`<p>${E(kinship.request)} · d100 ${kinship.result.roll} · ${kinship.result.level} · ${E(kinship.result.effect)}</p>`:''}
 ${standing===null?'<p>V deníku chybí původní Estrangement.</p>':`<form id="skill-kinship-form">
 <p>Estrangement ${standing}${penalty?' · pokračující postih '+penalty:''}</p><div class="hsk-form-grid">
 <label>Žádost o pomoc<input name="request" maxlength="160" required></label>${socialDice}</div>
 <button type="submit">Vyhodnotit žádost</button><output role="status"></output></form>`}</details>`;
}
export function skillWorkbenchHTML(character,roster,inventory=[],journal=[],activeTab='secondary',calendarMinute=null,campaignId=null,selectedFollowup='none',ivashuContext=null){
 const entries=availableMasteries(character,{includeGMSenses:true}),rivals=roster.filter(c=>c.id!==character.id),first=rivals[0],firstSkill=entries[0]?.name??'';
 const last=[...journal].filter(x=>x.characterId===character.id&&x.skillTestProof&&['success-value-test','success-value-specific','secondary-mastery-value-test'].includes(x.skillTestProof.type)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
 const prior=last?.skillTestProof?.result;
 const resolvedTies=new Set(journal.filter(x=>x.skillTestProof?.type==='opposed-tiebreak').map(x=>x.skillTestProof.originSkillTestId));
 const isOpenTie=({id,skillTestProof:p})=>!!(p.comparison?.tie&&!resolvedTies.has(id)&&
  canResolveOpposedTie(p.a,p.b,{persuasion:!!p.comparison.persuasionTie}));
 const opposedTests=journal.filter(x=>x.characterId===character.id&&x.skillTestProof?.type==='opposed-success-test');
 const previousOpposed=opposedTests.find(x=>(x.skillTestProof.comparison?.persuasionTie||x.skillTestProof.sleightOfHand?.noticed===null)&&isOpenTie(x))??opposedTests.at(-1);
 const tied=previousOpposed?.skillTestProof;
 const eligibleTie=!!previousOpposed&&isOpenTie(previousOpposed);
 const requiresD10=eligibleTie&&tied.a.roll===tied.b.roll&&tied.a.ml===tied.b.ml;
 const breakHTML=eligibleTie?`<form id="skill-tiebreak-form" class="hsk-tiebreak"><input type="hidden" name="originId" value="${E(previousOpposed.id)}"><h4>${tied.sleightOfHand?.noticed===null?'Povinný rozstřel Legerdemain / Awareness · HMK str. 77':tied.comparison.persuasionTie?'Povinný rozstřel Persuasion · HMK str. 138':'Dobrovolný rozstřel · HMK str. 61'}</h4><p>${E(tied.skills?.[0]||'Skill Test')} · ${E(character.name)} proti ${E(roster.find(c=>c.id===tied.opponentId)?.name||'oponentovi')} · ${E(tied.a.level)} / ${E(tied.b.level)} · dosud <strong>remíza (0 ★)</strong>.</p><p class="tiny muted">${tied.sleightOfHand?.noticed===null?'Rozstřel určuje, zda si pozorovatel úspěšného triku všiml.':tied.comparison.persuasionTie?'U Persuasion se podle HMK str.138 rozhodují i remízy neúspěchů.':'Použij jen tam, kde konkrétní činnost vyžaduje vítěze.'} Původní d100 se neopakují. Rozstřel dává 1 ★ a zapisuje se zvlášť.</p>${requiresD10?`<p>Shodný původní d100 i ML: rozhodují dva d10. Při rovnosti d10 se oba hody opakují.</p><div class="hsk-form-grid"><label>Fyzický d10 aktivní strany<input name="tieD10A" type="number" min="1" max="10" step="1"></label><label>Fyzický d10 oponenta<input name="tieD10B" type="number" min="1" max="10" step="1"></label></div>`:`<p>Rozhodnutí proběhne podle vyššího ${tied.a.roll===tied.b.roll?'původního Primary ML':'původního d100'} bez dalších hodů.</p>`}<button type="submit">Rozhodnout remízu · 1 ★</button><output class="hsk-tiebreak-message" role="status" aria-live="polite"></output></form>`:'';
 return `<section class="panel wide hmk-skill-workbench" id="hmk-skill-workbench"><div class="topline"><div><h2>⚄ Skill Tests · HMK v1.2</h2><p class="muted">Tři pracovní panely. Primární d100 je vždy hlavní test; volitelné Secondary Modifiers upravují EML, Secondary Roll d10 a TN se aktivují jen u doložených činností HMK. Při opozici testují obě strany současně. Skutečné bojové útoky a obrany se dál řeší výhradně v Combat.</p></div><button type="button" class="secondary" data-open="${E(character.id)}">Character Sheet ↗</button></div>
 <label class="hsk-actor-chooser">Kdo provádí test (výběr postavy)<select data-skill-actor>${actorsOptions(roster,character.id)}</select><small>Registrovaná zvířata nejsou PC/NPC dovednostní postavy. Jejich výcvik, péče a vlastní ověřené hody jsou ve Stáji a zdravotních postupech.</small></label>
 ${entries.length?`<nav class="hsk-tabs" aria-label="Kategorie testů">${[['secondary','Secondary Mastery / Opposed'],['value','Success Value'],['assistance','Assistance'],['situational','Situační Secondary Rolls'],['followups','Navazující hody']].map(([id,label])=>`<button type="button" class="secondary" data-skill-tab="${id}" aria-pressed="${activeTab===id?'true':'false'}" ${activeTab===id?'data-skill-active="yes"':''}>${label}</button>`).join('')}</nav>
 <aside class="hsk-skill-rule-explainer" aria-label="Pravidla zvoleného Skill Testu">
 <div class="hsk-rule-panel" data-skill-rule="secondary" ${activeTab==='secondary'?'':'hidden'}><h3>Jak funguje Skill Test · HMK str. 60–62</h3>
 <p><b>1. Primární dovednost:</b> zvol jednu skutečně osvojenou dovednost postavy. Její uložený Mastery Level (<b>ML</b>) je výchozí hodnota. <b>Index = ⌊ML / 10⌋</b>; např. ML 72 má Index 7.</p>
 <p><b>2. Výsledné EML:</b> základní ML upraví pravidlové Secondary Modifiers, případná Assistance, únava, zatížení a doložené situační bonusy nebo postihy. Běžný test má EML v rozmezí 05–95, pokud konkrétní pravidlo nestanoví výjimku. Neaplikuj žádný bonus automaticky bez jeho zdroje.</p>
 <p><b>3. Hod d100:</b> výsledek nejvýše EML je úspěch (S), vyšší hod je neúspěch (F). Končí-li hod nulou nebo pětkou, rozhodne stejná hranice EML o kritickém úspěchu (CS) či kritickém neúspěchu (CF). Některé situace dále rozlišují CF0 a CF5.</p>
 <p><b>4. Opposed Test:</b> obě postavy hodí d100 současně; úrovně výsledků jsou CF &lt; F &lt; S &lt; CS. Vítězí vyšší úspěšná úroveň, rozdíl dává Victory Stars. Remíza je zpravidla platná, nerozhazuje se bez výslovného předpisu.</p>
 <p><b>5. Secondary Mastery:</b> Secondary Modifier = <b>(Index druhé předepsané dovednosti − 5) × 5</b> (např. Index 7 = +10; Index 4 = −5). Upravuje <em>EML</em>, nikoli původní ML. Povinná Secondary Mastery se nesmí vynechat. Odlišný Secondary Roll používá <b>d10 ≤ TN</b> bez kritických výsledků; TN bývá Index předepsané dovednosti. Doplň ho pouze, pokud jej konkrétní činnost vyžaduje.</p></div>
 <div class="hsk-rule-panel" data-skill-rule="value" ${activeTab==='value'?'':'hidden'}><h3>Success Value · HMK str. 61</h3>
 <p><b>Kdy použít:</b> souhrnný výsledek soustavné nebo dlouhodobé práce, například řemesla či cestování. Místo řady samostatných hodů se provede jediný d100 test a výsledná kvalita se vyjádří Success Value (SV).</p>
 <p><b>1. Index = ⌊původní Primary ML / 10⌋.</b> Pro SV se nepoužije Index upraveného EML. <b>2. Hod d100 proti EML</b> určí CS/S/F/CF. EML už zahrnuje oprávněné modifikátory; ty nemění původní Index.</p>
 <p><b>3. SV = Index + modifikátor výsledku:</b> CF −2, F −1, S 0, CS +1. Standardní stupnice: SV ≤0 nepoužitelný výsledek; 1–2 malá hodnota; 3–4 běžná; 5–9+ bonusová hodnota s 1 až 5 hvězdami. Konkrétní činnost může stupnici změnit.</p>
 <p><b>4. Následky CF:</b> i když výsledný SV vyjde kladný, kritické selhání může spustit zvláštní postup uvedený u dané dovednosti. Předepsaný d10 Secondary Roll je samostatný hod proti TN, nikoli další d100.</p></div>
 <div class="hsk-rule-panel" data-skill-rule="assistance" ${activeTab==='assistance'?'':'hidden'}><h3>Assistance · HMK str. 60</h3>
 <p><b>Kdo může pomoci:</b> pomocník musí skutečně ovládat tutéž dovednost s ML alespoň poloviny ML hlavního testujícího. Příklad: při Tracking ML72 může pomoci postava s Tracking ML43, nikoli ML16.</p>
 <p><b>Bonus:</b> způsobilý pomocník přidá <b>svůj Index = ⌊své ML / 10⌋</b> k EML testujícího. Celkový příspěvek všech pomocníků je omezen na <b>+10 EML</b>, bez ohledu na jejich počet.</p>
 <p><b>Omezení:</b> pomoc musí být fyzicky a pravidlově možná. Některé činnosti nepřipouštějí pomoc vůbec, jiné mají omezený počet pomocníků. Assistance nezdvihá Primary ML ani jeho Index pro Success Value a neznamená další automatický hod.</p>
 <p><b>Vyhodnocení:</b> jediný hlavní d100 se porovná s EML včetně způsobilé pomoci a ostatních doložených úprav; výsledek je CF, F, S nebo CS jako u běžného testu.</p></div>
 <div class="hsk-rule-panel" data-skill-rule="situational" ${activeTab==='situational'?'':'hidden'}><h3>Situační Secondary Rolls · HMK</h3><p>Samostatné d10 jen při konkrétní doložené události. Nejde o obecný Success Value ani další d100. Vyberte konkrétní činnost vpravo a zadejte předepsané skutečné hody; výsledek patří do původní historie postavy.</p></div>
 <div class="hsk-rule-panel" data-skill-rule="followups" ${activeTab==='followups'?'':'hidden'}><h3>Čekající navazující hody</h3><p>Každý nevyřešený následek má vlastní položku. Výběr pouze připraví formulář; nic se nezapíše do historie ani kalendáře, dokud výsledek nepotvrdíte jeho původním tlačítkem.</p><label>Vyberte konkrétní navazující hod<select data-hmk-followup-choice-598><option value="">— nejprve vyberte skutečnou situaci —</option></select></label><button type="button" class="secondary" data-hmk-followup-open-598 disabled>Otevřít vybraný navazující hod</button><p class="tiny muted" data-hmk-followup-count-598></p></div></aside>
 <div class="hsk-separated-tests">
 <section class="hsk-test-card" data-skill-section="secondary" ${activeTab==='secondary'?'':'hidden'}><h3>1. Secondary Mastery · d100 / Opposed Success Test</h3><p class="tiny muted">Secondary Mastery podle str. 62 není povinná pro každý test. Pokud ji pravidlo nevyžaduje, ponechte oba Secondary Modifiers prázdné. TN/d10 se zpřístupní jen u výslovně předepsané činnosti každé strany. Při nerozhodném výsledku se postupuje podle podmínek konkrétního pravidla; bez důvodu se remíza nepřehazuje.</p>
 <form id="skill-secondary-form"><h4>Aktivní strana (A) · ${E(character.name)}</h4><div class="hsk-form-grid"><label>Primary Skill ${masteries(character,'primary')}</label><label>Secondary Modifier 1 ${optional(character,'secondary1')}</label><label>Secondary Modifier 2 ${optional(character,'secondary2')}</label>${swimmingPreflightField()}${acrobaticsContextField()}${situationalSuccessFields('A')}<label>Skutečný fyzický d100 (povinný kromě pravidlového CF)<input name="rollA" type="number" min="1" max="100" step="1"></label></div>${secondaryActivityPicker('A','success',firstSkill,character)}${armourDecision('A',{actor:character,journal,minute:calendarMinute,campaignId})}<div data-auto-preview="a">${automaticPreview(character,inventory,firstSkill,calendarMinute)}</div>
 <label class="hsk-check hsk-opposition-toggle"><input type="checkbox" name="opposed" ${first?'':'disabled'}><span>Opposed Test – vyhodnotit také obránce / oponenta</span></label>
 <div data-hsk-defender hidden><fieldset class="hsk-defender-fields" data-hsk-defender-fields disabled><h4>Oponent (B)</h4>${first?`<div class="hsk-form-grid"><label>Postava obránce<select name="opponentId">${actorsOptions(rivals,first.id)}</select></label><small class="hsk-seduction-guidance">Charm – Seduction: účinek Aphrodisiac na oponenta se použije automaticky po výběru předepsané činnosti Seduction (HMK str. 75, 138). Ostatní použití Charm tento postih nedostane.</small><label>Konkrétní akce / protidovednost<select name="opposedAction"><option value="">— volba GM / bez předpisu —</option></select><small data-opposed-rule-guidance>U každé dovednosti lze výslovně zvolit dovednost oponenta. Předdefinované jsou jen doložené dvojice HMK.</small><small data-opposed-selection-notice role="status" aria-live="polite" hidden></small></label><label>Primary obránce <span data-opponent-skill-wrap>${masteries(first,'opponentSkill')}</span></label><label>Secondary Modifier 1 ${optional(first,'defSecondary1')}</label><label>Secondary Modifier 2 ${optional(first,'defSecondary2')}</label>${swimmingPreflightField('B')}${situationalSuccessFields('B')}<label data-skill-debate-topic hidden style="display:none!important">Dovednost k tématu rozpravy<select name="debateTopic" disabled><option value="">Vyberte dovednost</option></select></label><label>Skutečný fyzický d100 obránce<input name="rollB" type="number" min="1" max="100" step="1"></label></div>${secondaryActivityPicker('B','success',availableMasteries(first)[0]?.name||'',first)}${armourDecision('B',{actor:first,journal,minute:calendarMinute,campaignId})}<div data-auto-preview="b">${automaticPreview(first,inventory,availableMasteries(first)[0]?.name)}</div>`:'<p>Pro Opposed Test je třeba druhá uložená postava.</p>'}</fieldset></div>
 <div class="hsk-secondary-timing">SR/TN se doplní pouze po výběru doložené činnosti. Při Opposed má každá strana vlastní činnost a d10; bez nich proběhnou pouze d100.</div><button type="submit">Vyhodnotit test${first?' / Opposed':''}</button></form>${result('hsk-result-secondary')}${breakHTML}</section>
 <section class="hsk-test-card" data-skill-section="value" ${activeTab==='value'?'':'hidden'}><h3>2. Success Value · dlouhodobá činnost</h3><p class="muted">HMK str. 61: <strong>SV = Index původního Primary ML + CF (−2), F (−1), S (0) nebo CS (+1)</strong>. Úpravy EML mění šanci na úspěch d100, nikoli původní Index. Kritické selhání může mít zvláštní následky dle konkrétní dovednosti.</p><form id="skill-value-form"><div class="hsk-form-grid"><label>Primary Skill ${masteries(character,'primary')}</label>${swimmingPreflightField()}${acrobaticsContextField()}${situationalValueFields()}${situationalSuccessFields('A')}<label>Skutečný fyzický d100 (povinný kromě pravidlového CF)<input name="rollA" type="number" min="1" max="100" step="1"></label></div><div data-sv-guide>${svQuickGuide(character,firstSkill)}</div>${fletchingSecondaryFields(rivals,firstSkill)}${secondaryActivityPicker('A','value',firstSkill,character)}<fieldset data-alchemy-sv-helpers hidden><legend>Alchemy · Assistant ML40+ (HMK 268)</legend><p class="tiny muted">Nejvýše dvě skutečné postavy; bonus Index pouze při jejich ML alespoň polovině Alchemy ML výrobce; součet nejvýše +10 EML. Vyberte přesně ty, kteří byli doloženi při zahájení přípravy v deníku postavy.</p><div class="hsk-form-grid">${Array.from({length:2},(_,i)=>`<label>Pomocník ${i+1}<select name="assist${i+1}"><option value="">— bez pomocníka —</option>${rivals.filter(x=>(availableMasteries(x).find(y=>y.name==='Alchemy')?.ml??0)>=40).map(x=>`<option value="${E(x.id)}">${E(x.name)} · Alchemy ML ${availableMasteries(x).find(y=>y.name==='Alchemy').ml}</option>`).join('')}</select></label>`).join('')}</div></fieldset><fieldset data-orienteering-sv-helpers hidden><legend>Orienteering · pomoc průvodci (HMK str. 145 a 60)</legend><p class="tiny muted">Jen při skutečném Pochodu. Nejvýše dva jiní členové stejné cestovní skupiny mohou pomoci průvodci se Survival: každý musí mít Survival ML alespoň polovinu průvodcova ML. Jejich Index se přičte k EML, celkem nejvýše +10. Success Value používá nadále původní Index průvodce. Pomocníci nehází další d100.</p><div class="hsk-form-grid">${Array.from({length:2},(_,i)=>`<label>Pomocník Orienteering ${i+1}<select name="orientAssist${i+1}"><option value="">— bez pomocníka —</option>${rivals.map(x=>`<option value="${E(x.id)}">${E(x.name)} · Survival ${availableMasteries(x).find(y=>y.name==='Survival')?.ml??'neosvojeno'}</option>`).join('')}</select></label>`).join('')}</div></fieldset><details class="hsk-sv-extras"><summary>Rozšířená pravidla konkrétní činnosti (jen pokud je HMK vyžaduje)</summary><p class="tiny muted">Secondary Modifiers se použijí, jen když je požaduje činnost. Při výběru doložené činnosti se povinné dovednosti nastaví automaticky. Secondary Roll TN/d10 se zobrazuje pouze u takto označené činnosti.</p><div class="hsk-form-grid"><label>Secondary Modifier 1 ${optional(character,'secondary1')}</label><label>Secondary Modifier 2 ${optional(character,'secondary2')}</label></div></details>${armourDecision('A',{actor:character,journal,minute:calendarMinute,campaignId})}<div data-auto-preview="a">${automaticPreview(character,inventory,firstSkill,calendarMinute)}</div><label data-hmk-timed-source-591 hidden>Časovaný projekt · doložený kalendářní začátek<select name="timedProjectId"><option value="">— nejdříve zahajte projekt —</option></select><small>Časový zámek platí pouze pro vybraný projekt. Běžné SV testy zůstávají samostatné.</small></label><button type="submit">Vyhodnotit Success Value</button></form>${result('hsk-result-value')}<h4>Poslední uložený SV test</h4><div id="hsk-value-summary" class="hsk-value-display">${prior?`<b>${E(last.title)}</b><p>SV ${E(prior.sv)} · ${E(prior.svTier?.label)} · ${E(prior.level)}</p><div class="hsk-bigstars">${stars(prior.svTier?.stars??0)}</div>`:'Dosud žádný uložený SV test.'}</div></section>
 <section class="hsk-test-card" data-skill-section="assistance" ${activeTab==='assistance'?'':'hidden'}><h3>3. Assistance · skutečné vyhodnocení</h3><p class="tiny muted">HMK str. 60: pomocník musí mít ML alespoň polovinu testerova ML. Přispívá Indexem svého ML; součet bonusů Assistance nejvýše +10. Pomocníci se hodnotí ve stejné dovednosti.</p><form id="skill-assistance-form"><div class="hsk-form-grid"><label>Primární Skill ${masteries(character,'primary')}</label>${swimmingPreflightField()}<label>Skutečný fyzický d100 (povinný kromě pravidlového CF)<input type="number" name="rollA" min="1" max="100" step="1"></label>${helpers(rivals)}</div>${secondaryActivityPicker('A','success',firstSkill,character)}${armourDecision('A',{actor:character,journal,minute:calendarMinute,campaignId})}<div data-auto-preview="a">${automaticPreview(character,inventory,firstSkill,calendarMinute)}</div><button type="submit">Vyhodnotit test s Assistance</button></form>${result('hsk-result-assistance')}</section></div>${activeTab==='followups'?`<section class="hsk-followup-choice-display-598" data-hmk-followup-display-598><p class="tiny muted">Vyberte v levé nabídce konkrétní navazující hod a potvrďte jeho otevření.</p></section><div data-hmk-followup-source-598 hidden>${skillSpecificNextHTML(journal,character.id,campaignId)}</div>`:activeTab==='value'?skillSpecificNextHTML(journal,character.id,campaignId,null,selectedFollowup):''}${activeTab==='situational'?socialRoutinesHTML(character,roster,journal,campaignId)+specialSRPanel(roster,character.id,journal,calendarMinute,inventory,campaignId,ivashuContext):''}`:'<p class="notice">Postava nemá ověřené ML. Dokončete Character Creation.</p>'}
 <p class="tiny muted">CF končící nulou = CF0, pětkou = CF5. Fumble / Stumble nastane jen tam, kde to konkrétní pravidlo vyžaduje (zejména Combat). Samotné CF0/CF5 mimo takovou činnost není automatickým pádem.</p></section>`;
}

/** HMK Kèthîra pp.145–146: deterministic disadvantages of a trekking party.
 * Facts are snapshotted at watch preparation; later changes to actor state
 * must not silently rewrite that historical watch. No GM-entered 'fatigue'
 * or invented unknown load. Non-folk conveyance ENC still needs GM evidence.
 */
import {hmkHumanLocationSymbols} from './injury-special-hmk.js';
import {resolveCombatantLoad} from './combatant-load.js';
import {combatFatigueTotals} from './persistent-combat-state.js';
import {completeParalysis,blockedLimbs} from './hmk-paralysis-sequela.js';
import {trekRegisteredAnimalHealth,validateTrekAnimalHealthProof,assertTrekAnimalCanMove} from './hmk-trekking-animal-health.js';
import {animalTrekLoad,validateAnimalTrekLoadProof} from './hmk-trekking-animal-load.js';
const check=(v,msg)=>{if(!v)throw Error(msg);};
const int=n=>Number.isSafeInteger(n)&&n>=0;
const serious=w=>!w.healed&&['S','G'].includes(w.severity);
const mobilityZone=zone=>['head','torso','legs'].includes(zone);
/** One canonical human mobility derivation for both Trekking Routine and
 * Calendar Time Episodes. HMK 145: only head, torso and leg wounds cause
 * Injured / immobility; fatigue includes weakness from blood loss (HMK 176).
 * No manual status switches and no inferred unknown wound locations.
 */
export function trekPersonHealthSnapshot({id,name,healthState}={}){
 check(!!healthState,'Postava nemá doložený zdravotní stav: '+(name||id));
 const fatigue=combatFatigueTotals(healthState).total;
 const seriousWounds=(healthState.wounds||[]).filter(serious).map(w=>{
  const anatomy=hmkHumanLocationSymbols(w.location);
  check(anatomy,(name||id)+': neznámá lokace závažné rány ('+w.location+'); nelze spolehlivě odvodit Injured Mode.');
  return {id:w.id,location:w.location,severity:w.severity,zone:anatomy.zone};
 });
 const shock=healthState.alchemyDormancy?.length&&healthState.shock!=='KIA'?'UNC':healthState.shock;
 check(['NONE','STN','INC','UNC','KIA'].includes(shock), (name||id)+': neznámý Shock.');
 const comaActive=healthState.coma?.active===true;
 const extendedShockActive=!!healthState.extendedShock;
 // A healed stump still records the loss of the limb.
 const severedLegs=['left','right'].map(side=>(healthState.wounds||[]).find(w=>
  w.amputation?.severed===true&&w.side===side&&hmkHumanLocationSymbols(w.location)?.zone==='legs'));
 const bilateralLegAmputation=severedLegs.every(Boolean)?severedLegs.map(({id,location,side})=>({id,location,side})):null;
 const immobile=!!bilateralLegAmputation||seriousWounds.some(w=>w.severity==='G'&&mobilityZone(w.zone));
 // A non-grievous wound alone cannot prove that a patient is conscious.
 // The patient can accompany a cart/wagon only after an explicit GM transport declaration.
 const catatonic=healthState.morale?.state==='catatonic';
 const cannotSelfMove=catatonic||immobile||fatigue>=40||shock!=='NONE'||comaActive||extendedShockActive||
  healthState.asphyxiaComaPending?.active===true;
 return {id,name,fatigue,seriousWounds,shock,comaActive,extendedShockActive,cannotSelfMove,
  ...(catatonic?{catatonic:true}:{}),
  ...(bilateralLegAmputation?{bilateralLegAmputation}:{}),
  injured:seriousWounds.some(w=>mobilityZone(w.zone)),immobile};
}
/** v93.865: live eligibility for an ACTIVE transport operator, never for a
 * passive patient.  In particular prone by itself does not imply a Grievous
 * mobility wound; it nevertheless prevents leading a horse or passing a
 * Drover/Riding test until the character has actually stood up.  This
 * projection is NOT written into historical watch receipts. */
export function trekTravelOperatorEligibility({id,name,healthState}={}){
 const health=trekPersonHealthSnapshot({id,name,healthState});
 const reasons=[];
 if(health.catatonic)reasons.push('Catatonic brání samostatnému pohybu');
 if(health.shock==='KIA')reasons.push('postava je mrtvá (KIA)');
 else if(health.shock!=='NONE')reasons.push('Shock '+health.shock);
 if(health.comaActive||health.extendedShockActive||healthState?.asphyxiaComaPending?.active===true)
  reasons.push('Coma nebo probíhající zdravotní bezvědomí');
 if(health.fatigue>=40)reasons.push('Fatigue 40 nebo více');
 if(health.immobile)reasons.push(health.bilateralLegAmputation?
  'amputace obou dolních končetin vyžaduje převoz':'Grievous rána brání samostatnému pohybu');
 if(healthState?.posture?.prone===true)reasons.push('postava je prone a dosud nevstala');
 if(completeParalysis(healthState)||[...blockedLimbs(healthState)].some(x=>x.endsWith('-leg')))
  reasons.push('doložená paralýza brání pohybu');
 return {id,name,eligible:reasons.length===0,reasons,reason:reasons.join('; ')};
}
export function trekPartyModes({memberIds,guideId,characters=[],inventory=[],conveyance='foot',loadedByGM=false,allowCertifiedWeatherAccrual=false,drovingAnimals=[],transportedMemberIds=[]}={}){
 check(Array.isArray(memberIds)&&memberIds.length&&memberIds.length===new Set(memberIds).size&&memberIds.every(x=>typeof x==='string'&&x),
  'Vyberte jedinečné účastníky hlídky.');
 check(memberIds.includes(guideId),'Průvodce musí být součástí skupiny.');
 check(['foot','mount','cart','wagon'].includes(conveyance),'Nepodporovaný způsob cesty.');
 // Animal ENC is never inferred from a folk inventory. Only explicitly
 // identified, measured droving animals can cancel Loaded in exchange for fatigue.
 check(Array.isArray(drovingAnimals),'Naložená zvířata musí být doložena jednotlivě.');
 const animalIds=new Set();
 const animals=drovingAnimals.map(a=>{
  check(a&&typeof a.id==='string'&&a.id.trim().length>0&&!animalIds.has(a.id)&&
   typeof a.droverId==='string'&&memberIds.includes(a.droverId),
   'Každé naložené zvíře potřebuje jedinečné jméno, doložené ENC a honáka ve skupině.');
  animalIds.add(a.id);
  check(!memberIds.includes(a.id),'Zvíře nesmí být zároveň vedeno jako pěší člen skupiny: '+a.id);
  const actor=characters.find(c=>c.id===a.id);
  const load=animalTrekLoad({animal:a,actor});
  const health=actor&&!actor.hmk?.livestockBreed?trekRegisteredAnimalHealth(actor):null;
  assertTrekAnimalCanMove(health);
  return {id:a.id,enc:load.enc,droverId:a.droverId,loaded:load.enc>=20,
   ...(load.encCalculation?{encCalculation:load.encCalculation}:{}),...(health?{health}:{})};
 });
 const members=memberIds.map(id=>{
  const actor=characters.find(c=>c.id===id);
  check(actor?.hmk?.healthState,'Postava není připravena: '+id);
  const health=trekPersonHealthSnapshot({id,name:actor.name,healthState:actor.hmk.healthState});
  const load=conveyance==='foot'?resolveCombatantLoad({character:actor,inventory}):null;
  // An incomplete inventory is UNKNOWN, not an automatically unloaded character.
  const enc=load?.encReady===true?load.modifiedENC:null;
  const minimum=load?.knownMinimumENC??null;
  const loaded=conveyance==='foot'&&(enc!==null?enc>=10:minimum!==null&&minimum>=10);
  return {...health,modifiedENC:enc,minimumENC:enc===null?minimum:null,
   loaded,loadUnresolved:conveyance==='foot'&&enc===null&&!loaded};
 });
 check(Array.isArray(transportedMemberIds)&&new Set(transportedMemberIds).size===transportedMemberIds.length&&
  transportedMemberIds.every(id=>memberIds.includes(id)), 'Přeprava: neplatný nebo duplicitní pacient.');
 const needTransport=members.filter(x=>x.cannotSelfMove);
 check(!members.some(x=>x.shock==='KIA'),'Zemřelá postava není aktivním členem cestovní epizody.');
 check(!members.some(x=>x.id===guideId&&(x.shock!=='NONE'||x.comaActive||x.extendedShockActive)),
  'Průvodce ve Shock nebo Coma nemůže vykonávat Orienteering. Zvolte aktivního průvodce.');
 check(!members.some(x=>x.id===guideId&&(x.immobile||x.catatonic)),
  'Průvodce bez schopnosti samostatného pohybu vyžaduje převoz. Zvolte aktivního průvodce.');
 check(!needTransport.length||['cart','wagon','mount'].includes(conveyance),
  needTransport.map(x=>x.name).join(', ')+': nemůže se pohybovat vlastní silou; zvolte doložený převoz na zajištěném koni či vozidle.');
 check(transportedMemberIds.length===needTransport.length&&needTransport.every(x=>transportedMemberIds.includes(x.id)),
  'GM musí výslovně potvrdit přepravu každého pacienta, který se nemůže pohybovat vlastní silou.');
 const tooTired=members.find(x=>x.fatigue>=40);
 // Only the ORIGINAL at-departure fatigue may disqualify a watch. A post-watch
 // weather outcome can cross 40 after the party already travelled. The caller
 // may suppress this check ONLY while verifying a saved party snapshot, which
 // must then prove every subsequent fatigue increment against Weather evidence.
 check(allowCertifiedWeatherAccrual||!tooTired||['cart','wagon','mount'].includes(conveyance)&&transportedMemberIds.includes(tooTired?.id),
  tooTired?.name+': Fatigue ≥ 40 – nelze se samostatně přesouvat; vyžaduje převoz (HMK 145).');
 const immobile=members.find(x=>x.immobile);
 check(!immobile||['cart','wagon','mount'].includes(conveyance)&&transportedMemberIds.includes(immobile.id),
  immobile?.name+': Grievous zranění hlavy, trupu nebo nohy vyžaduje převoz (HMK 145).');
 const unresolved=members.filter(x=>x.loadUnresolved);
 check(conveyance!=='foot'||!unresolved.length||loadedByGM===true,
  'Zatížení nelze bezpečně vypočítat ('+unresolved.map(x=>x.name).join(', ')+'). Doplňte STR/váhy inventáře nebo potvrďte Loaded Mode (konzervativní varianta).');
 check(!(loadedByGM===true&&!unresolved.length&&!members.some(x=>x.loaded)&&!animals.some(x=>x.loaded)&&!['mount','cart','wagon'].includes(conveyance)),
  'Všechny hodnoty ENC jsou doložené pod hranicí Loaded; ruční Loaded Mode nelze přidat bez pravidlového důvodu.');
 // Registered animals contribute their LIVE, separately recorded fatigue and injuries
 // to group Slow Modes. No trekking fatigue is generated for animals (HMK 150).
 const wearied=members.some(x=>x.fatigue>=20)||animals.some(a=>a.health?.fatigue>=20);
 const injured=members.some(x=>x.injured)||animals.some(a=>a.health?.injured);
 const loaded=members.some(x=>x.loaded)||animals.some(x=>x.loaded)||loadedByGM===true;
 // HMK p.122: oxen pulling a cart/wagon add ONE inherent Slow Mode.
 // Not assumed from an unidentified animal with only a legacy final ENC.
 const bovineSlow=['cart','wagon'].includes(conveyance)&&animals.some(a=>
  (a.encCalculation?.breed??a.health?.breed)==='bovine');
 const forcedSlow=Number(wearied)+Number(injured)+Number(bovineSlow);
 return {format:'hmk-trek-party-modes-v1',memberIds:[...memberIds].sort(),guideId,conveyance,animals,
  transportedMemberIds:[...transportedMemberIds].sort(),
  members,wearied,injured,loaded,bovineSlow,forcedSlow,manualLoaded:loadedByGM===true,
  loadUnresolved:unresolved.map(x=>x.id),sourcePages:[112,145,146,150,167,176,355]};
}
/** Verifies internal consistency of immutable party snapshots without comparing
 * later actor wounds, encumbrance or fatigue against an old time. */
export function validateTrekPartySnapshot(p){
 check(p?.format==='hmk-trek-party-modes-v1'&&Array.isArray(p.memberIds)&&Array.isArray(p.members)&&
  p.memberIds.length===p.members.length&&p.memberIds.length>0&&p.memberIds.includes(p.guideId)&&
  p.memberIds.every((id,i)=>typeof id==='string'&&id&&(i===0||p.memberIds[i-1]<id))&&
  new Set(p.members.map(m=>m.id)).size===p.members.length&&p.members.every(m=>p.memberIds.includes(m.id)&&int(m.fatigue)&&
  typeof m.injured==='boolean'&&typeof m.immobile==='boolean'&&typeof m.loaded==='boolean'&&
  (m.modifiedENC===null||int(m.modifiedENC))&&(m.minimumENC===null||int(m.minimumENC))&&typeof m.loadUnresolved==='boolean'&&
  Array.isArray(m.seriousWounds)&&m.seriousWounds.every(w=>typeof w.id==='string'&&w.id&&
   ['S','G'].includes(w.severity)&&hmkHumanLocationSymbols(w.location)?.zone===w.zone)),
 'Nekonzistentní doklad členství a stavu cestovní skupiny.');
 const animals=p.animals??[]; // Legacy v93.511 watches have no animal records.
 check(Array.isArray(animals)&&new Set(animals.map(a=>a.id)).size===animals.length&&
  animals.every(a=>a&&typeof a.id==='string'&&a.id&&int(a.enc)&&
   typeof a.droverId==='string'&&p.memberIds.includes(a.droverId)&&!p.memberIds.includes(a.id)&&
   a.loaded===(a.enc>=20)&&
   (a.encCalculation===undefined||validateAnimalTrekLoadProof(a.encCalculation,a.enc,a.health?.breed??a.encCalculation.breed))&&
   (a.health===undefined||validateTrekAnimalHealthProof(a.health,a.id))&&
   (!a.health||(a.health.fatigue<40&&!a.health.immobile&&!a.health.comaActive&&
    !a.health.extendedShockActive&&a.health.shock==='NONE'))),
  'Naložení jednotlivých zvířat neodpovídá doloženému ENC.');
 check(p.wearied===(p.members.some(m=>m.fatigue>=20)||animals.some(a=>a.health?.fatigue>=20))&&
  p.injured===(p.members.some(m=>m.injured)||animals.some(a=>a.health?.injured))&&
  // Missing bovineSlow belongs to pre-v93.562 immutable snapshots: preserve
  // their recorded travel evidence without silently retroactive penalties.
  (p.bovineSlow===undefined||(typeof p.bovineSlow==='boolean'&&p.bovineSlow===
    (['cart','wagon'].includes(p.conveyance)&&animals.some(a=>(a.encCalculation?.breed??a.health?.breed)==='bovine'))))&&
  p.forcedSlow===Number(p.wearied)+Number(p.injured)+Number(p.bovineSlow===true)&&
  p.members.every(m=>m.injured===m.seriousWounds.some(w=>mobilityZone(w.zone))&&
   (m.bilateralLegAmputation===undefined||
    (Array.isArray(m.bilateralLegAmputation)&&m.bilateralLegAmputation.length===2&&
     m.bilateralLegAmputation.every((w,i)=>w&&typeof w.id==='string'&&w.id&&
      w.side===['left','right'][i]&&hmkHumanLocationSymbols(w.location)?.zone==='legs')&&
     m.bilateralLegAmputation[0].id!==m.bilateralLegAmputation[1].id))&&
   m.immobile===(!!m.bilateralLegAmputation||m.seriousWounds.some(w=>w.severity==='G'&&mobilityZone(w.zone)))&&
   m.loaded===(p.conveyance==='foot'&&(m.modifiedENC!==null?m.modifiedENC>=10:m.minimumENC!==null&&m.minimumENC>=10))&&
   m.loadUnresolved===(p.conveyance==='foot'&&m.modifiedENC===null&&!m.loaded))&&
  typeof p.manualLoaded==='boolean'&&p.loaded===(p.manualLoaded||p.members.some(m=>m.loaded)||animals.some(a=>a.loaded))&&
  !(p.conveyance!=='foot'&&p.members.some(m=>m.loaded))&&
  !(p.conveyance==='foot'&&p.manualLoaded&&!p.loadUnresolved.length&&!p.members.some(m=>m.loaded)&&!animals.some(a=>a.loaded))&&
  !(p.members.some(m=>m.immobile||m.fatigue>=40||m.cannotSelfMove)&&!['cart','wagon'].includes(p.conveyance))&&
  (p.transportedMemberIds===undefined||(Array.isArray(p.transportedMemberIds)&&
   new Set(p.transportedMemberIds).size===p.transportedMemberIds.length&&
   p.transportedMemberIds.every(id=>p.memberIds.includes(id))&&
   JSON.stringify(p.transportedMemberIds)===JSON.stringify([...p.transportedMemberIds].sort())&&
   p.members.every(m=>m.cannotSelfMove===undefined||
    m.cannotSelfMove===p.transportedMemberIds.includes(m.id)&&
   (m.shock===undefined||['NONE','STN','INC','UNC','KIA'].includes(m.shock))&&
   (m.comaActive===undefined||typeof m.comaActive==='boolean')&&
   (m.extendedShockActive===undefined||typeof m.extendedShockActive==='boolean')&&
   (m.shock===undefined||m.cannotSelfMove===
    (m.catatonic===true||m.immobile||m.fatigue>=40||m.shock!=='NONE'||m.comaActive===true||m.extendedShockActive===true)))))&&
  JSON.stringify(p.loadUnresolved)===JSON.stringify(p.members.filter(m=>m.loadUnresolved).map(m=>m.id)),
  'Změněné doložené postihy skupiny.');
 return true;
}

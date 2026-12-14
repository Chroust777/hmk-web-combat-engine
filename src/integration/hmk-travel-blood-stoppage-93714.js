/** HMK v1.2 p.178 – calendar-minute Blood Stoppage for confirmed Travel
 * injuries. Shares the ORIGINAL bleeding, Shock and fatigue rules but does
 * not invent combat rounds, open an encounter, or reuse its combat forms.
 * A committed five-minute preparation is necessary for a Stoppage roll.
 */
import {SL,successLevel} from '../rules/tests.js';
import {TREATMENTS} from '../rules/healing.js?v=94.299';
import {bloodStoppageResult,bloodLossAdvanceTransition,multipleBleederStaunchModifier} from '../rules/bleeding.js?v=94.264';
import {SHOCK_STATE,resolveShockReroll,resolveStunnedRecovery} from '../rules/shock.js';
import {combatFatigueTotals,validateCombatState,initialCombatState} from './persistent-combat-state.js';
import {medicalOriginOfWound,calendarBloodShockCause,isNoncombatMedicalOrigin} from './hmk-medical-origin.js?v=94.264';
import {verifiedNoncombatComaCause} from './hmk-noncombat-coma-cause-93753.js?v=94.264';
import {weatherPhysicianCandidates} from './hmk-weather-healer.js?v=94.268';
import {herbPotionEffectAt} from './hmk-herbal-administration.js';
const check=(ok,message)=>{if(!ok)throw Error(message)};
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const limb=new Set(['sh','shoulder','ua','upper arm','el','elbow','fo','forearm','ha','hand',
 'th','thigh','kn','knee','ca','calf','ft','foot']);
const folkNames=new Set(['human','ænarin','aenarin','kúzhai','kuzhai','malákta','malakta',
 'nâdi','nadi','sinái','sinai','sidhé','sidhe']);
const shockName=x=>Object.keys(SHOCK_STATE).find(k=>SHOCK_STATE[k]===x);
const slName=x=>Object.keys(SL).find(k=>SL[k]===x);
const campaignId=clock=>clock?.campaignId||`legacy:${clock?.events?.[0]?.id||''}`;
function sourceAnchor(clock,actorId,woundId){
 return (clock?.anchors||[]).find(a=>a.kind==='wound'&&a.characterId===actorId&&a.woundId===woundId)||null;
}
function sourceWound(state,woundId){
 validateCombatState(state);
 check(state.shock!=='KIA','Po úmrtí se Blood Stoppage ani Blood Loss nevyhodnocuje');
 const w=state.wounds.find(x=>x.id===woundId&&x.bleeding===true&&!x.healed);
 check(!!w,'Vybraná rána není aktivní Bleeder');
 check(isNoncombatMedicalOrigin(medicalOriginOfWound(w,state.events)),
  'Krvácení nevzniklo v Cestování; bojové krvácení spravuje původní Combat');
 return w;
}
export function travelBleedingTerm({clock,actorId,wound,state}={}){
 check(clock&&integer(clock.minute,0,1e9),'Chybí skutečný kalendářní čas');
 check(wound?.id&&actorId,'Chybí totožnost pacienta nebo rány');
 check(isNoncombatMedicalOrigin(medicalOriginOfWound(wound,state?.events||[])),
  'Rána nemá doložený cestovní nebo povětrnostní původ');
 const anchor=sourceAnchor(clock,actorId,wound.id);
 check(anchor?.source==='confirmed-health'&&anchor.combatEventId===wound.originEventId,
  'Pětiminutový Bleeder musí mít automatickou kotvu původní potvrzené zdravotní události');
 check(anchor&&integer(anchor.minute,0,1e9)&&anchor.minute<=clock.minute,
  'Cestovní Bleeder nemá původní doloženou minutu vzniku');
 // HMK pp.178,180: whenever a *confirmed* Treatment actually generates
 // bleeding on a previously nonbleeding wound, a fresh 5-minute interval starts
 // at that Treatment's attested end, not at the original injury or an archived
 // Staunch. This includes F/CF SUR/Grievous EXT, but also a treatment-table
 // bleeding result such as G5 Edge SUR CS with low Physician Index. Do not
 // infer an onset from an unconfirmed or untimed Treatment record.
 const treatmentBleeders=(wound.healing?.treatments||[]).filter(t=>
  state?.events?.some(e=>e.type==='injury-treatment'&&e.details?.woundId===wound.id&&
   e.details?.bleedingAfterTreatment===true&&
   e.details?.roll===t.physicianRoll&&e.details?.physicianIndex===t.physicianIndex&&
   e.details?.procedureTime?.endMinute===t.procedureTime?.endMinute&&
   e.details?.procedureTime?.startMinute===t.procedureTime?.startMinute&&
   e.details?.procedureTime?.gmConfirmed===true&&t.procedureTime?.gmConfirmed===true));
 const untreated=state?.events?.find(e=>e.type==='injury-untreated'&&
  e.details?.woundId===wound.id&&e.details?.untreatedBleeder===true&&e.details?.bleedingAfterTreatment===true);
 const untreatedResolution=untreated&&clock.events?.find(e=>e.type==='resolution'&&e.kind==='hmk-treatment-form'&&
  e.sourceEventId===untreated.id&&e.characterId===actorId);
 let bleedingAnchorMinute=untreatedResolution?.minute??anchor.minute;
 check(integer(bleedingAnchorMinute,anchor.minute,clock.minute),
  'Chybí doložená minuta vzniku krvácení při potvrzení rány bez ošetření');
 if(treatmentBleeders.length){
  const last=treatmentBleeders.at(-1),end=last.procedureTime?.endMinute;
  check(integer(end,anchor.minute,clock.minute)&&
   integer(last.procedureTime?.startMinute,anchor.minute,end-1),
   'Chybí doložený okamžik nového krvácení po Treatment; nelze použít původní úraz');
  bleedingAnchorMinute=end;
 }else if((wound.healing?.treatments||[]).some(t=>t.surgeryBleeder===true||t.result?.bleeding===true)){
  // An old or damaged record that asserts a surgical Bleeder but lacks the
  // linked immutable event must never reuse the original injury as its onset.
  throw Error('Chybí potvrzený Treatment doklad pro nové krvácení');
 }
 const compoundOnset=state?.events?.findLast(e=>['frost-amputation-treatment','infection-amputation-treatment'].includes(e.type)&&
  e.details?.compound?.reopenedBleederId===wound.id&&e.details?.procedureTime?.gmConfirmed===true);
 if(compoundOnset){
  const end=compoundOnset.details.procedureTime.endMinute;
  check(integer(end,anchor.minute,clock.minute)&&clock.events?.some(e=>e.type==='resolution'&&
   e.characterId===actorId&&e.sourceEventId===compoundOnset.id&&e.minute===end),
   'Chybí doložený čas krvácení po zhoršení původní rány při amputaci');
  bleedingAnchorMinute=Math.max(bleedingAnchorMinute,end);
 }
 const accidentOnset=state?.events?.findLast(e=>e.type==='travel-accident-injury'&&
  e.details?.compound?.reopenedBleederId===wound.id);
 if(accidentOnset){
  const origin=accidentOnset.details.originMinute;
  const newWoundAnchor=sourceAnchor(clock,actorId,accidentOnset.details.woundId);
  check(integer(origin,anchor.minute,clock.minute)&&newWoundAnchor?.source==='confirmed-health'&&
   newWoundAnchor.combatEventId===accidentOnset.id&&newWoundAnchor.minute===origin,
   'Chybí doložený čas krvácení po zhoršení starší rány při cestovní nehodě');
  bleedingAnchorMinute=Math.max(bleedingAnchorMinute,origin);
 }
 // A previous completed bleed may retain its archived nextDueMinute. Only
 // replace that plan when a *later verified* Treatment made the wound bleed
 // again and the old treatment has no in-progress five-minute Staunch.
 const saved=wound.travelBlood;
 const stalePrior=bleedingAnchorMinute>anchor.minute&&saved?.nextDueMinute<bleedingAnchorMinute+5;
 if(stalePrior)check(saved.campaignId===campaignId(clock)&&saved.plan===null,
  'Předchozí krvácení musí být úplně uzavřené ve stejné kampani');
 const prior=stalePrior?null:saved;
 if(prior){
  check(prior.campaignId===campaignId(clock)&&integer(prior.nextDueMinute,bleedingAnchorMinute+5,1e9)&&
    prior.nextDueMinute>=bleedingAnchorMinute+5&&(prior.nextDueMinute-bleedingAnchorMinute)%5===0,
   'Blood Stoppage: nekonzistentní časový plán nebo cizí kampaň');
  if(prior.plan)check(integer(prior.plan.startMinute,bleedingAnchorMinute,1e9)&&
    prior.plan.dueMinute===prior.nextDueMinute&&prior.plan.startMinute+5===prior.plan.dueMinute,
   'Doba skutečného ošetření není přesně 5 minut');
 }
 return {anchorMinute:bleedingAnchorMinute,dueMinute:prior?.nextDueMinute??bleedingAnchorMinute+5,
  plan:prior?.plan??null,periodMinutes:5};
}
function availableHealer({patient,wound,healer,party}){
 check(healer?.id,'Léčitel nebyl vybrán');
 const candidate=weatherPhysicianCandidates({patient,wound,party,requireHigherTreatmentIndex:false,includeUnavailable:true})
  .find(x=>x.id===healer.id);
 check(candidate,'Léčitel musí být postava aktuální kampaně s Physician ML');
 check(!candidate.unavailable,'Léčitel není způsobilý: '+candidate.unavailable+'.');
 return candidate;
}
function bloodML(patient){
 const h=patient?.hmk||{};
 // HMK 178 explicit exception: beasts other than Folk test Blood Loss at ML50,
 // including an individually registered horse (NOT its printed STR ×5).
 if(h.verifiedMountedBreed&&h.livestockOwnerId)return 50;
 const isFolk=typeof h.isFolk==='boolean'?h.isFolk:
  folkNames.has(String(h.folk||'').trim().toLowerCase())?true:null;
 check(typeof isFolk==='boolean','Blood Loss: není doloženo, zda je pacient Folk');
 if(!isFolk)return 50;
 check(integer(h.attributes?.str,1,40),'Blood Loss: chybí skutečný Strength pacienta');
 return h.attributes.str*5;
}
function ensureNoIgnoredCoagulant(journal,camp,minute,patientId,woundId){
 // A combat-anchored Coagulant cannot silently be assumed to use Calendar
 // minutes. Refuse the roll rather than discard a genuinely active bonus.
 for(const row of journal||[]){
  const a=row.calendarHerbPotionAdminister;
  if(row.calendarCampaignId!==camp||a?.herbType!=='coagulant'||a.targetId!==patientId||
    a.woundId!==woundId||row.campaignMinute>minute)continue;
  const effect=herbPotionEffectAt(a,minute);
  if(effect.status==='active')throw Error('Aktivní Coagulant: chybí ověřený převod jeho bojové časové osy na minuty Cestování; Blood Loss nelze vyhodnotit s odhadnutým bonusem.');
 }
}
function note(s,eventId,type,minute,details){
 check(typeof eventId==='string'&&eventId&&!s.events.some(e=>e.id===eventId),
  'Duplicitní zdravotní událost');
 const sourceWound=s.wounds.find(w=>w.id===(details.woundId??details.sourceId));
 const origin=medicalOriginOfWound(sourceWound,s.events);
 check(isNoncombatMedicalOrigin(origin),'Zdravotní doklad musí zachovat ověřený původ cestovní rány');
 s.events.push({id:eventId,type,round:s.lastRound,details:{...details,
  domain:origin,campaignMinute:minute,sourcePage:178}});
 validateCombatState(s);
}
/** Start treatment at the onset of one five-minute interval, not afterwards. */
export function beginTravelBloodStoppage({clock,state,patient,healer,party=[],woundId,
 method,hasBandage=false,hasWater=false,hasNeedleThread=false,hasHeatedTool=false,
 tourniquet=false,eventId,gmConfirmed=false}={}){
 check(gmConfirmed===true,'GM musí potvrdit skutečné zahájení léčby');
 check(state&&patient?.id&&healer?.id,'Chybí léčitel nebo zdravotní stav');
 const w=sourceWound(state,woundId),term=travelBleedingTerm({clock,actorId:patient.id,wound:w,state});
 check(term.dueMinute-clock.minute===5,
  'Pětiminutové ošetření musí začít na počátku doloženého intervalu (nelze jej zpětně předstírat)');
 check(!term.plan,'Tato rána už má rozpracovaný Blood Stoppage');
 const h=availableHealer({patient,wound:w,healer,party});
 check(['sta','cau'].includes(method),'Dovoleno pouze Staunch nebo Cauterisation');
 if(method==='sta'){
  check(hasBandage===true&&hasWater===true,'Staunch včetně Clean & Dress vyžaduje obvaz a vodu');
  if(w.severity==='S'&&['e','edge','p','point'].includes(String(w.aspect).toLowerCase()))
   check(hasNeedleThread===true,'Serious Edge/Point vyžaduje jehlu a nit');
  check(!tourniquet||limb.has(String(w.location).toLowerCase()),
   'Turniket (+20) lze použít jen na končetině');
 }else check(hasHeatedTool===true&&!tourniquet,
  'Cauterisation vyžaduje rozžhavený kovový nástroj (bez turniketu)');
 const s=structuredClone(state),target=s.wounds.find(x=>x.id===woundId);
 target.travelBlood={campaignId:campaignId(clock),nextDueMinute:term.dueMinute,
  plan:{startMinute:clock.minute,dueMinute:term.dueMinute,healerId:h.id,
   method,hasBandage,hasWater,hasNeedleThread,hasHeatedTool,tourniquet}};
 note(s,eventId,'travel-blood-stoppage-start',clock.minute,{woundId,healerId:h.id,
  startMinute:clock.minute,dueMinute:term.dueMinute,method,campaignId:campaignId(clock)});
 return {state:s,dueMinute:term.dueMinute};
}
export function travelStaunchBonus(state,woundId,healerId,term){
 if(!healerId)return 0;
 // An F grants the bonus to this healer's next Staunch on this bleeder.
 // Another healer, a Blood Loss-only period and Cauterisation do not spend it.
 const previous=state.events.findLast(e=>{
  const d=e.details;
  return e.type==='travel-blood-stoppage'&&d?.woundId===woundId&&d.healerId===healerId&&
   d.periodEndMinute>term.anchorMinute&&d.periodEndMinute<term.dueMinute&&
   (d.method==='sta'||d.physicianSL==='F');
 });
 return previous?.details.physicianSL==='F'&&!previous.details.stopped?
  bloodStoppageResult(SL.F).nextStaunchBonus:0;
}
export function travelBloodStoppageEML({clock,state,patient,healer,party,wound:w,plan}){
 check(plan&&healer?.id===plan.healerId,'Léčitel se od zahájení změnil');
 const h=availableHealer({patient,wound:w,healer,party});
 // Actual, immutable treatment-start receipts across ALL campaign members;
 // not a manually entered approximation and not just this patient's sheet.
 const claims=new Set();
 for(const actor of party){
  const medical=actor.id===patient.id?state:actor.hmk?.healthState;
  for(const e of medical?.events??[]){
   if(e.type!=='travel-blood-stoppage-start'||e.details?.healerId!==h.id||
     e.details?.dueMinute!==plan.dueMinute||e.details?.campaignId!==campaignId(clock))continue;
   claims.add(actor.id+'::'+e.details.woundId);
  }
 }
 const simultaneous=claims.size;
 check(simultaneous>=1&&simultaneous<=100&&claims.has(patient.id+'::'+w.id),
  'Souběžné ošetření musí mít skutečné potvrzené začátky pro celou kampaň');
 const fatigue=combatFatigueTotals(healer.hmk?.healthState??initialCombatState()).total;
 const bonus=plan.method==='cau'?TREATMENTS.cau.bloodStoppageBonus:
  plan.tourniquet?TREATMENTS.sta.tourniquetBonus:0;
 const term=travelBleedingTerm({clock,actorId:patient.id,wound:w,state});
 const repeat=plan.method==='sta'?travelStaunchBonus(state,w.id,h.id,term):0;
 return h.ml+(h.veterinaryModifier??0)-fatigue+bonus+repeat+multipleBleederStaunchModifier(simultaneous);
}
/** Resolve one scheduled period. An explicitly acknowledged overdue period
 * keeps its original end time and records the actual time of entry separately. */
export function completeTravelBleedingInterval({clock,state,patient,healer=null,party=[],
 woundId,mode,physicianRoll=null,strengthRoll=null,journal=[],eventId,gmConfirmed=false,confirmOverdue=false,confirmInterrupted=false}={}){
 check(gmConfirmed===true,'GM musí potvrdit skutečné hody v termínu');
 check(patient?.id&&clock,'Chybí pacient nebo Kalendář');
 const w=sourceWound(state,woundId),term=travelBleedingTerm({clock,actorId:patient.id,wound:w,state});
 check(clock.minute>=term.dueMinute,
  'Blood Loss / Blood Stoppage ještě není splatný');
 if(clock.minute>term.dueMinute)
  check(confirmOverdue===true,'Potvrďte zápis hodů ke zmeškanému intervalu');
 for(const prior of state.wounds){
  if(prior.id===woundId||!prior.bleeding||prior.healed||
     !isNoncombatMedicalOrigin(medicalOriginOfWound(prior,state.events)))continue;
  const pending=travelBleedingTerm({clock,actorId:patient.id,wound:prior,state});
  check(pending.dueMinute>=term.dueMinute,'Nejprve vyřiďte starší krvácení této postavy');
 }
 const nextDueMinute=term.dueMinute+5;
 check(['stoppage','loss'].includes(mode),'Neplatná zdravotní akce');
 const interrupted=mode==='loss'&&!!term.plan;
 if(interrupted){
  const canTreat=weatherPhysicianCandidates({patient,wound:w,party,requireHigherTreatmentIndex:false})
   .some(x=>x.id===term.plan.healerId);
  check(confirmInterrupted&&!canTreat,'Přerušení musí potvrdit GM a doložený léčitel musí být nezpůsobilý nebo nedostupný');
 }else check((mode==='stoppage')===!!term.plan,
  'Blood Stoppage vyžaduje předem potvrzené pětiminutové ošetření; bez něj se provede pouze Blood Loss');
 check(integer(strengthRoll,1,100)||strengthRoll===null,
  'Blood Loss d100 musí být skutečný hod, nikoli automatický údaj');
 const s=structuredClone(state),target=s.wounds.find(x=>x.id===woundId);
 let stop=null,physicianSL=null,eml=null,healerId=null;
 if(mode==='stoppage'){
  eml=travelBloodStoppageEML({clock,state:s,patient,healer,party,wound:w,plan:term.plan});
  check(integer(physicianRoll,1,100),'Chybí skutečný Physician d100');
  physicianSL=slName(successLevel(physicianRoll,eml));
  stop=bloodStoppageResult(SL[physicianSL]);healerId=healer.id;
 }else check(physicianRoll===null,'Bez Treatment nesmí vzniknout fiktivní Physician Roll');
 const requiresLoss=!stop||stop.advanceRoll;
 check(requiresLoss===integer(strengthRoll,1,100),
  'Po CF/F/S (nebo bez ošetření) je nutný právě jeden Blood Loss d100; po CS žádný');
 const shockBefore=s.shock;
 let bloodSL=null,gainedBP=0;
 if(requiresLoss){
  ensureNoIgnoredCoagulant(journal,campaignId(clock),term.dueMinute,patient.id,woundId);
  bloodSL=slName(successLevel(strengthRoll,bloodML(patient)));
  const result=bloodLossAdvanceTransition({bloodLoss:s.bloodLoss,sl:SL[bloodSL],
   currentShockState:SHOCK_STATE[s.shock]});
  s.bloodLoss=result.bloodLoss;s.shock=shockName(result.shockState);gainedBP=result.gainedBP;
  // HMK 178 (Bleeding example) -> 179 (Extended Shock): blood loss can
  // elevate an existing Extended Shock INC to UNC. Preserve its *original*
  // HR and elapsed four-hour course; only its current Shock State changes.
  // Never create a second Extended Shock or synthetic reroll.
  if(s.extendedShock&&s.shock!==shockBefore&&s.shock!=='KIA')
   s.extendedShock.originState=s.shock;
  if(['INC','UNC'].includes(s.shock))s.posture.prone=true;
  if(gainedBP>0&&s.shock!==shockBefore&&s.shock!=='KIA')s.bloodShockPending=true;
  if(s.shock==='KIA'){
   s.extendedShock=null;s.coma=null;s.shockFollowup=null;s.bloodShockPending=false;
   for(const z of s.wounds)z.nextAdvanceRound=null;
  }else if(s.shock!==shockBefore){
   // Do not retain a now-invalid old Shock kind; the cumulative Blood Loss
   // Shock is resolved only after all bleeders stop (HMK p.178).
   s.shockFollowup=null;
   s.shockOriginRound=s.lastRound;
  }
 }
 // HMK 178, 181: the wider Healing CF faces apply only when a Bleeder
 // was STOPPED by Cauterisation, not merely exposed to a failed attempt.
 if(term.plan?.method==='cau'&&stop?.stopped){
  target.cauterised=true;
  if(target.healing)target.healing.cauterised=true;
 }
 const stopped=!!stop?.stopped||s.shock==='KIA';
 if(stopped){target.bleeding=false;target.nextAdvanceRound=null;target.staunchBonus=0;}
 else target.staunchBonus=stop?.nextStaunchBonus??0;
 target.travelBlood={campaignId:campaignId(clock),nextDueMinute,plan:null};
 note(s,eventId,mode==='stoppage'?'travel-blood-stoppage':'travel-blood-loss',clock.minute,
  {woundId,healerId,method:term.plan?.method??null,physicianRoll,
   ...(interrupted?{interruptedHealerId:term.plan.healerId}:{}),
   physicianSL,physicianEML:eml,strengthRoll,bloodSL,gainedBP,totalBP:s.bloodLoss.bp,
   shockBefore,shock:s.shock,injuryLevel:target.level,stopped,periodStartMinute:term.dueMinute-5,
   periodEndMinute:term.dueMinute,nextDueMinute:stopped?null:nextDueMinute});
 if(stopped&&s.bloodShockPending&&s.shock!=='KIA'&&!s.wounds.some(x=>x.bleeding)){
  s.bloodShockPending=false;
  // Existing Extended Shock already owns recovery per HMK 179. The printed
  // Bleeding example continues as Extended Shock (UNC), not a new reroll.
  if(s.extendedShock){/* keep Course HR/elapsed hours and no followup */}
  else if(s.shock==='STN'){s.shock='NONE';s.shockFollowup=null;s.shockOriginRound=s.lastRound;}
  else if(['INC','UNC'].includes(s.shock)){
   const cause=calendarBloodShockCause(s,{kind:s.shock,originMinute:clock.minute});
   const shockWoundId=cause?.wound.id??woundId;
   s.shockFollowup={kind:s.shock,domain:cause?.domain??medicalOriginOfWound(target,s.events),
    sourceId:shockWoundId,originMinute:clock.minute,originRound:s.lastRound,dueRound:s.lastRound,
    phase:'after-all-bleeding-stopped',timelineId:null,woundId:shockWoundId,
    ...(cause?{bloodLossEventId:cause.event.id}:{})};
  }
 }
 validateCombatState(s);
 return {state:s,stopped,dead:s.shock==='KIA',gainedBP,bp:s.bloodLoss.bp,
  shock:s.shock,physicianSL,bloodSL,dueMinute:term.dueMinute,nextDueMinute:stopped?null:nextDueMinute};
}

/** The immediate reroll after ALL bleeders stop is NOT the ten-minute UNC
 * follow-up. Reuse the printed Shock outcome table, while owning its
 * calendar-minute witness strictly in the Travel medical branch. */
export function completeTravelBloodShockReroll({clock,state,actorId,actor,sourceId,shockML,roll,
 comaLocationShock=null,comaInjuryLevel=null,initialComaD10=null,eventId,gmConfirmed=false,historicalFatigue}={}){
 check(gmConfirmed===true,'Shock Reroll musí potvrdit GM');
 validateCombatState(state);
 const q=state.shockFollowup;
 check(isNoncombatMedicalOrigin(q?.domain)&&q.phase==='after-all-bleeding-stopped'&&
  q.sourceId===sourceId&&integer(q.originMinute,0,1e9)&&
  (historicalFatigue===undefined?clock?.minute===q.originMinute:
   clock?.minute>q.originMinute&&integer(historicalFatigue,0,1000000)),
  'Okamžitý Blood Shock Reroll není splatný nebo má cizí původ');
 check(['STN','INC','UNC'].includes(state.shock)&&state.shock===q.kind&&
  state.shock!=='KIA'&&!state.extendedShock&&!state.wounds.some(w=>w.bleeding),
  'Blood Shock Reroll je možný teprve po zastavení všech Bleederů');
 check(integer(shockML,1,200)&&integer(roll,1,100),'Vyžaduje skutečné Shock ML a d100');
 const fatigue=historicalFatigue??combatFatigueTotals(state).total;
 const eml=shockML-fatigue-(state.shock==='STN'?0:20);
 const sl=successLevel(roll,eml),before=state.shock;
 const cause=calendarBloodShockCause(state,q);
 const medicalSource={domain:cause?.domain??q.domain,sourceId:cause?.wound.id??sourceId,
  woundId:cause?.wound.id??q.woundId};
 const s=structuredClone(state);
 if(before==='STN'){
  s.shock=shockName(resolveStunnedRecovery(sl));
 }else{
  if(before==='UNC'&&sl===SL.CF){
   const comaCause=verifiedNoncombatComaCause({actor,state,shockFollowup:q});
   check(actor?.id===actorId&&comaCause.ready&&comaLocationShock===comaCause.locationShock&&
    comaInjuryLevel===comaCause.injuryLevel&&integer(initialComaD10,1,10),
    'UNC+CF vyžaduje ověřenou příčinnou ránu a skutečný Coma d10');
  }
  const result=resolveShockReroll({state:SHOCK_STATE[before],sl,
   locationShock:comaLocationShock,injuryLevel:comaInjuryLevel});
  s.shock=shockName(result.state);
  if(['INC','UNC'].includes(s.shock))s.posture.prone=true;
  if(result.extendedShock){
   s.extendedShock={originState:before,hr:result.extendedShock.hr,elapsedHours:0,
    ...medicalSource};
   if(result.coma)s.coma={active:true,hr:result.coma.initialHR,elapsedDays:0,
    nextCourseDays:initialComaD10,...medicalSource};
  }
 }
 s.shockFollowup=s.shock==='STN'?{kind:'STN',originRound:s.lastRound,
  dueRound:s.lastRound+1,phase:'end-next-turn',timelineId:null,
  ...medicalSource,originMinute:clock.minute}:null;
 if(s.shock!==before)s.shockOriginRound=s.lastRound;
 note(s,eventId,'shock-recovery',q.originMinute,{...medicalSource,bloodLossEventId:cause?.event.id??null,phase:q.phase,before,
  after:s.shock,shockML,eml,roll,sl:slName(sl),fatigue,
  extendedShockHR:s.extendedShock?.hr??null,comaHR:s.coma?.hr??null,
  comaLocationShock:before==='UNC'&&sl===SL.CF?comaLocationShock:null,
  comaInjuryLevel:before==='UNC'&&sl===SL.CF?comaInjuryLevel:null,
  initialComaD10:before==='UNC'&&sl===SL.CF?initialComaD10:null});
 return {state:s,sl:slName(sl),eml,sourceId:medicalSource.sourceId};
}

/** Source: HMK World of Kèthîra pp.177–182. Patient-level long-term
 * injury treatment, five-day rolls and infection. All elapsed days and dice
 * are supplied explicitly; never derived from encounter-local round numbers.
 */
import {SL,successLevel} from '../rules/tests.js';
import {concurrentTreatmentBlockers} from './hmk-concurrent-procedures.js';
import {bleedingEligibleForInjury,compoundCompatible,compoundInjury,severityFromInjuryLevel as injurySeverity} from '../rules/injury.js';
import {TREATMENTS,TREATMENT_ROLL_TABLE,treatmentContract,canPerformTreatment,resolveTreatmentTable,treatmentRollEMLFromInjury,
 healingBase,resolveInjuryHealingRoll,healingFailureIsCritical,healingStageZoneEffect,
 severityFromInjuryLevel,permanentHealingImpairment,infectionInitialHR,infectionCourseEML,
 resolveInfectionCourse,infectionWeaknessFatigue,resolveBloodLossHealing,isThermalAreaWound,isSevereThermalAreaWound,grimWoundDueDay,woundCourseMinute} from '../rules/healing.js?v=94.299';
import {validateCombatState,initialCombatState} from './persistent-combat-state.js';
import {hmkHumanLocationSymbols,hmkAmputationAssessment,hmkInjuryMishaps} from './injury-special-hmk.js';
import {calculateShockState,shockStateFromIndex,applyShockState,SHOCK_STATE} from '../rules/shock.js';
import {treatmentDurationMinutes} from '../rules/healing.js?v=94.299';
import {curativeHealingEvidence} from './hmk-herbal-healing-bridge.js?v=94.031';
import {medicalOriginOfWound,isNoncombatMedicalOrigin,MEDICAL_ORIGIN} from './hmk-medical-origin.js?v=94.113';
const int=(x,lo=0,hi=999999)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const requireRule=(ok,message)=>{if(!ok)throw Error(message);};
const copy=x=>structuredClone(x);
const aspectKey=(w)=>{const x=String(w.aspect).toLowerCase();return {b:'blunt',e:'edge',p:'point',f:'fire'}[x]??x;};
function begin(state,{eventId,round,daySinceInjury}){
 const s=copy(state??initialCombatState());validateCombatState(s);
 requireRule(int(round,1,9999)&&round>=s.lastRound,'Neplatné pořadí kola bojové události');
 requireRule(typeof eventId==='string'&&eventId&&!s.events.some(e=>e.id===eventId),'Neplatné nebo duplicitní ID');
 requireRule(int(daySinceInjury,0,100000),'Dny od poranění musí potvrdit GM');
 requireRule(s.shock!=='KIA','Mrtvé postavě nelze provádět léčbu');
 return s;
}
function track(s,{eventId,round,type,details}){
 s.events.push({id:eventId,type,round,details});s.lastRound=round;validateCombatState(s);return s;
}
function wound(s,id){const w=s.wounds.find(x=>x.id===id);requireRule(!!w,'Rána neexistuje');requireRule(w.healed!==true,'Rána už je vyléčená');return w;}
/** The GM's elapsed-day clock is independent per injury, but may never go
 * backwards relative to any earlier confirmed event for that same wound. */
function verifyWoundDay(s,id,day){
 const previous=s.events.filter(e=>e.details?.woundId===id&&int(e.details?.daySinceInjury,0,100000))
  .map(e=>e.details.daySinceInjury);
 requireRule(!previous.length||day>=Math.max(...previous),
  'Časová osa této rány se vrací do minulosti: '+id);
}

/** HMK p182: black-box treatment can accrue 5 permanent impairment per 20
 * GM-attested elapsed days UNTIL the injury first becomes Minor. Do not
 * postpone all accumulation until the transition S -> M, and never restart
 * accumulation after that transition. No elapsed days are invented. */
function accruePermanentImpairment(w,elapsedDays){
 const h=w.healing;
 if(!h?.permanentEligible||!int(elapsedDays,0,100000))return;
 if(w.severity==='M'&&h.daysToMinor==null)return; // legacy M1: crossing day is unknown
 const days=h.daysToMinor??elapsedDays;
 const amount=permanentHealingImpairment({daysToMinor:days,eligible:true});
 h.permanentImpairment=Math.max(h.permanentImpairment??0,amount);
}
/** HMK p354: horse fore/hind leg fractures have permanently decreased HR.
 * It is applied AFTER the existing treatment table, not as a second
 * treatment or a separate write path.  HR <= 2 blocks mundane healing. */
function correctedMountedHealingRate(w,base){
 const penalty=w.mountedLegTreatmentHRModifier;
 if(penalty===undefined)return {rate:base,blocked:false};
 // Older Survival Accident writers attached the mount-stumble penalty to
 // any animal limb. Keep those existing wounds treatable at ordinary HR.
 if(w.bodyKind==='animal'&&w.originDomain==='travel-accident'&&
  ['flg','hlg','leg','wng'].includes(w.location)&&[-1,-2,-3].includes(penalty))
  return {rate:base,blocked:false};
 requireRule(w.bodyKind==='horse'&&['flg','hlg'].includes(w.location)&&
  ({M:-1,S:-2,G:-3}[w.severity]===penalty)&&int(base,0,100),
  'Horse leg HR: neověřený druh zranění nebo postih');
 const rate=Math.max(0,base+penalty);
 return {rate,blocked:rate<=2};
}
/** Expose infection weakness through the existing Fatigue counter; exact delta is reversible. */
function setInfectionWeakness(s,w,next){const prior=w.healing?.infectionWeakness??0;
 requireRule(int(next,0,10)&&s.fatigue.otherWeakness+next-prior>=0,'Nekonzistentní infekční Weakness');
 s.fatigue.otherWeakness+=next-prior;w.healing.infectionWeakness=next;
}
export function applyConfirmedTreatment({state,round,eventId,woundId,daySinceInjury,physicianML=null,physicianIndex=null,
 physicianRoll=null,healerId=null,dexSecondaryModifier=0,veterinaryModifier=null,available=[],untreated=false,area=false,broadhead=false,frozenCompress=false,procedureTime=null,gmConfirmed=false}={}){
 const s=begin(state,{round,eventId,daySinceInjury});const w=wound(s,woundId);verifyWoundDay(s,woundId,daySinceInjury);
 area=area||w.location==='area';
 const severeArea=isSevereThermalAreaWound(w);
 const firstGrimDay=severeArea?grimWoundDueDay(w):Math.max(1,daySinceInjury+1);
 requireRule(gmConfirmed===true,'GM musí potvrdit podmínky léčení');
 const {bleeding,shock}=concurrentTreatmentBlockers(s);
 requireRule(!bleeding.length&&!shock,'HMK str.180: nejprve musí skončit veškeré krvácení a Extended Shock');
 requireRule(!w.healing?.infected,'Nejdříve je nutné vyřešit aktivní infekci');
 requireRule(!w.healing?.treated||!untreated,'Již ošetřená rána nemůže být zpětně označena jako neošetřená');
 const aspect=w.projectileArrowOrBolt===true||w.impaled?'projectile':aspectKey(w);
 const c=treatmentContract({aspect,injuryLevel:w.level,broadhead});
 requireRule(typeof frozenCompress==='boolean'&&(!frozenCompress||!untreated&&c.treatment==='cmp'),
  'Zmrazený obklad je přípustný pouze u ošetření metodou Compress.');
 const frozenCompressBonus=frozenCompress?TREATMENTS.cmp.frozenBonus:0;
 const compressEvidence=frozenCompress?{frozenCompressBonus}:{};
 if(!untreated){
  requireRule(Array.isArray(available),'Musí být uvedeno skutečně dostupné vybavení');
  const equipment=canPerformTreatment({treatment:c.treatment,injuryLevel:w.level,aspect,available});
  requireRule(equipment.allowed,'Chybí léčebné vybavení: '+equipment.missing.join(', '));
  requireRule(int(physicianIndex,0,20)&&int(physicianML,0,200)&&int(physicianRoll,1,100),'Chybí Physician Index / ML nebo skutečný d100');
  requireRule(int(dexSecondaryModifier,-100,100),'Neplatný DEX Secondary Modifier');
  const previous=w.healing?.treatments??[];
  requireRule(healerId===null||typeof healerId==='string'&&healerId.length>0&&healerId.length<=200,
   'Neplatný doklad totožnosti léčitele');
  requireRule(healerId===null||!previous.some(x=>x.healerId===healerId),
   'Tentýž léčitel už tuto ránu ošetřoval (HMK str.180).');
  requireRule(!isThermalAreaWound(w)||!previous.length,'Plošné Fire/Frost poranění má jediný Treatment Roll (HMK str.179).');
  requireRule(previous.length===0||physicianIndex>Math.max(...previous.map(x=>x.physicianIndex)),'Následující léčitel musí mít vyšší Physician Index');
  requireRule(veterinaryModifier===null||(['animal','horse'].includes(w.bodyKind)&&int(veterinaryModifier,-10,100)),
   'Veterinární modifikátor vyžaduje zvířecí ránu a doložený Animalcraft léčitele');
  const eml=treatmentRollEMLFromInjury({physicianML,aspect,injuryLevel:w.level,daysSinceInjury:daySinceInjury,
   dexSecondaryModifier,broadhead,area,otherModifiers:frozenCompressBonus})+(veterinaryModifier??0);
  const veterinaryEvidence=veterinaryModifier===null?{}:{veterinaryModifier};
  const sl=successLevel(physicianRoll,eml);
  const result=resolveTreatmentTable({aspect,injuryLevel:w.level,sl,physicianIndex,broadhead,area});
  if(result.result.kind==='edge-injury')throw Error('Amputation Treatment: výsledné nové Edge zranění vyžaduje samostatné vyhodnocení Injury Sequence a Shock před uložením');
  // HMK p178: an EXT removes the embedded projectile for EVERY SL. A failed
  // SUR treatment (F/CF), or EXT on a G projectile (F/CF), creates a new
  // bleeder even when an earlier healer's better SL retains the healing HR.
  // Procedural side effects belong to the individual attempt, not to the
  // winning HR table cell. No new dice, wound, or elapsed minutes are invented.
  // Treatment time is factual campaign evidence, NEVER implicit elapsed time.
  const requiredMinutes=treatmentDurationMinutes({treatment:c.treatment,injuryLevel:w.level});
  if(procedureTime!==null){
   requireRule(int(procedureTime.startMinute,0,1000000000)&&int(procedureTime.endMinute,0,1000000000)&&
    procedureTime.endMinute>procedureTime.startMinute&&procedureTime.gmConfirmed===true&&
    (procedureTime.endMinute-procedureTime.startMinute>=requiredMinutes||
     (typeof procedureTime.varianceReason==='string'&&procedureTime.varianceReason.trim().length>=6)),
    'Čas zákroku: doložte skutečný počátek/konec; kratší dobu než orientačních '+requiredMinutes+' minut musí GM zdůvodnit');
  }
  const isFailed=sl===SL.F||sl===SL.CF;
  const surgeryBleeder=isFailed&&(c.treatment==='sur'||(c.treatment==='ext'&&w.severity==='G'));
  const projectileExtracted=c.treatment==='ext'&&w.impaled===true;
  const procedureMinutes=c.treatment==='cln'?5*w.level:
   ({sur:30,ext:30,amp:1,set:15,cmp:15,wrm:120})[c.treatment]??null;
  const attempt={physicianIndex,physicianML,physicianRoll,rawEML:eml,sl,...(healerId?{healerId}:{}),...veterinaryEvidence,...compressEvidence,
   slName:Object.keys(SL).find(k=>SL[k]===sl),result:result.result,
   day:daySinceInjury,treatmentMethod:c.treatment,procedureMinutes,procedureTime:procedureTime?{...procedureTime}:null,
   surgeryBleeder,projectileExtracted};
  const treatments=[...previous,attempt];
  const winner=treatments.find(x=>x.sl===SL.CF)??treatments.slice().sort((a,b)=>b.sl-a.sl)[0];
  const treatment=resolveTreatmentTable({aspect,injuryLevel:w.level,sl:winner.sl,physicianIndex:winner.physicianIndex,broadhead,area});
  if(treatment.result.kind==='edge-injury')throw Error('Navazující amputace vyžaduje samostatnou návaznost');
  if(treatment.result.immediateHeal){w.healed=true;w.healing={...(w.healing??{}),treated:true,treatments,healingRate:0,healedDay:daySinceInjury,permanentImpairment:w.healing?.permanentImpairment??0,confirmedBy: eventId};}
  else {
   const prior=w.healing??{};
   w.healing={...prior,treated:true,treatments,healingRate:Math.max(1,correctedMountedHealingRate(w,treatment.result.healingRate).rate-(w.aggravationUntreatedReduction??0)),
    noMundaneHealing:severeArea||correctedMountedHealingRate(w,treatment.result.healingRate).blocked,
    infectionPossible:!!treatment.result.infectionPossible,permanentEligible:!!treatment.result.permanentImpairmentEligible,
    cauterised:prior.cauterised??w.cauterised??false,area,grimWound:!!treatment.grimWound,nextGrimShockDay:treatment.grimWound?firstGrimDay:null,
    nextHealingDay:severeArea?null:Math.floor(daySinceInjury/5)*5+5,healedDay:null};
   if((treatment.result.bleeding||surgeryBleeder)&&!w.bleeding){w.bleeding=true;w.nextAdvanceRound=round+60;}
  }
  // Extraction is complete regardless of Physician SL (HMK p178).
  if(c.treatment==='ext')w.impaled=false;
  track(s,{eventId,round,type:'injury-treatment',details:{woundId,daySinceInjury,
   physicianIndex,roll:physicianRoll,sl:attempt.slName,treatmentMethod:c.treatment,...veterinaryEvidence,...compressEvidence,
   procedureMinutes,procedureTime:procedureTime?{...procedureTime}:null,projectileExtracted,surgeryBleeder,
   bleedingAfterTreatment:!!w.bleeding,source:'HMK pp178,180'}});
  return {state:s,healed:w.healed===true,treatment:w.healing};
 }
 // HMK pp178,180: a G Frost wound without actual amputation is a Grim
 // Wound. The Edge injury in the table requires the actual procedure.
 if(aspectKey(w)==='frost'&&w.severity==='G'){
  const site=String(w.location).toLowerCase();
  const anatomical=hmkHumanLocationSymbols(site);
  requireRule(!!anatomical&&(w.bodyKind===undefined||w.bodyKind==='human')&&untreated===true&&!w.healing?.treated,
   'Frost G bez amputace vyžaduje skutečnou neošetřenou anatomickou ránu');
  const amputationDeferred=canAmputateFrostWound(w);
  w.healing={...(w.healing??{}),treated:true,untreated:true,noMundaneHealing:true,
   area,grimWound:true,nextGrimShockDay:firstGrimDay,
   nextHealingDay:null,healingRate:null,blockedReason:amputationDeferred?'grievous-frost-amputation-deferred':'grievous-frost-no-treatment'};
  track(s,{eventId,round,type:amputationDeferred?'frost-amputation-deferred':'frost-grim-untreatable',details:{woundId,
   daySinceInjury,location:w.location,source:'HMK pp178,180; no actual treatment'}});
  return {state:s,healed:false,treatment:w.healing};
 }
 // Untreated has the treatment properties of CF (p180), but does not entail a fictitious CF roll.
 requireRule(!w.healing?.treated,'Treatment already confirmed');
 const result=resolveTreatmentTable({aspect,injuryLevel:w.level,untreated:true,physicianIndex:0,broadhead,area});
 if(result.result.kind==='edge-injury')throw Error('Neošetřená frost amputace potřebuje samostatné potvrzení následného Edge zranění');
 w.healing={treated:true,untreated:true,treatments:[],healingRate:Math.max(1,correctedMountedHealingRate(w,result.result.healingRate).rate-(w.aggravationUntreatedReduction??0)),
  noMundaneHealing:severeArea||correctedMountedHealingRate(w,result.result.healingRate).blocked,
  infectionPossible:!!result.result.infectionPossible,permanentEligible:!!result.result.permanentImpairmentEligible,
  grimWound:result.grimWound,nextGrimShockDay:result.grimWound?firstGrimDay:null,area, nextHealingDay:severeArea?null:Math.floor(daySinceInjury/5)*5+5,
  cauterised:w.cauterised??false,infectionWeakness:0};
 // Untreated injuries inherit ALL CF table characteristics (HMK p180),
 // not just HR/infection. A CF cell with a bleeder enters the original
 // Blood Loss Advance chain without a fictitious Physician roll.
 const untreatedBleeder=!!result.result.bleeding;
 if(untreatedBleeder&&!w.bleeding){w.bleeding=true;w.nextAdvanceRound=round+60;}
 track(s,{eventId,round,type:'injury-untreated',details:{woundId,daySinceInjury,
  untreatedBleeder,bleedingAfterTreatment:!!w.bleeding,source:'HMK pp178,180'}});
 return {state:s,healed:false,treatment:w.healing};
}
// Balm may use the CF cell as a rate without applying a mundane Treatment.
export function injuryArcaneHealingRate(w){
 if(w.healing?.treated)return int(w.healing.healingRate,1,6)?w.healing.healingRate:null;
 const aspect=w.projectileArrowOrBolt===true||w.impaled?'projectile':aspectKey(w);
 if(!Object.hasOwn(TREATMENT_ROLL_TABLE,aspect))return null;
 const cf=treatmentContract({aspect,injuryLevel:w.level}).results[SL.CF];
 if(cf.kind!=='hr')return null;
 return Math.max(1,correctedMountedHealingRate(w,cf.healingRate).rate-(w.aggravationUntreatedReduction??0));
}
export function applyConfirmedInjuryHealing({state,round,eventId,woundId,daySinceInjury,endurance,will,roll,herbalContext=null,historicalEvidence=null,arcaneFreeRoll=false,arcaneBonus=0,gmConfirmed=false}={}){
 const s=begin(state,{round,eventId,daySinceInjury});const w=wound(s,woundId),h=w.healing??{};verifyWoundDay(s,woundId,daySinceInjury);
 const severeArea=isSevereThermalAreaWound(w);
 requireRule(arcaneFreeRoll||!severeArea,'Plošná rána G4/G5 vyžaduje zvláštní způsob hojení (HMK str.179).');
 const hr=arcaneFreeRoll?injuryArcaneHealingRate(w):h.healingRate;
 requireRule(gmConfirmed===true&&(arcaneFreeRoll||h.treated)&&int(hr,1,6),
  arcaneFreeRoll?'Rána nemá doloženou Healing Rate':'Rána nemá potvrzenou léčbu ani Healing Rate');
 requireRule(arcaneFreeRoll?int(arcaneBonus,0,100)&&historicalEvidence===null:arcaneBonus===0,
  'Neplatný bonus nebo historický doklad okamžitého Arcane Recovery');
 requireRule(arcaneFreeRoll||!h.noMundaneHealing&&!(w.bodyKind==='horse'&&['flg','hlg'].includes(w.location)&&h.healingRate<=2),
  'HMK str.354: HR koně po zlomenině nohy ≤2, bez esoteriky se rána nemůže hojit');
 requireRule(!s.wounds.some(x=>x.healing?.infected),'HMK str.181: jakákoli aktivní infekce přerušuje všechny Injury Healing Rolls');
 if(historicalEvidence!==null){
  const {dueMinute,recordedAtMinute,woundOnsetMinute,recordedAtDay}=historicalEvidence;
  const timed=[dueMinute,recordedAtMinute,woundOnsetMinute].some(value=>value!==undefined);
  const overdue=timed?int(woundOnsetMinute,-1e9,1e9)&&int(dueMinute,-1e9,1e9)&&
   dueMinute===woundCourseMinute(woundOnsetMinute,daySinceInjury,h.courseMinuteOffset)&&int(recordedAtMinute,Math.max(0,dueMinute+1),1e9)&&
   recordedAtDay===Math.floor((recordedAtMinute-woundOnsetMinute)/1440):
   int(recordedAtDay,daySinceInjury+1,100000);
  requireRule(gmConfirmed===true&&historicalEvidence.gmConfirmed===true&&overdue&&
   historicalEvidence.noBonusConfirmed===true&&typeof historicalEvidence.origin==='string'&&historicalEvidence.origin.trim().length>=6&&
   historicalEvidence.origin.trim().length<=500,
   'Historický Healing Roll vyžaduje doložený původ původního d100, GM potvrzení a aktuální den');
  requireRule(herbalContext===null,'Zpětný Healing Roll nesmí převzít dnešní bylinný bonus jako historický');
 }
 requireRule(arcaneFreeRoll||daySinceInjury===h.nextHealingDay,'Healing Roll je splatný přesně podle pětideního intervalu: den '+h.nextHealingDay);
 requireRule(int(roll,1,100),'Povinný skutečný d100');
 const herb=herbalContext?curativeHealingEvidence({...herbalContext,woundId}):{bonus:0,sourceIds:[]};
 const hb=healingBase({endurance,will}),rawEML=hb*hr+herb.bonus+arcaneBonus;
 let sl=successLevel(roll,rawEML);
 if(sl===SL.F&&healingFailureIsCritical({roll,cauterised:!!h.cauterised,area:!!h.area||w.location==='area'}))sl=SL.CF;
 const result=resolveInjuryHealingRoll({injuryLevel:w.level,sl,infectionPossible:!!h.infectionPossible,arcaneRecovery:arcaneFreeRoll});
 const originalSeverity=w.severity;
 if(result.infected){h.infected=true;h.infectionHR=infectionInitialHR(h.healingRate);h.nextInfectionDay=daySinceInjury+1;setInfectionWeakness(s,w,infectionWeaknessFatigue(h.infectionHR));}
 else if(result.injuryLevel===0){
  w.healing=h;
  // A CS from S2 can jump straight to healed, skipping the recorded M1 stage.
  if(originalSeverity!=='M'&&h.daysToMinor==null)h.daysToMinor=daySinceInjury;
  w.healed=true;h.healedDay=daySinceInjury;w.bleeding=false;w.nextAdvanceRound=null;h.grimWound=false;h.nextGrimShockDay=null;
 }
 else if(!result.arcaneFailureIgnored){
  w.level=result.injuryLevel;w.severity=severityFromInjuryLevel(w.level);
  // HMK p180: daily Grim Shock ends as soon as this wound is no longer Grievous.
  if(w.severity!=='G'){
   h.grimWound=false;h.nextGrimShockDay=null;
   if(severeArea&&h.treated){
    h.noMundaneHealing=false;h.nextHealingDay=daySinceInjury+5;
   }
  }
  if(originalSeverity!=='M'&&w.severity==='M'&&h.daysToMinor==null)h.daysToMinor=daySinceInjury;
 }
 if(!result.arcaneFailureIgnored)accruePermanentImpairment(w,daySinceInjury);
 if(!arcaneFreeRoll&&!w.healed&&!result.infected)h.nextHealingDay=daySinceInjury+5;
 track(s,{eventId,round,type:'injury-healing-roll',details:{woundId,daySinceInjury,hb,hr,rawEML,herbalBonus:herb.bonus,herbalSourceIds:herb.sourceIds,roll,sl:Object.keys(SL).find(k=>SL[k]===sl),after:w.healed?'healed':w.severity+w.level,infected:!!result.infected,...(arcaneFreeRoll?{arcaneFreeRoll,arcaneBonus,failureIgnored:result.arcaneFailureIgnored===true}:{}),historicalEvidence:historicalEvidence?{...historicalEvidence,sourceDay:daySinceInjury}:null}});
 return {state:s,healed:!!w.healed,infected:!!h.infected,result};
}
/** HMK p181: Infection suspends ALL injury healing. The day index of an
 * unrelated wound cannot be inferred from the infected wound's day index.
 * The caller must supply separately confirmed elapsed days for every other
 * live treated wound before the LAST infection is defeated. No missed rolls
 * are retroactively invented. The next period begins after recovery.
 */
export function infectionResumptionRequirements(state,sourceWoundId){
 validateCombatState(state);
 return state.wounds.filter(x=>x.id!==sourceWoundId&&!x.healed&&x.healing?.treated&&
  !x.healing.noMundaneHealing).map(x=>({woundId:x.id,location:x.location,
   label:`${x.location} ${x.severity}${x.level}`}));
}
function resumeOtherInjuryHealing(s,woundId,otherWoundDays,minuteOffsets={}){
 const required=infectionResumptionRequirements(s,woundId);
 const resumed=[];
 requireRule(otherWoundDays&&typeof otherWoundDays==='object'&&!Array.isArray(otherWoundDays),
  'Po infekci je nutný doložený počet dní ostatních ran');
 for(const item of required){
  requireRule(Object.prototype.hasOwnProperty.call(otherWoundDays,item.woundId)&&int(otherWoundDays[item.woundId],0,100000),
   'Chybí potvrzený počet dní od vzniku rány '+item.woundId);
  const other=s.wounds.find(x=>x.id===item.woundId);
  const elapsed=otherWoundDays[item.woundId];
  // A past documented healing/course event cannot be moved back in time.
  const previousDays=s.events.filter(e=>e.details?.woundId===item.woundId&&
   int(e.details?.daySinceInjury,0,100000)).map(e=>e.details.daySinceInjury);
  requireRule(previousDays.length===0||elapsed>=Math.max(...previousDays),
   'Dny od poranění jiné rány nemohou běžet zpět: '+item.woundId);
  accruePermanentImpairment(other,elapsed);
  const offset=minuteOffsets[item.woundId]??0;
  requireRule(int(offset,0,1439),'Neplatná minuta hojení jiné rány: '+item.woundId);
  if(offset)other.healing.courseMinuteOffset=offset;
  else delete other.healing.courseMinuteOffset;
  other.healing.nextHealingDay=elapsed+5;
  resumed.push({woundId:item.woundId,confirmedElapsedDays:elapsed,nextHealingDay:other.healing.nextHealingDay,...(offset?{courseMinuteOffset:offset}:{})});
 }
 return resumed;
}
function verifyHistoricalCourse(evidence,day,offset=0){
 requireRule(int(evidence.onsetMinute,-1e9,1e9)&&evidence.dueMinute===woundCourseMinute(evidence.onsetMinute,day,offset)&&
  int(evidence.recordedAtMinute,Math.max(0,evidence.dueMinute+1),1e9)&&typeof evidence.origin==='string'&&
  evidence.origin.trim().length>=6&&evidence.origin.trim().length<=500,
  'Historický zdravotní hod vyžaduje původní doklad a přesnou překročenou minutu.');
}
export function applyConfirmedInfectionCourse({state,round,eventId,woundId,daySinceInjury,endurance,will,roll,physicianSV=0,otherWoundDays={},otherWoundMinuteOffsets={},sourceResumption=null,herbalContext=null,historicalEvidence=null,arcaneFreeRoll=false,gmConfirmed=false}={}){
 const s=begin(state,{round,eventId,daySinceInjury});const w=wound(s,woundId),h=w.healing;verifyWoundDay(s,woundId,daySinceInjury);
 requireRule(gmConfirmed===true&&h?.infected,'Neexistuje aktivní infekce této rány');
 requireRule(arcaneFreeRoll||daySinceInjury===h.nextInfectionDay,'Infection Course je splatný v den '+h.nextInfectionDay);
 if(historicalEvidence){
  verifyHistoricalCourse(historicalEvidence,daySinceInjury,h.courseMinuteOffset);
  requireRule(!arcaneFreeRoll&&herbalContext===null,'Historický Infection Course vyžaduje původní údaje.');
 }
 requireRule(int(roll,1,100)&&int(physicianSV,-20,30),'Neplatný Infection Roll nebo Physician SV');
 const herb=herbalContext?curativeHealingEvidence({...herbalContext,woundId}):{bonus:0,sourceIds:[]};
 const hb=healingBase({endurance,will}),rawEML=infectionCourseEML({healingBase:hb,infectionHR:h.infectionHR,physicianSV})+herb.bonus;
 const sl=successLevel(roll,rawEML),failureIgnored=arcaneFreeRoll&&sl<SL.S;
 if(failureIgnored){
  const result={hr:h.infectionHR,active:true,dead:false,defeated:false};
  track(s,{eventId,round,type:'infection-course',details:{woundId,daySinceInjury,hb,rawEML,physicianSV,roll,
   sl:Object.keys(SL).find(k=>SL[k]===sl),afterHR:result.hr,arcaneFreeRoll,failureIgnored}});
  return {state:s,result};
 }
 const result=resolveInfectionCourse({hr:h.infectionHR,sl});
 h.infectionHR=result.hr;
 if(result.dead){s.shock='KIA';s.shockFollowup=null;s.extendedShock=null;s.coma=null;for(const x of s.wounds)x.nextAdvanceRound=null;}
 accruePermanentImpairment(w,daySinceInjury);
 const resumed=[];
 if(result.defeated){
  h.infected=false;h.nextInfectionDay=null;setInfectionWeakness(s,w,0);
  // Another active infection continues the patient-wide freeze.
  if(!s.wounds.some(x=>x.healing?.infected)){
   if(!h.noMundaneHealing){
    const day=sourceResumption?.day??daySinceInjury;
    if(sourceResumption){
     const offset=sourceResumption.minuteOffset;
     requireRule(int(day,daySinceInjury,100000)&&int(offset,0,1439),'Neplatný čas obnovení hojení po infekci');
     if(offset)h.courseMinuteOffset=offset;
     else delete h.courseMinuteOffset;
    }
    h.nextHealingDay=day+5;
    resumed.push({woundId,confirmedElapsedDays:day,nextHealingDay:h.nextHealingDay,
     ...(sourceResumption?.minuteOffset?{courseMinuteOffset:sourceResumption.minuteOffset}:{})});
   }
   resumed.push(...resumeOtherInjuryHealing(s,woundId,otherWoundDays,otherWoundMinuteOffsets));
  }
 }else if(result.active){if(!arcaneFreeRoll)h.nextInfectionDay=daySinceInjury+1;setInfectionWeakness(s,w,result.weaknessFatigue);}
 if(result.dead){s.shockOriginRound=round;s.bloodShockPending=false;}
 track(s,{eventId,round,type:'infection-course',details:{woundId,daySinceInjury,hb,rawEML,physicianSV,herbalBonus:herb.bonus,herbalSourceIds:herb.sourceIds,roll,sl:Object.keys(SL).find(k=>SL[k]===sl),afterHR:result.hr,dead:result.dead,defeated:result.defeated,resumedInjuries:resumed,...(historicalEvidence?{historicalEvidence}:{}),...(arcaneFreeRoll?{arcaneFreeRoll}:{})}});
 return {state:s,result};
}
/** HMK p181: every ten days after actual BP loss; ignore only weakness CAUSED by anaemia. */
export function applyConfirmedBloodLossHealing({state,round,eventId,daySinceBloodLoss,endurance,roll,historicalEvidence=null,arcaneFreeRoll=false,arcaneBonus=0,gmConfirmed=false}={}){
 const s=copy(state??initialCombatState());validateCombatState(s);
 requireRule(gmConfirmed===true&&s.shock!=='KIA','GM musí potvrdit skutečný Blood Loss Healing');
 requireRule(int(round,1,9999)&&round>=s.lastRound&&typeof eventId==='string'&&eventId&&!s.events.some(e=>e.id===eventId),'Neplatné ID/kolo');
 requireRule(int(daySinceBloodLoss,0,100000)&&int(endurance,1,40)&&int(roll,1,100),'Povinný den, END a skutečný d100');
 requireRule(arcaneFreeRoll?int(arcaneBonus,0,100):arcaneBonus===0,'Neplatný bonus okamžitého Arcane Recovery');
 requireRule(s.bloodLoss.bp>0,'Postava nemá BP k obnovení');
 const due=s.bloodLoss.healingNextDay??10;
 requireRule(arcaneFreeRoll||daySinceBloodLoss===due,'Blood Loss Healing Roll je splatný den '+due);
 // HMK p181 explicitly excludes all fatigue except WEAKNESS from sources
 // other than this anaemia. Windedness and Weariness are NOT modifiers here.
 if(historicalEvidence){
  verifyHistoricalCourse(historicalEvidence,daySinceBloodLoss);
  requireRule(!arcaneFreeRoll&&int(historicalEvidence.otherWeakness,0,9999),'Doplňte původní slabost z jiných příčin.');
  requireRule(!s.events.some(e=>['travel-blood-loss','travel-blood-stoppage'].includes(e.type)&&e.details?.gainedBP>0&&
   (e.details.periodEndMinute??e.details.campaignMinute)>historicalEvidence.dueMinute),
   'Po tomto termínu přibyla další ztráta krve. Nejprve ověřte historickou posloupnost ztrát a obnovy BP.');
 }
 const otherWeakness=historicalEvidence?.otherWeakness??s.fatigue.otherWeakness;
 const enduranceML=endurance*5;
 const eml=enduranceML-otherWeakness+arcaneBonus,sl=successLevel(roll,eml);
 const prior=s.bloodLoss.bp;
 const outcome=resolveBloodLossHealing({bp:prior,sl,arcaneRecovery:arcaneFreeRoll});
 s.bloodLoss.bp=outcome.bp;
 s.bloodLoss.weaknessFatigue=outcome.weaknessFatigue;
 if(!outcome.bp)s.bloodLoss.healingNextDay=null;
 else if(!arcaneFreeRoll)s.bloodLoss.healingNextDay=daySinceBloodLoss+(outcome.skipNextPeriod?20:10);
 track(s,{eventId,round,type:'blood-loss-healing',details:{daySinceBloodLoss,roll,endurance,
  enduranceML,otherWeakness,otherFatigue:otherWeakness,excludedWindedness:s.fatigue.windedness,
  excludedWeariness:s.fatigue.weariness,excludedAnaemia:prior*5,
  eml,sl:Object.keys(SL).find(k=>SL[k]===sl),bpBefore:prior,bpAfter:s.bloodLoss.bp,nextDay:s.bloodLoss.healingNextDay,...(historicalEvidence?{historicalEvidence}:{}),
  ...(arcaneFreeRoll?{arcaneFreeRoll,arcaneBonus,failureIgnored:outcome.arcaneFailureIgnored===true}:{})}});
 return {state:s,bpBefore:prior,bpAfter:s.bloodLoss.bp,nextHealingDay:s.bloodLoss.healingNextDay};
}
/** Grim G/CF wound: daily Location Shock Roll until no longer G or CF-treated (p180). */
export function applyConfirmedGrimWoundShock({state,round,eventId,woundId,daySinceInjury,locationShock,shockML,roll,originMinute=null,historicalEvidence=null,gmConfirmed=false,traumashield=null}={}){
 const s=begin(state,{round,eventId,daySinceInjury});const w=wound(s,woundId);verifyWoundDay(s,woundId,daySinceInjury);
 const severeArea=isSevereThermalAreaWound(w);
 requireRule(gmConfirmed===true&&w.severity==='G'&&(w.healing?.grimWound===true||severeArea),'Rána není aktivní Grim Wound');
 if(severeArea){
  requireRule(locationShock===6,'Plošná rána má Location Shock 6 (HMK str.171).');
  w.healing={treated:false,...w.healing,area:true,grimWound:true,noMundaneHealing:true,nextHealingDay:null};
 }
 const due=grimWoundDueDay(w)??Math.max(1,(w.healing.treatments?.at(-1)?.day??0)+1);
 requireRule(daySinceInjury===due,'Denní Grim Wound Shock je splatný den '+due);
 requireRule(!s.events.some(e=>e.type==='grim-wound-shock'&&e.details?.woundId===woundId&&e.details?.daySinceInjury===due),
  'Grim Shock pro tento termín již byl zapsán');
 if(historicalEvidence!==null){
  const {woundOnsetMinute,recordedAtMinute,recordedAtDay}=historicalEvidence;
  const overdue=woundOnsetMinute===undefined?
   int(recordedAtMinute,originMinute+1440,1e9)&&int(recordedAtDay,due+1,100000):
   int(woundOnsetMinute,-1e9,1e9)&&originMinute===woundOnsetMinute+due*1440&&
   int(recordedAtMinute,Math.max(0,originMinute+1),1e9)&&recordedAtDay===Math.floor((recordedAtMinute-woundOnsetMinute)/1440);
  requireRule(historicalEvidence.gmConfirmed===true&&int(originMinute,woundOnsetMinute===undefined?0:-1e9,1e9)&&overdue&&
   typeof historicalEvidence.origin==='string'&&historicalEvidence.origin.trim().length>=6&&
   historicalEvidence.origin.trim().length<=500,
   'Historický Grim Shock vyžaduje původní doklad a potvrzený zmeškaný termín');
 }
 requireRule(int(locationShock,0,10)&&int(shockML,0,200)&&int(roll,1,100),'Je nutný skutečný Location Shock, EML a d100');
 const sl=successLevel(roll,shockML),modifier=sl===SL.CF?2:sl===SL.F?1:sl===SL.S?0:-1;
 // HMK pp169,180: Grim Shock repeats injury sequence step 4: Location Shock
 // PLUS the wound's current Injury Level PLUS the actual Shock Roll modifier.
 const injuryShock=w.level;
 const originalIndex=locationShock+injuryShock+modifier;
 const shield=historicalEvidence?null:traumashield?.(originalIndex,eventId)??null;
 const index=shield?.after??originalIndex;
 const incoming=index>=10?'KIA':index===9?'UNC':index===8?'INC':index===7?'STN':'NONE';
 const rank={NONE:0,STN:1,INC:2,UNC:3,KIA:4};
 if(s.shock===incoming&&s.shock==='STN')s.shock='INC';
 else if(s.shock===incoming&&s.shock==='INC')s.shock='UNC';
 else if(rank[incoming]>rank[s.shock])s.shock=incoming;
 if(s.shock==='KIA'){s.extendedShock=null;s.coma=null;s.shockFollowup=null;for(const x of s.wounds)x.nextAdvanceRound=null;}
 else if(s.coma?.active||s.extendedShock)s.shockFollowup=null;
 else if(s.shock!=='NONE'&&(s.shock!==state.shock||!s.shockFollowup)){
  if(['INC','UNC'].includes(s.shock))s.posture.prone=true;
  const domain=medicalOriginOfWound(w,s.events);
  const calendarShock=int(originMinute,0,1000000000)&&isNoncombatMedicalOrigin(domain);
  s.shockFollowup={kind:s.shock,originRound:round,dueRound:round+(s.shock==='UNC'?120:1),
   phase:s.shock==='UNC'?'after-ten-minutes':'end-next-turn',timelineId:calendarShock?null:s.encounterTimelineId??null,
   ...(calendarShock?{domain:domain===MEDICAL_ORIGIN.GM?'gm-health':domain,sourceId:eventId,originMinute,woundId}:{})};
 }
 w.healing.nextGrimShockDay=daySinceInjury+1;
 track(s,{eventId,round,type:'grim-wound-shock',details:{woundId,daySinceInjury,locationShock,injuryShock,shockML,roll,sl:Object.keys(SL).find(k=>SL[k]===sl),index,newShock:s.shock,...(shield?{traumashield:shield}:{}),...(historicalEvidence?{originMinute,historicalEvidence}:{})}});
 return {state:s,shock:s.shock,index};
}

/** HMK pp178,180: G Frost treatment is AMP and ALWAYS produces a NEW Edge
 * injury of level 2..5. No row can be committed until the complete physical
 * Injury/Shock evidence is supplied. This is not a generic replay of combat. */
const amputationLocationAliases=Object.freeze({
 shoulder:'sh','upper arm':'ua',elbow:'el',forearm:'fo',hand:'ha',thigh:'th',knee:'kn',calf:'ca',foot:'ft',face:'fa'
});
const amputationLocation=location=>{
 const key=String(location).trim().toLowerCase();
 return amputationLocationAliases[key]??key;
};
const amputatableLimbSites=new Set(['sh','ua','el','fo','ha','th','kn','ca','ft']);

/** Capture only the open, rule-compatible injuries. The same ordered input
 * is used by the dice guide, transaction, and timed completion. */
export function amputationCompoundContext(wounds,source){
 if(!source)return null;
 const location=amputationLocation(source.location),side=source.side??null;
 const incoming={location,side,aspect:'e'};
 const existing=wounds.filter(w=>w.id!==source.id&&!w.healed)
  .map(w=>({id:w.id,location:amputationLocation(w.location),side:w.side??null,level:w.level,aspect:w.aspect,severity:w.severity}))
  .filter(w=>compoundCompatible(w,incoming));
 const needsSide=amputatableLimbSites.has(location)&&existing.some(w=>!['left','right'].includes(w.side));
 return {location,side,existing,needsSide};
}
export function projectAmputationEdge({context,physicianSL,compoundD10=null,eventId=null}){
 const effect=TREATMENT_ROLL_TABLE.frost.G.results[physicianSL];
 const incoming={id:eventId?'wound:'+eventId:null,location:context.location,side:context.side,
  aspect:'e',level:effect.injuryLevel,severity:injurySeverity(effect.injuryLevel)};
 const required=context.existing.length>0;
 const compound=required&&compoundD10===null?null:compoundInjury({existing:context.existing,incoming,d10:compoundD10});
 const prior=compound?.compoundedExisting;
 const priorEdgeNewG5=prior?.level===5&&aspectKey(prior)==='edge'&&
  context.existing.some(w=>w.id===prior.id&&w.level===4);
 const edge=compound?.injury??incoming;
 const strengthTarget=priorEdgeNewG5?prior:edge;
 return {required,compound,edge,needsStrength:strengthTarget.level===5&&
  hmkHumanLocationSymbols(context.location)?.triangle!=null,
  strengthOnPrior:priorEdgeNewG5,baseBleeder:!!effect.bleeding};
}
export function canAmputateFrostWound(w){
 if(!w||w.healed||w.severity!=='G'||!int(w.level,4,5)||aspectKey(w)!=='frost'||
    w.bodyKind!==undefined&&w.bodyKind!=='human')return false;
 const site=String(w.location).toLowerCase();
 return ['fa','face'].includes(site)||amputatableLimbSites.has(site)&&['left','right'].includes(w.side);
}
export function canStartFrostAmputation(w){
 return canAmputateFrostWound(w)&&(!w.healing?.treated||w.healing.blockedReason==='grievous-frost-amputation-deferred');
}
export function canAmputateInfectedLimb(w){
 return !!w&&!w.healed&&w.healing?.infected===true&&(w.bodyKind===undefined||w.bodyKind==='human')&&
  amputatableLimbSites.has(amputationLocation(w.location))&&['left','right'].includes(w.side);
}
export function applyConfirmedFrostAmputation(args={}){
 return applyConfirmedAmputation(args,false);
}
export function applyConfirmedInfectionAmputation(args={}){
 return applyConfirmedAmputation(args,true);
}
function applyConfirmedAmputation({state,round,eventId,woundId,daySinceInjury,
 physicianML,physicianIndex,physicianRoll,dexSecondaryModifier=0,
 locationShock,shockML,shockRoll,compoundD10=null,amputationStrengthML=null,amputationRoll=null,
 procedureTime=null,otherWoundDays={},otherWoundMinuteOffsets={},gmConfirmed=false,traumashield=null},infection){
 const s=begin(state,{round,eventId,daySinceInjury});const source=wound(s,woundId);
 verifyWoundDay(s,woundId,daySinceInjury);
 const symbols=hmkHumanLocationSymbols(source.location);
 const site=String(source.location).toLowerCase();
 const limb=amputatableLimbSites.has(amputationLocation(site));
 requireRule(gmConfirmed===true&&!!symbols&&(infection?canAmputateInfectedLimb(source):
  canStartFrostAmputation(source)),
  infection?'Amputace infekce vyžaduje aktivně infikovanou lidskou končetinu a doloženou stranu (HMK str.181)':
   'Frost G Amputation: ověřená lidská končetina nebo obličej (HMK str.178)');
 const {bleeding,shock}=concurrentTreatmentBlockers(s);
 requireRule(!shock&&!bleeding.length&&(!infection||!s.coma?.active&&!s.shockFollowup),
  'Před zákrokem musí skončit krvácení a povinné vyhodnocení Shock / Coma');
 const context=amputationCompoundContext(s.wounds,source);
 requireRule(!context.needsSide,'Před Compound Injury doplňte stranu dřívější rány končetiny.');
 if(limb)requireRule(['left','right'].includes(source.side),
  'Amputace končetiny vyžaduje doloženou pravou nebo levou stranu');
 requireRule(int(physicianIndex,0,20)&&int(physicianML,0,200)&&int(physicianRoll,1,100)&&
  int(dexSecondaryModifier,-100,100)&&int(locationShock,0,10)&&
  int(shockML,0,200)&&int(shockRoll,1,100),
  'Amputace vyžaduje Physician Index/ML, d100, Location Shock a skutečný Shock d100');
 if(procedureTime!==null)requireRule(procedureTime.gmConfirmed===true&&
  int(procedureTime.startMinute,0,1000000000)&&int(procedureTime.endMinute,0,1000000000)&&
  procedureTime.endMinute>=procedureTime.startMinute+1,'AMP vyžaduje doloženou minutu zákroku');
 const treatmentLevel=infection?4:source.level; // HMK p181 uses the Grievous Frost AMP row.
 const eml=treatmentRollEMLFromInjury({physicianML,aspect:'frost',injuryLevel:treatmentLevel,
  daysSinceInjury:daySinceInjury,dexSecondaryModifier});
 const sl=successLevel(physicianRoll,eml);
 const {required,compound,edge,needsStrength,strengthOnPrior,baseBleeder}=
  projectAmputationEdge({context,physicianSL:sl,compoundD10,eventId});
 requireRule(!required||compound,'Amputace vyžaduje skutečný Compound Injury d10 (HMK str.168).');
 const prior=compound?.compoundedExisting&&s.wounds.find(w=>w.id===compound.compoundedExisting.id);
 const amp=needsStrength?hmkAmputationAssessment({location:source.location,aspect:'e',level:5,severity:'G',
  strengthML:amputationStrengthML,roll:amputationRoll,isFolk:true}):null;
 const severity=edge.severity;
 const fatigue=s.fatigue.windedness+s.fatigue.weariness+s.fatigue.otherWeakness+s.bloodLoss.weaknessFatigue;
 const shockEML=shockML-fatigue-(amp?.shockTestModifier===-20?20:0);
 const shockSL=successLevel(shockRoll,shockEML);
 const impact=calculateShockState({locationShock,injuryShock:compound.injuryShock,shockSL});
 const shield=traumashield?.(impact.index,eventId)??null;
 if(shield){
  impact.index=shield.after;
  impact.state=shockStateFromIndex(shield.after);
 }
 const names={none:'NONE',stunned:'STN',incapacitated:'INC',unconscious:'UNC',killed:'KIA'};
 const next=names[applyShockState(SHOCK_STATE[s.shock],impact.state)];
 requireRule(!!next,'Neznámý Shock Carryover po Amputation Treatment');
 const bleed=baseBleeder||bleedingEligibleForInjury({injury:edge,bleedingClass:symbols.bleeds})||
  !strengthOnPrior&&amp?.forceBleeder===true;
 let reopenedBleederId=null;
 if(prior){
  const oldSeverity=prior.severity;
  prior.level=compound.compoundedExisting.level;
  prior.severity=compound.compoundedExisting.severity;
  if(oldSeverity==='M'&&prior.severity!=='M')prior.moralePending=true;
  if(oldSeverity!=='G'&&prior.severity==='G'){
   s.mishaps??=[];
   for(const kind of hmkInjuryMishaps(prior.location,'G','human'))
    s.mishaps.push({id:`mishap:${eventId}:compound:${kind}`,woundId:prior.id,kind,resolved:false});
  }
  if(strengthOnPrior&&amp){
   prior.amputation={severed:amp.severed,triangleModifier:amp.triangleModifier,sl:amp.slName,
    roll:amp.roll,strengthML:amp.strengthML,shockTestModifier:amp.shockTestModifier};
   if(amp.forceBleeder){
    prior.bleeding=true;prior.nextAdvanceRound=round+60;reopenedBleederId=prior.id;
   }
  }
 }
 const edgeWound={id:'wound:'+eventId,location:source.location,severity,level:edge.level,aspect:'e',
  bleeding:bleed,nextAdvanceRound:bleed&&next!=='KIA'?round+60:null,
  recordedRound:round,originEventId:eventId,bodyKind:'human',side:source.side??null,
  shockSL:Object.keys(SL).find(x=>SL[x]===shockSL),moralePending:severity==='S'||severity==='G',
  // The AMP procedure itself removes the frost-affected limb/feature,
  // irrespective of the new Edge injury's severity or its later healing.
  amputation:{severed:true,viaTreatment:true,
   ...(infection?{sourceInfectedWoundId:source.id}:{sourceFrostWoundId:source.id}),
   triangleModifier:symbols.triangle,sl:(!strengthOnPrior?amp?.slName:null)??null,
   roll:(!strengthOnPrior?amp?.roll:null)??null,strengthML:(!strengthOnPrior?amp?.strengthML:null)??null,
   shockTestModifier:(!strengthOnPrior?amp?.shockTestModifier:null)??0},
  ...(infection?{fromInfectedWoundId:source.id}:{fromFrostWoundId:source.id})};
 // The excised frost-affected part is no longer treated as a separately
 // healing physical wound; the newly inflicted Edge wound MUST be healed.
 source.healed=true;source.bleeding=false;source.nextAdvanceRound=null;
 source.healing={...(source.healing??{}),treated:true,...(infection?{infectionAmputated:true}:{frostAmputated:true}),healedDay:daySinceInjury,
  amputationResult:edgeWound.id,physicianIndex,physicianRoll,physicianEML:eml,
  amputationProcedureTime:procedureTime?{...procedureTime}:null};
 if(!infection){
  source.healing.grimWound=false;source.healing.nextGrimShockDay=null;
  delete source.healing.blockedReason;
 }
 s.wounds.push(edgeWound);
 const originalShock=s.shock;
 if(next!==originalShock||amp?.dead)s.shockOriginRound=round;
 s.shock=amp?.dead?'KIA':next;
 if(['INC','UNC'].includes(s.shock))s.posture.prone=true;
 if(s.shock==='KIA'){
  s.extendedShock=null;s.coma=null;s.shockFollowup=null;
  for(const w of s.wounds)w.nextAdvanceRound=null;
 }else if(s.shock!==originalShock&&['STN','INC','UNC'].includes(s.shock)){
  s.shockFollowup={kind:s.shock,originRound:round,dueRound:round+(s.shock==='UNC'?120:1),
   phase:s.shock==='UNC'?'after-ten-minutes':'end-next-turn',timelineId:s.encounterTimelineId??null};
 }
 s.mishaps??=[];
 for(const kind of hmkInjuryMishaps(edgeWound.location,edgeWound.severity,'human'))
  s.mishaps.push({id:`mishap:${eventId}:${kind}`,woundId:edgeWound.id,kind,resolved:false});
 const resumedInjuries=[];
 if(infection){
  source.healing.infected=false;
  source.healing.nextInfectionDay=null;
  source.healing.nextHealingDay=null;
  source.healing.nextGrimShockDay=null;
  source.healing.grimWound=false;
  setInfectionWeakness(s,source,0);
  if(s.shock!=='KIA'&&!s.wounds.some(x=>x.healing?.infected))
   resumedInjuries.push(...resumeOtherInjuryHealing(s,source.id,otherWoundDays,otherWoundMinuteOffsets));
 }
 track(s,{eventId,round,type:infection?'infection-amputation-treatment':'frost-amputation-treatment',details:{woundId:source.id,newWoundId:edgeWound.id,
  daySinceInjury,physicianML,physicianIndex,physicianRoll,eml,sl:Object.keys(SL).find(x=>SL[x]===sl),
  edgeLevel:edgeWound.level,bleeding:edgeWound.bleeding,locationShock,shockML,shockRoll,shockEML,
  injuryShock:compound.injuryShock,...(shield?{traumashield:shield}:{}),compound:required?{d10:compoundD10,tn:compound.tn,success:compound.success,
   affectedId:compound.compoundedInjuryId??null,reopenedBleederId}:null,
  shockSL:edgeWound.shockSL,shock:s.shock,amputation:amp,procedureMinutes:1,
  procedureTime:procedureTime?{...procedureTime}:null,...(infection?{infectionDefeated:true,resumedInjuries}:{}),source:infection?'HMK pp178,180–181,168–169':'HMK pp178,180,168–169'}});
 return {state:s,edgeWound,shock:s.shock,resumedInjuries};
}

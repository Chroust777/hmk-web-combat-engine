/** Disjoint origin for healthcare actions; physical consequences are shared.
 * A weather wound is NOT a Melee/Combat hit. A Combat encounter reads its
 * actual impairment but does not own its original Weather tests or treatment.
 * HMK v1.2 pp. 167–170, 177–182, 185.
 */
export const MEDICAL_ORIGIN=Object.freeze({WEATHER:'travel-weather',FIRE:'mundane-fire',TRAVEL:'travel-accident',FALL:'skill-fall',FISHING:'skill-fishing',ALCHEMY:'alchemy-dissolution',SHOUT:'alchemy-shout',ASPHYXIA:'swimming-asphyxia',COMBAT:'combat',GM:'gm-confirmed'});
export const isNoncombatMedicalOrigin=origin=>origin===MEDICAL_ORIGIN.WEATHER||origin===MEDICAL_ORIGIN.FIRE||origin===MEDICAL_ORIGIN.TRAVEL||origin===MEDICAL_ORIGIN.FALL||origin===MEDICAL_ORIGIN.FISHING||origin===MEDICAL_ORIGIN.ALCHEMY||origin===MEDICAL_ORIGIN.SHOUT||origin===MEDICAL_ORIGIN.ASPHYXIA||origin===MEDICAL_ORIGIN.GM||origin==='gm-health';

// Older alchemy saves recorded the real minute and Aural anchor already, but
// the pending Shock roll was untagged. Only recover a directly witnessed origin.
export function projectLegacyAlchemyShock(state,clock,characterId){
 const pending=state?.shockFollowup;
 if(!['STN','INC','UNC'].includes(pending?.kind)||pending.phase!==(pending.kind==='UNC'?'after-ten-minutes':'end-next-turn')||pending.domain||pending.timelineId||!clock)return state;
 const event=state.events?.at(-1);
 if(event?.type!=='hmk-alchemy-dissolution-aural'||event.round!==pending.originRound||
    event.details?.nonCombat!==true||event.details?.crucialShock?.state!==pending.kind)return state;
 const minute=event.details.calendarMinute;
 if(!Number.isSafeInteger(minute)||minute<0||minute>clock.minute||!clock.anchors?.some(
  a=>a.kind==='aural'&&a.characterId===characterId&&a.episodeId===event.id&&a.minute===minute))return state;
 return {...state,shockFollowup:{...pending,domain:MEDICAL_ORIGIN.ALCHEMY,sourceId:event.id,originMinute:minute}};
}
export function verifiedAlchemyComa(state,q){
 return q?.domain===MEDICAL_ORIGIN.ALCHEMY&&q.kind==='UNC'&&!q.woundId&&state.events.some(event=>
  event.id===q.sourceId&&event.type==='hmk-alchemy-dissolution-aural'&&event.details?.nonCombat===true&&
  event.details?.crucialShock?.state==='UNC'&&event.details.calendarMinute===q.originMinute);
}
export function medicalOriginOfWound(wound,events=[]){
 if(!wound||typeof wound.id!=='string')return null;
 const original=Array.isArray(events)?events.find(e=>e.id===wound.originEventId):null;
 if(wound.originDomain===MEDICAL_ORIGIN.GM&&original?.type==='gm-health-wound-create'&&
  original.details?.woundId===wound.id&&original.details?.gmOverride===true)return MEDICAL_ORIGIN.GM;
 if(wound.originDomain===MEDICAL_ORIGIN.TRAVEL&&original?.type==='travel-accident-injury'&&
  original.details?.domain===MEDICAL_ORIGIN.TRAVEL&&
  original.details?.woundId===wound.id&&
  original.details?.sourceId===wound.originEventId.slice('skill-injury:survival-accident:'.length))return MEDICAL_ORIGIN.TRAVEL;
 if(wound.originDomain===MEDICAL_ORIGIN.WEATHER&&original?.type==='travel-weather-injury'&&
  original.details?.domain===MEDICAL_ORIGIN.WEATHER&&
  original.details?.woundId===wound.id)return MEDICAL_ORIGIN.WEATHER;
 if(wound.originDomain===MEDICAL_ORIGIN.FALL&&original?.type==='skill-fall-injury'&&
  original.details?.domain===MEDICAL_ORIGIN.FALL&&original.details?.sourceId===original.id&&
  original.details?.woundId===wound.id)return MEDICAL_ORIGIN.FALL;
 if(wound.originDomain===MEDICAL_ORIGIN.FISHING&&original?.type==='skill-fishing-injury'&&
  original.id===`skill-injury:fishing-cf:${original.details?.sourceId}`&&
  original.details?.domain===MEDICAL_ORIGIN.FISHING&&original.details?.woundId===wound.id)return MEDICAL_ORIGIN.FISHING;
 // Original fire assessments were already stored under their own IDs in older saves.
 const fireProof=original?.id?.startsWith('mundane-fire:')&&events.find(e=>e.id===original.id+':proof'&&
  e.type==='mundane-fire-proof'&&'mundane-fire:'+e.details?.sourceId===original.id&&
  e.details?.site?.location===wound.location);
 if(fireProof&&((fireProof.details.fireMode==='Area'&&original.type==='hmk-area-impact'&&wound.id==='area:'+original.id)||
    (fireProof.details.fireMode==='Location'&&original.type==='confirmed-hit'&&original.details?.woundId===wound.id)))
  return MEDICAL_ORIGIN.FIRE;
 if(wound.originDomain===MEDICAL_ORIGIN.COMBAT&&original?.type==='confirmed-hit')return MEDICAL_ORIGIN.COMBAT;
 // The linked source event must precede the new wound; this also rejects cycles.
 if(wound.fromInfectedWoundId&&original?.type==='infection-amputation-treatment'&&
    original.details?.newWoundId===wound.id&&original.details?.woundId===wound.fromInfectedWoundId){
  const priorEvents=events.slice(0,events.indexOf(original));
  const source=priorEvents.find(e=>e.details?.woundId===wound.fromInfectedWoundId&&
   ['gm-health-wound-create','travel-accident-injury','travel-weather-injury','skill-fall-injury','skill-fishing-injury'].includes(e.type));
  if(source)return medicalOriginOfWound({id:wound.fromInfectedWoundId,originEventId:source.id,originDomain:source.details.domain??
   (source.type==='gm-health-wound-create'?MEDICAL_ORIGIN.GM:undefined)},priorEvents);
 }
 // A frost amputation makes a NEW Edge wound. It inherits the medical origin
 // of the original documented frost injury, NOT the name of the executor.
 // Strictly verify both immutable event links; never classify an ordinary
 // Combat Edge wound as Travel solely because it is an amputation.
 if(wound.fromFrostWoundId&&original?.type==='frost-amputation-treatment'&&
    original.details?.newWoundId===wound.id&&
    original.details?.woundId===wound.fromFrostWoundId){
  const source=events.find(e=>e.id===String(wound.fromFrostWoundId).replace(/^wound:/,''));
  if(source?.type==='travel-weather-injury'&&source.details?.domain===MEDICAL_ORIGIN.WEATHER&&
    source.details?.woundId===wound.fromFrostWoundId)return MEDICAL_ORIGIN.WEATHER;
 }
 // Previous pre-release Weather state: use its immutable original proof rather
 // than treating every frost/fire injury as environmental.
 if(wound.originDomain===undefined&&String(wound.originEventId||'').startsWith('skill-weather-skin:')&&
  original?.details?.weatherTrauma?.sourceId)return MEDICAL_ORIGIN.WEATHER;
 return MEDICAL_ORIGIN.COMBAT;
}
// Recover legacy daily Shock from the recorded procedure, not the wound onset.
export function projectLegacyGrimShock(state,clock,characterId){
 const pending=state?.shockFollowup;
 if(!pending||pending.domain||pending.timelineId||state.coma?.active||state.extendedShock||!clock)return state;
 const event=state.events?.findLast(e=>e.type!=='injury-healing-roll');
 if(event?.type!=='grim-wound-shock'||event.round!==pending.originRound||event.details?.newShock!==pending.kind)return state;
 const wound=state.wounds.find(w=>w.id===event.details.woundId);
 const domain=medicalOriginOfWound(wound,state.events);
 if(!isNoncombatMedicalOrigin(domain))return state;
 const receipt=clock.events?.find(e=>e.type==='resolution'&&e.sourceEventId===event.id&&
  e.characterId===characterId&&e.kind==='hmk-grim-shock-form');
 if(!Number.isSafeInteger(receipt?.minute)||receipt.minute<0||receipt.minute>clock.minute)return state;
 return {...state,shockFollowup:{...pending,domain:domain===MEDICAL_ORIGIN.GM?'gm-health':domain,
  sourceId:event.id,originMinute:receipt.minute,woundId:wound.id}};
}
/** Recover an open fire Shock only from the original wound and calendar witness. */
export function projectLegacyFireShock(state,clock,characterId){
 const q=state?.shockFollowup;
 if(!q||q.domain||!clock||state.coma?.active||state.extendedShock)return state;
 const proof=state.events?.at(-1);
 if(proof?.type!=='mundane-fire-proof'||proof.round!==q.originRound||proof.details?.resultShock!==q.kind)return state;
 const sourceId='mundane-fire:'+proof.details.sourceId;
 if(proof.id!==sourceId+':proof'||(q.timelineId&&q.timelineId!==sourceId))return state;
 const wound=state.wounds?.find(w=>w.originEventId===sourceId&&(!q.woundId||q.woundId===w.id));
 if(medicalOriginOfWound(wound,state.events)!==MEDICAL_ORIGIN.FIRE)return state;
 const anchor=clock.anchors?.find(a=>a.kind==='wound'&&a.characterId===characterId&&a.woundId===wound.id&&
  a.combatEventId===sourceId&&a.source==='confirmed-health');
 if(!Number.isSafeInteger(anchor?.minute)||anchor.minute<0||anchor.minute>clock.minute)return state;
 return {...state,shockFollowup:{...q,domain:MEDICAL_ORIGIN.GM,sourceId,originMinute:anchor.minute,woundId:wound.id,timelineId:null}};
}
/** Locate the recorded Blood Loss that established the current Shock state. */
export function calendarBloodShockCause(state,{kind,originMinute,bloodLossEventId}={}){
 const events=state?.events||[];
 const event=events.findLast(e=>
  ['travel-blood-loss','travel-blood-stoppage'].includes(e.type)&&e.details?.gainedBP>0&&
  Number.isSafeInteger(e.details.campaignMinute)&&e.details.campaignMinute<=originMinute&&
  e.details.shockBefore!==e.details.shock);
 if(!event||event.details.shock!==kind||(bloodLossEventId&&event.id!==bloodLossEventId))return null;
 const wound=state.wounds?.find(w=>w.id===event.details.woundId);
 const domain=medicalOriginOfWound(wound,events);
 return isNoncombatMedicalOrigin(domain)&&event.details.domain===domain?{event,wound,domain}:null;
}
/** Route the recorded loss of blood rather than the shared health flag. */
export function bloodLossMedicalOrigin(state){
 const events=state?.events??[];
 const event=events.findLast(e=>
  (['travel-blood-loss','travel-blood-stoppage','blood-loss-advance'].includes(e.type)&&e.details?.gainedBP>0)||
  (e.type==='blood-stoppage'&&['S','F','CF'].includes(e.details?.advanceSL)));
 if(!event)return null;
 if(!event.type.startsWith('travel-'))return MEDICAL_ORIGIN.COMBAT;
 const origin=medicalOriginOfWound(state.wounds?.find(w=>w.id===event.details.woundId),events);
 return isNoncombatMedicalOrigin(origin)?origin:null;
}
export function medicalWounds(state,origin){
 if(!state||!Array.isArray(state.wounds)||!Array.isArray(state.events))throw Error('Chybí doložený zdravotní stav');
 if(!Object.values(MEDICAL_ORIGIN).includes(origin))throw Error('Neznámý původ lékařské procedury');
 return state.wounds.filter(w=>medicalOriginOfWound(w,state.events)===origin);
}
export function medicalWeatherShockDue(state,minute){
 const q=state?.shockFollowup;
 if(!isNoncombatMedicalOrigin(q?.domain))return null;
 if(!Number.isSafeInteger(q.originMinute)||q.originMinute<0||!q.sourceId)throw Error('Weather Shock nemá původní kalendářovou minutu');
 const dueMinute=q.kind==='UNC'?q.originMinute+10:q.originMinute;
 return {sourceId:q.sourceId,kind:q.kind,originMinute:q.originMinute,dueMinute,
  due:Number.isSafeInteger(minute)&&minute>=dueMinute};
}

const woundTravelOrigins=new Set([MEDICAL_ORIGIN.TRAVEL,MEDICAL_ORIGIN.WEATHER,MEDICAL_ORIGIN.FALL]);
function recordedAnchor(clock,characterId,kind,woundId=null){
 const anchor=clock.anchors?.findLast(a=>a.characterId===characterId&&a.kind===kind&&
  (woundId===null||a.woundId===woundId));
 if(anchor?.source==='confirmed-health'&&Number.isSafeInteger(anchor.minute)&&anchor.minute>=0&&anchor.minute<=clock.minute)
  return anchor;
}

/** Older saved records may retain the exact injury and timing evidence while
 * the open procedure is missing its routing fields. Project those fields
 * for the existing medical form without changing rolls or campaign time. */
export function projectLegacyTravelTrauma(state,clock,characterId){
 if(!state||!clock||!characterId)return state;
 const q=state.shockFollowup;
 let projected=state;
 if(q&&q.domain===undefined&&['after-ten-minutes','end-next-turn'].includes(q.phase)){
  const wound=state.wounds?.find(w=>w.id===q.woundId);
  const domain=medicalOriginOfWound(wound,state.events);
  if(woundTravelOrigins.has(domain)){
   const original=state.events.find(e=>e.id===wound.originEventId);
   const proof=original.details;
   const anchor=recordedAnchor(clock,characterId,'wound',wound.id);
   if(anchor?.combatEventId===original.id&&original.round===q.originRound&&proof.targetId===characterId&&
    proof.shock===q.kind&&proof.domain===domain&&proof.originMinute===anchor.minute&&
    (!q.timelineId||q.timelineId===wound.timelineId)&&typeof proof.sourceId==='string'&&proof.sourceId){
    projected={...projected,shockFollowup:{...q,domain,sourceId:proof.sourceId,originMinute:anchor.minute}};
   }
  }
 }
 for(const [field,kind,hrField] of [['extendedShock','extended-shock','extendedShockHR'],['coma','coma','comaHR']]){
  const course=state[field];
  if(!course||course.domain!==undefined||kind==='coma'&&!course.active)continue;
  const anchor=recordedAnchor(clock,characterId,kind);
  const original=anchor&&state.events?.find(e=>e.id===anchor.combatEventId&&e.type==='shock-recovery');
  const proof=original?.details;
  if(!woundTravelOrigins.has(proof?.domain)||!Number.isSafeInteger(proof[hrField])||proof[hrField]<=0||
   typeof proof.sourceId!=='string'||!proof.sourceId)continue;
  if(course.woundId){
   const wound=state.wounds?.find(w=>w.id===course.woundId);
   if(medicalOriginOfWound(wound,state.events)!==proof.domain)continue;
  }
  projected={...projected,[field]:{...course,domain:proof.domain,sourceId:proof.sourceId}};
 }
 return projected;
}

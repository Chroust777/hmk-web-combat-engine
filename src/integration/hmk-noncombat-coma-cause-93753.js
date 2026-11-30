/** HMK 1.2 pp.169, 179: Coma HR derives from the original causal injury.
 * A travel hazard can never provide fictitious Location Shock / IL inputs.
 * Read only; uses original shared healthState and its immutable injury event.
 */
import {MEDICAL_ORIGIN,calendarBloodShockCause,isNoncombatMedicalOrigin} from './hmk-medical-origin.js?v=94.264';
import {verifiedHumanLocationShock} from './hmk-weather-trauma-completion.js?v=94.262';
import {verifiedMountedAnimalAnatomy} from './hmk-mounted-live-animal-falling.js';
const unavailable=reason=>({ready:false,reason});
export function verifiedNoncombatComaCause({actor,state,shockFollowup}={}){
 const q=shockFollowup;
 if(!actor?.id||!state||!q||!isNoncombatMedicalOrigin(q.domain)||typeof q.sourceId!=='string'||!q.sourceId)
  return unavailable('Chybí doložený nevojenský původ Shock a původní zdroj.');
 if(q.phase==='after-all-bleeding-stopped'){
  const cause=calendarBloodShockCause(state,q);
  if(!cause)return unavailable('Chybí doložená rána, jejíž ztráta krve vyvolala tento Shock.');
  return anatomicalComaCause(actor,cause.wound,cause.event,
   cause.event.details.injuryLevel??cause.wound.level);
 }
 const grim=state.events?.find(e=>e.id===q.sourceId&&e.type==='grim-wound-shock'&&e.details?.woundId===q.woundId);
 if(grim){
  const {locationShock,injuryShock:injuryLevel,woundId}=grim.details;
  const initialHR=12-locationShock-injuryLevel;
  if(Number.isSafeInteger(locationShock)&&locationShock>=0&&locationShock<=10&&
     Number.isSafeInteger(injuryLevel)&&injuryLevel>=4&&injuryLevel<=5&&initialHR>0&&
     state.wounds?.some(w=>w.id===woundId))
   return {ready:true,locationShock,injuryLevel,woundId,sourceEventId:grim.id,initialHR};
  return unavailable('Grim Wound nemá doložený Location Shock nebo IL pro Coma.');
 }
 if(q.domain===MEDICAL_ORIGIN.GM&&q.sourceId.startsWith('mundane-fire:')){
  const proof=state.events?.find(e=>e.id===q.sourceId+':proof'&&e.type==='mundane-fire-proof'&&
   e.details?.woundId===q.woundId&&e.details?.resultShock===q.kind);
  const w=state.wounds?.find(w=>w.id===q.woundId&&w.originEventId===q.sourceId);
  const locationShock=proof?.details?.locationShock,injuryLevel=proof?.details?.injuryShock;
  if(w&&Number.isSafeInteger(locationShock)&&locationShock>=0&&locationShock<=6&&
   Number.isSafeInteger(injuryLevel)&&injuryLevel>=1&&12-locationShock-injuryLevel>0)
   return {ready:true,locationShock,injuryLevel,woundId:w.id,sourceEventId:proof.id,initialHR:12-locationShock-injuryLevel};
  return unavailable('Požár nemá doloženou příčinnou ránu, Location Shock a Injury Level.');
 }
 if(q.domain===MEDICAL_ORIGIN.WEATHER&&q.woundId){
  const event=state.events?.find(e=>e.type==='travel-weather-injury'&&e.details?.woundId===q.woundId&&
   e.details?.sourceId===q.sourceId&&e.details?.targetId===actor.id);
  const w=state.wounds?.find(w=>w.id===q.woundId&&w.originEventId===event?.id);
  const injuryLevel=event?.details?.weatherTrauma?.shockIL;
  const locationShock=w&&verifiedHumanLocationShock(w.location);
  if(Number.isSafeInteger(locationShock)&&Number.isSafeInteger(injuryLevel)&&
   injuryLevel>0&&12-locationShock-injuryLevel>0)
   return {ready:true,locationShock,injuryLevel,woundId:w.id,sourceEventId:event.id,initialHR:12-locationShock-injuryLevel};
 }
 if(![MEDICAL_ORIGIN.TRAVEL,MEDICAL_ORIGIN.FALL,MEDICAL_ORIGIN.FISHING].includes(q.domain))
  return unavailable('Původní klimatický Shock nemá doložené vyvolávající anatomické zranění: Location Shock a IL nelze odhadovat.');
 const type=q.domain===MEDICAL_ORIGIN.FALL?'skill-fall-injury':
  q.domain===MEDICAL_ORIGIN.FISHING?'skill-fishing-injury':'travel-accident-injury';
 const matches=(state.events||[]).filter(e=>e?.type===type&&e.details?.sourceId===q.sourceId&&e.details?.domain===q.domain&&e.details?.targetId===actor.id&&typeof e.details.woundId==='string');
 if(matches.length!==1)return unavailable('Chybí právě jedna doložená původní událost zranění.');
 const event=matches[0];
 const wounds=(state.wounds||[]).filter(w=>w?.id===event.details.woundId&&w.originEventId===event.id&&w.originDomain===q.domain);
 if(wounds.length!==1)return unavailable('Původní rána nesouhlasí s událostí zranění.');
 return anatomicalComaCause(actor,wounds[0],event,wounds[0].level);
}
function anatomicalComaCause(actor,w,event,injuryLevel){
 if(!Number.isSafeInteger(injuryLevel)||injuryLevel<1||injuryLevel>5)
  return unavailable('Není doložen přesný Injury Level původní rány.');
 const animalBreed=actor.hmk?.verifiedMountedBreed;
 const loc=String(w.location||'').toLowerCase();
 let ls;
 if(animalBreed){
  const anatomy=verifiedMountedAnimalAnatomy(animalBreed);
  if(!anatomy)return unavailable('Není ověřena anatomie zvířete HMK str.355.');
  ls=anatomy.locations.find(x=>x.code===loc)?.shock;
 }else{
  if(w.bodyKind&&w.bodyKind!=='human')return unavailable('Neodpovídající anatomie původní lidské rány.');
  ls=verifiedHumanLocationShock(loc);
 }
 if(!Number.isSafeInteger(ls)||ls<0||ls>15)return unavailable('Původní rána neobsahuje ověřenou lokalizaci Shock.');
 if(12-ls-injuryLevel<=0)return unavailable('Coma HR z původní anatomie není v pravidlovém rozsahu.');
 return {ready:true,locationShock:ls,injuryLevel,woundId:w.id,sourceEventId:event.id,initialHR:12-ls-injuryLevel};
}

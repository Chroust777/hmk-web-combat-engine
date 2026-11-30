/** HMK v1.2 pp.177–180. Read-only candidates for real Physician Treatment.
 * No guessed ML, no substitute patient skill, no Combat session or clock write.
 */
import {availableMasteries} from './hmk-skill-test-engine.js';
import {secondaryModifier} from '../rules/tests.js';
export function weatherPhysicianCandidates({patient,wound,party=[],requireHigherTreatmentIndex=true,includeUnavailable=false}={}){
 if(!patient||!wound||!Array.isArray(party))return [];
 const prior=(wound.healing?.treatments??[]).map(x=>x.physicianIndex).filter(Number.isFinite);
 const minimum=requireHigherTreatmentIndex&&prior.length?Math.max(...prior):-1;
 return party.flatMap(actor=>{
  if(!actor?.id)return [];
  if(!actor.hmk)return includeUnavailable?
   [{id:actor.id,name:actor.name,ml:null,index:null,unavailable:'nemá HMK profil'}]:[];
  const state=actor.hmk.healthState??{};
  // Only an explicit Blood Stoppage call bypasses the index rule for a
  // repeated Treatment. The patient may still not self-treat a G wound.
  // A self-treatment is permitted only for Minor/Serious wounds and only
  // when the actual circumstances allow it (GM chooses the option).
  const self=actor.id===patient.id;
  const masteries=availableMasteries(actor);
  const mastery=masteries.find(x=>x.name.toLowerCase()==='physician');
  const ml=Number.isSafeInteger(mastery?.ml)&&mastery.ml>=1&&mastery.ml<=200?mastery.ml:null;
  const index=ml===null?null:Math.floor(ml/10);
  const incapacitated=['KIA','UNC','INC','STN'].includes(String(state.shock).toUpperCase())||
   state.coma?.active||!!state.extendedShock||
   ['catatonic','unconscious'].includes(String(state.morale?.state||'').toLowerCase())||
   (state.malnutritionEpisodes??[]).some(x=>x.status==='dead'||(x.status==='active'&&x.hr===0));
  const unavailable=incapacitated?'zdravotně nezpůsobilý':
   state.posture?.prone===true?'leží na zemi (prone) a dosud nevstal':
   self&&!['M','S'].includes(wound.severity)?'vlastní ošetření této rány není možné':
   ml===null?'nemá způsobilou dovednost Physician':
   index<=minimum?'pro další Treatment je nutný vyšší Physician Index':'';
  if(unavailable)return includeUnavailable?[{id:actor.id,name:actor.name,ml,index,unavailable}]:[];
  const dex=actor.hmk.attributes?.dex;
  const dexSecondary=Number.isSafeInteger(dex)&&dex>0?secondaryModifier(dex*5):null;
  // HMK p82: Veterinary Task has a -10 modifier, offset only by
  // a positive Animalcraft Secondary Modifier from this healer.
  const animalcraft=patient.hmk?.verifiedMountedBreed?masteries.find(x=>x.name.toLowerCase()==='animalcraft'):null;
  const veterinaryModifier=patient.hmk?.verifiedMountedBreed?
   Math.min(0,-10+Math.max(0,secondaryModifier(animalcraft?.ml??0))):null;
  return [{id:actor.id,name:actor.name,ml:mastery.ml,index,dexSecondary,self,veterinaryModifier}];
 });
}

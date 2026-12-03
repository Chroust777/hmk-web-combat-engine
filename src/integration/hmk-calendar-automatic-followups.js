import {nextUnprotectedSleeplessMinute} from './hmk-alchemy-remaining.js?v=94.359';
import {concurrentTreatmentBlockers} from './hmk-concurrent-procedures.js';
import {weatherAnimalCandidates} from './hmk-trekking-animal-weather.js?v=94.297';
import {isSevereThermalAreaWound} from '../rules/healing.js?v=94.273';
import {isUnusableBrewingSV} from './hmk-skill-crafts-600.js?v=94.224';
import {conspiracyNextStep} from './hmk-social-routines.js?v=94.214';
import {mediumConflictStep,mediumConflictTurns} from './hmk-medium-conflict-turns.js?v=94.199';
import {isWorkshopCraft,WORKSHOP_CRAFT_PROJECTS} from './hmk-fletching-work.js?v=94.012';
/** Automatic HMK follow-up discovery. No dice, no guessed physical context.
 * Every obligation is derived from an actual persistent state or a committed
 * Skill Test. Calendar date is authoritative; combat rounds are not minutes.
 * HMK v1.2 pp.62,67,71,148,169,175–190.
 */
import {criticalActivities,skillFollowupActivities} from './hmk-skill-critical-activities.js?v=94.211';
import {trekkingOutstandingCases} from './hmk-trekking-followups.js';
import {pendingTrackingAwareness} from './hmk-tracking-awareness-537.js';
import {dueInjuryMorale,unresolvedInjuryMishaps} from './persistent-combat-state.js';
import {bloodLossMedicalOrigin,medicalOriginOfWound,MEDICAL_ORIGIN,isNoncombatMedicalOrigin} from './hmk-medical-origin.js?v=94.262';
import {swimmingMinuteEvidence} from './hmk-skill-environment-consequences.js?v=94.214-boot1';
import {travelBleedingTerm} from './hmk-travel-blood-stoppage-93714.js?v=94.272';
import {fishingGearDue} from './hmk-fishing-cf-gear-538.js?v=94.205';
import {projectedVerifiedMalnutritionHealingMinute} from './hmk-nutrition-days.js';
import {MILLING_PROJECTS,writingProjectState} from './hmk-skill-timed-work-591.js?v=94.018';
import {copySource,findCopyStages} from './hmk-script-copy.js?v=94.006';
import {readingSource,readingRows,readingStages} from './hmk-script-reading.js?v=94.225';
import {faerieState,faerieNext,faerieWorkshopState} from './hmk-faeriecraft.js?v=94.012';
const DAY=1440;
const safe=(x)=>Number.isSafeInteger(x)&&x>=0&&x<=1000000000;
const key=(...xs)=>xs.map(x=>encodeURIComponent(String(x))).join(':');
export function travelPsycheSource(journal,actorId,sourceId){
 return !!sourceId&&journal.some(row=>row.characterId===actorId&&
  (row.skillTestProof?.type==='weather-injury-morale'&&row.skillTestProof.originEventId===sourceId||
   row.combatProof?.actionKind==='hmk-sleep-deprivation-day'&&row.combatProof.sourceEventId===sourceId&&
   row.combatProof.report?.psycheAdded===1));
}
/** Immutable bridge from committed travel to existing Weather Onset.
 * All event dates and IDs derive from the confirmed episode receipt. */
export function episodeWeatherAftercareId(episodeId,actorId,kind){
 return ['episode-weather',episodeId,actorId,kind].map(x=>encodeURIComponent(String(x))).join(':');
}
export function automaticHMKFollowups(clock,characters=[],journal=[],episodeAnchor=()=>null,inventory=[]){
 const all=[],unknown=[],suspended=[];
 if(!clock)return {all,unknown,suspended};
 const push=(person,kind,sourceId,description,minute,route='combat',extra={})=>{
  if(!safe(minute))return unknown.push({characterId:person.id,name:person.name,kind,sourceId,route,description,reason:kind==='skill-fall'?'Původní Skill Test nemá doloženou minutu. Falling Routine je třeba vyřešit podle skutečné výšky; původní test zůstává zachován.':'Chybí doložený okamžik či lhůta'});
  const id=key('automatic',kind,person.id,sourceId);
  if(all.some(x=>x.id===id))return;
  all.push({id,characterId:person.id,name:person.name,kind,sourceId,description,minute,
   route,status:minute<=clock.minute?'due':'future',...extra});
 };
 // Only new travel receipts explicitly marked external may create these
 // obligations. Legacy receipts already persisted medical effects in the trip.
 for(const receipt of journal){
  const episode=receipt.calendarTimeEpisode;
  if(episode?.weatherAftercare!=='external-v93.676'||receipt.calendarCampaignId!==
   (clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`))continue;
  for(const w of episode.weatherExposure||[]){
   if(!w.exposed)continue;
   const person=characters.find(c=>c.id===w.id);
   if(!person||person.hmk?.healthState?.shock==='KIA')continue;
   const original=journal.find(j=>j.id===w.proofId&&j.characterId===w.id&&
    j.calendarCampaignId===receipt.calendarCampaignId);
   if(!original&&!w.passiveResistance){unknown.push({characterId:w.id,name:person.name,kind:'weather-onset',
    sourceId:receipt.id,reason:'Chybí původní Endurance/Survival Skill Test.'});continue;}
   const sourceId=episodeWeatherAftercareId(receipt.id,w.id,w.kind);
   if(journal.some(j=>j.characterId===w.id&&j.skillTestProof?.type==='skill-weather-onset'&&
    (j.skillTestProof.sourceId===sourceId||
     (j.skillTestProof.sourceId===w.proofId&&j.skillTestProof.report?.kind===w.kind))))continue;
   push(person,'weather-onset',sourceId,
    `${w.kind==='cold'?'Cold':'Heat'} Hazard – potvrdit zdravotní následek z původního Skill Testu (HMK 149,185)`,
    episode.endMinute,'skills',{episodeId:receipt.id,originalSkillProofId:w.proofId,passiveResistance:!!w.passiveResistance});
  }
 }
 for(const {source,animal,kind} of weatherAnimalCandidates({journal,characters,clock})){
  if(source.episodeId)push(animal,'weather-onset',source.id,
   (kind==='cold'?'Cold':'Heat')+' Hazard zvířete · cestovní interval',source.campaignMinute,'hazards');
 }
 for(const c of characters){
  const s=c?.hmk?.healthState; if(s?.shock==='KIA')continue;
  const swimming=swimmingMinuteEvidence(journal,c.id,clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`,clock.minute);
  if(swimming.primary&&!swimming.completed)
   push(c,'swimming-aftermath',swimming.primary.id,'Swimming – uzavřít pohyb nebo Asphyxia (HMK 86, 183)',clock.minute,'skills');

  for(const origin of journal.filter(row=>row.characterId===c.id&&row.skillTestProof?.type==='conspiracy-roll'&&
   row.calendarCampaignId===(clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`))){
   const stage=conspiracyNextStep(journal,origin);
   if(stage)push(c,'conspiracy-followup',origin.id,stage==='exposure'?
    'Conspiracy · Persuasion po CF (HMK 139)':'Conspiracy · Persuasion při SV 3–4 nebo vzdát pokus (HMK 139)',origin.campaignMinute,'skills');
  }

  // HMK pp.184–186: nutrition is an ailment in persistent Combat State.
  // Its first onset is based on explicit sole-source 24h ration proofs.
  // Advance and Healing dice are NEVER inferred from the time alone.
  for(const m of s?.malnutritionEpisodes??[])if(m.status==='active'&&m.campaignId===(clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`))
   {const campaignId=clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`;
    const predicted=projectedVerifiedMalnutritionHealingMinute(journal,campaignId,c.id,clock.minute,m.kind,m.nextDueMinute,{inventory,characters});
    const healingSoon=Number.isSafeInteger(predicted)&&predicted<m.nextDueMinute;
    push(c,'malnutrition-course',m.id,healingSoon?
     `${m.kind==='thirst'?'Thirst':'Starvation'} · Healing d100 při nejbližší plné denní dávce (HMK 185–186; automatický výdej nesených dávek, potvrzená spotřeba či zajištění GM)`:
     `${m.kind==='thirst'?'Thirst':'Starvation'} · Exposure Advance/Healing d100 (HMK 185–186)`,
     healingSoon?predicted:m.nextDueMinute,'calendar',{episodeId:m.id,...(healingSoon?{nutritionHealingForecast:true,originalDueMinute:m.nextDueMinute}:{})});
   }
  // HMK p.300: a bestowed talisman does NOT simply expire. At the exact
  // end of every period its recipient must make Spirit SR (two successful
  // SR for outsiders). The ORIGINAL astral-talisman executor extends the
  // period or terminates the effect; the calendar cannot skip that roll.
  for(const talisman of c.hmk?.liveEffects?.talismans??[]){
   if(talisman.active===false||!Number.isSafeInteger(talisman.until)||
     talisman.until<0||!talisman.itemId)continue;
   const possessionLossMinute=safe(talisman.missingSince)?talisman.missingSince+DAY:null;
   push(c,'talisman-period',talisman.itemId,
    'Talisman – Spirit SR při konci období (HMK 300; outsider 2 úspěchy)',
    talisman.until,'skills',{sourceId:talisman.itemId,
     ...(possessionLossMinute===null?{}:{possessionLossMinute})});
  }
  // Mental-trauma recovery is independently valid without an encounter/combat state.
  // The wound and environmental branches below need actual combat evidence.
  // All these are current unresolved obligations, not new fabricated time intervals.
  for(const w of s?.wounds??[])if(w.bleeding&&!w.healed){
   if(isNoncombatMedicalOrigin(medicalOriginOfWound(w,s.events))){
    try{
     const bleeding=travelBleedingTerm({clock,actorId:c.id,wound:w,state:s});
     push(c,'bleeding',w.id,'Cestovní Bleeder – Blood Stoppage / Blood Loss po 5 minutách (HMK 178)',
      bleeding.dueMinute,'hazards',{woundId:w.id,originDomain:medicalOriginOfWound(w,s.events),
       treatmentStarted:!!bleeding.plan,anchorMinute:bleeding.anchorMinute});
    }catch(error){unknown.push({characterId:c.id,name:c.name,kind:'bleeding',sourceId:w.id,
     description:'Cestovní Bleeder – povinná zdravotní kontrola (HMK 178)',reason:error.message});}
   }else push(c,'bleeding',w.id,'Aktivní Bleeder – Blood Stoppage / Blood Loss Advance (HMK 177–178)',
    clock.minute,'combat',{woundId:w.id});
  }
  // Skill-generated Serious/Grievous injuries use the SAME mandatory
  // Injury Morale and Mishap queue as a weapon hit (HMK pp.161–162,170).
  // Previously, a Skill Accident outside active Initiative could leave them
  // hidden even though Treatment/Healing were already displayed.
  if(s?.format==='hmk-character-health-v1'){
   for(const m of unresolvedInjuryMishaps(s)){const wound=s.wounds.find(w=>w.id===m.woundId),weather=isNoncombatMedicalOrigin(medicalOriginOfWound(wound,s.events));
    push(c,'injury-mishap',m.id,weather?(medicalOriginOfWound(wound,s.events)==='skill-fall'?'Injury Mishap po pádu (HMK 170)':'Cestovní Injury Mishap – povinná zdravotní následnost (HMK 170)'):'Nevyřízený Injury Mishap – původní Combat průvodce (HMK 161,170)',clock.minute,weather?'hazards':'combat',{woundId:m.woundId});}
   for(const m of dueInjuryMorale(s)){const wound=s.wounds.find(w=>w.id===m.woundId),weather=isNoncombatMedicalOrigin(medicalOriginOfWound(wound,s.events));
    push(c,'injury-morale',m.woundId,weather?(medicalOriginOfWound(wound,s.events)==='skill-fall'?'Injury Morale po pádu – až po zotavení ze Shock (HMK 162)':'Cestovní Injury Morale – až po zotavení ze Shock (HMK 162)'):'Povinný Morale po Serious/Grievous zranění (HMK 162)',clock.minute,weather?'hazards':'combat',{woundId:m.woundId});}
  }
  // Every committed injury without a resolved initial treatment decision
  // needs routing into the existing Treatment/Untreated workflow. No roll is
  // fabricated and the GM may explicitly record that treatment was absent.
  // HMK 179–180: the patient cannot begin wound Treatment until blood
  // stoppage and Extended Shock permit it. A still-due UNC Shock Reroll
  // must first pass its *real* ten-minute deadline; scheduling Treatment at
  // the wound's creation minute otherwise deadlocks the calendar before
  // the Shock Reroll can ever be performed. Keep the wound and its pending
  // treatment visible as a nonblocking suspension, never fake a treatment.
  const untreated=(s?.wounds??[]).filter(w=>!w.healed&&(!w.healing||isSevereThermalAreaWound(w)&&w.healing.treated===false));
  const {bleeding,shock:extendedShock}=concurrentTreatmentBlockers(s);
  const pendingBlood=bleeding.some(w=>!w.healed);
  const pendingShock=extendedShock||
   (!!s?.shockFollowup&&['INC','UNC'].includes(s.shock));
  for(const w of untreated){
   if(pendingBlood||pendingShock){
    suspended.push({characterId:c.id,name:c.name,kind:'treatment',woundId:w.id,
     sourceId:w.id,description:'Treatment pozastaven – nejprve Blood Stoppage / Shock (HMK 179–180)',
     reason:pendingBlood?'Rána stále krvácí':extendedShock?'Probíhá Extended Shock':
      'Povinný Shock Reroll dosud nebyl vyhodnocen'});
    continue;
   }
   push(c,'treatment',w.id,'Nová rána – Treatment nebo doložené bez ošetření (HMK 178–179)',clock.minute,
    isNoncombatMedicalOrigin(medicalOriginOfWound(w,s.events))?'hazards':'combat',{woundId:w.id});
  }
  if(s?.shockFollowup&&!s.coma?.active&&!isNoncombatMedicalOrigin(s.shockFollowup.domain)){
   const pending=s.shockFollowup;
   if(pending.kind==='UNC'&&pending.phase==='after-ten-minutes'){
    // HMK p169: an unconscious subject rerolls after ten actual minutes.
    // Use only the ORIGINAL wound-time anchor, never the current clock
    // (which otherwise creates a deadlock before the ten minutes can elapse).
    const origins=(s.wounds??[]).filter(w=>w.recordedRound===pending.originRound&&
      (!pending.timelineId||w.timelineId===pending.timelineId));
    const matches=origins.flatMap(w=>(clock.anchors??[]).filter(a=>a.kind==='wound'&&
      a.characterId===c.id&&a.woundId===w.id));
    const unique=[...new Set(matches.map(a=>a.minute))];
    if(unique.length===1)push(c,'shock-followup',pending.originRound,
      'UNC Shock Reroll po 10 minutách od potvrzeného zranění (HMK 169)',unique[0]+10,'combat');
    else unknown.push({characterId:c.id,name:c.name,kind:'shock-followup',
      description:'UNC Shock Reroll po 10 minutách (HMK 169)',
      reason:'Chybí jednoznačná časová kotva původního zranění; GM musí potvrdit okamžik vzniku Shock'});
   }else push(c,'shock-followup',pending.originRound??'shock',
    'Povinný Shock Follow-up – dokončit v bojovém průvodci (HMK 169)',clock.minute,'combat');
  }
  // A Weather blood Shock remains latent while ANY Bleeder is still open.
  // The mandatory reroll arises after all wounds stop, not once per BP.
  if(s?.bloodShockPending&&!s.shockFollowup&&!s.extendedShock&&!s.coma?.active&&
   !(s.wounds||[]).some(w=>w.bleeding&&!w.healed)&&!isNoncombatMedicalOrigin(bloodLossMedicalOrigin(s)))
   push(c,'blood-shock','pending','Povinný Blood Loss Shock (HMK 178)',clock.minute,'combat');
  if(s?.asphyxiaComaPending?.active)push(c,'asphyxia','pending','Asphyxia / Coma – dokončit doložené následky (HMK 183)',clock.minute,'hazards');
  if(c.hmk?.arcane?.pendingPsycheTraitChoice)push(c,'psyche-choice','pending',
   'Nevyřízená volba Psyche Traitu (HMK 188–190)',clock.minute,
   travelPsycheSource(journal,c.id,c.hmk.arcane.pendingPsycheTraitChoice.sourceEventId)?'hazards':'combat');
  for(const h of s?.environmentalHazards??[]){
   if(!h.active)continue;
   if(h.skinPending)push(c,'weather-skin',h.sourceId,'Frostbite / Sunburn: dokončit anatomická zranění (HMK 185)',clock.minute,'skills');
   const origin=episodeAnchor(clock,'weather',c.id,h.id);
   if(!origin){unknown.push({characterId:c.id,name:c.name,kind:'weather',sourceId:h.sourceId,
    description:`${h.kind} Exposure – trvající stav`,reason:'Chybí ověřená minuta vzniku expozice (starý záznam)'});continue;}
   // An active treatment can use different 5/15/120-minute periods.
   // Without the persisted treatment method this interval is not inferable.
   // Healing uses a distinct period (warming 120 min, compress 15 min,
   // cool-water compress 5 min); never schedule an exposure advance during healing.
   const method=h.treatmentStarted?'healing':'advance';
   const period=h.treatmentStarted?(h.healingIntervalMinutes??(h.kind==='cold'?120:null)):h.periodMinutes;
   if(!safe(period)||period<=0){unknown.push({characterId:c.id,name:c.name,kind:'weather',sourceId:h.sourceId,
    description:'Exposure Healing v běhu',reason:'Není doložen režim chlazení (5 nebo 15 minut)'});continue;}
   if(safe(h.lastElapsedMinutes))
    push(c,'weather-course',h.sourceId,`${h.kind==='cold'?'Cold':'Heat'} Exposure ${method==='healing'?'Healing':'Course'} d100 (HMK 185)`,
      origin.minute+h.lastElapsedMinutes+period,'skills',{elapsedMinutes:h.lastElapsedMinutes+period,method});
  }
  const sleep=s?.sleepDeprivation;
  if(sleep?.status==='awake'){
   const origin=episodeAnchor(clock,'sleep',c.id,sleep.episodeId);
   if(origin&&safe(sleep.hoursAwake)){
    const campaignId=clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`;
    const lastEventId=sleep.id+':day:'+sleep.hoursAwake;
    const lastRoll=journal.find(row=>row.calendarCampaignId===campaignId&&row.characterId===c.id&&safe(row.campaignMinute)&&
     (row.combatProof?.sourceEventId===lastEventId||row.calendarEpisodeTimedMedical?.combatStateEventId===lastEventId));
    const earliest=Math.max(origin.minute+sleep.hoursAwake*60,lastRoll?.campaignMinute??0)+DAY;
    const due=nextUnprotectedSleeplessMinute(journal,campaignId,c.id,earliest);
    push(c,'sleep-deprivation',sleep.episodeId,
     'Sleep Deprivation – další END SR d10 po 24 h bdění (HMK 176,186)',
     due,'hazards',{hoursAwake:sleep.hoursAwake+24});
   }else unknown.push({characterId:c.id,name:c.name,kind:'sleep-deprivation',
    description:'Sleep Deprivation – otevřené bdění',reason:'Chybí potvrzený začátek 24h období'});
  }
  const arc=c.hmk?.arcane;
  if(arc?.auralShockLevels>0){
   const origin=clock.anchors.filter(a=>a.kind==='aural'&&a.characterId===c.id).at(-1)??null;
   if(origin){
    const last=arc.auralRecoveryLastDay;
    // For repeat rolls use the last certified in-game minute, NEVER midnight
    // inferred from a mere day index. A legacy roll without minute stays unknown.
    const prior=journal.filter(j=>j.characterId===c.id&&j.combatProof?.actionKind==='aural-shock-recovery'&&j.combatProof.gameDay===last).at(-1);
    if(Number.isSafeInteger(last)&&!safe(prior?.campaignMinute)){
     unknown.push({characterId:c.id,name:c.name,kind:'aural-recovery',
      description:'Aural Shock Recovery – další den',reason:'Starší úspěšný hod nemá doloženou minutu kampaně'});
    }else{
     const next=(Number.isSafeInteger(last)?Math.max(origin.minute,prior.campaignMinute):origin.minute)+DAY;
     push(c,'aural-recovery','aural',`Aural Shock Recovery – Will d100 (HMK 190)`,next,'combat');
    }
   }else unknown.push({characterId:c.id,name:c.name,kind:'aural-recovery',
    description:'Aural Shock Recovery',reason:'Chybí doložený okamžik vzniku Aural Shock'});
  }
  const possession=arc?.mediumPossessionId&&journal.find(row=>row.id===arc.mediumPossessionId&&row.characterId===c.id&&
   row.calendarCampaignId===(clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`)&&row.mediumShadeProof);
  if(possession&&!arc.auralShockLevels&&!arc.pendingPsycheTraitChoice){
   const rows=mediumConflictTurns(journal,possession),step=mediumConflictStep(possession,rows);
   const last=rows.at(-1);
   if(step.step==='waiting')push(c,'possession-recovery',last.id,'Possession Recovery · Will d100 (HMK 190)',step.dueMinute,'combat');
   if(step.step==='possessed'){
    const origin=last.mediumConflictProof.input.action==='recover'?last:journal.findLast(row=>row.characterId===c.id&&
     row.combatProof?.actionKind==='aural-shock-recovery'&&row.combatProof.after===0&&row.campaignMinute>=step.minute);
    if(origin)push(c,'possession-interval',last.id,'Possession Recovery · interval d6 (HMK 190)',origin.campaignMinute,'combat');
   }
  }
  for(const t of arc?.psycheTraumas??[]){
   if(t.recovered===true)continue;
   const id=key(t.trait,...(t.sourceEventIds??[]));
   const route=t.sourceEventIds?.some(sourceId=>travelPsycheSource(journal,c.id,sourceId))?'hazards':'combat';
   // HMK p.188: the chosen Psyche Trait manifests about ten minutes
   // after trauma, separately from its later d6-day recovery.
   if(t.manifestationPending&&!t.manifested){
    // Source-event identity belongs to the ORIGINAL trauma, not the later
    // administrator's selection of the trait. Choosing a trait five minutes
    // later does not shift its physiologic ~10-minute manifestation time.
    const sources=(t.sourceEventIds??[]).map(originId=>journal.find(j=>j.characterId===c.id&&
      j.combatProof?.sourceEventId===originId&&
      j.combatProof?.actionKind!=='spell-psyche-trait-choice')??
      journal.find(j=>j.characterId===c.id&&j.skillTestProof?.report?.sourceEventId===originId));
    if(sources.length&&sources.every(j=>safe(j?.campaignMinute))){
     push(c,'psyche-manifestation',id,`Psyche Trait ${t.trait} – nástup po přibližně 10 minutách (HMK 188)`,
      Math.max(...sources.map(j=>j.campaignMinute))+10,route,{trait:t.trait});
    } else unknown.push({characterId:c.id,name:c.name,kind:'psyche-manifestation',sourceId:id,
      description:`Nástup Psyche Traitu ${t.trait}`,reason:'Chybí ověřený čas vzniku traumatu v historickém zápisu'});
    continue;
   }
   if(!t.manifested)continue;
   if(t.recoverySchedulePending)push(c,'psyche-interval',id,
    `Psyche Recovery · ${t.trait}: nejprve d6 dní (HMK 189)`,clock.minute,route);
   else if(Number.isSafeInteger(t.psycheRecoveryPlan?.dueGameDay)){
    const plan=t.psycheRecoveryPlan;
    const witness=journal.find(j=>j.characterId===c.id&&j.combatProof?.actionKind==='psyche-recovery-schedule'&&j.combatProof?.sourceEventId===plan.scheduleEventId);
    if(safe(witness?.campaignMinute))push(c,'psyche-recovery',id,
      `Psyche Recovery · ${t.trait}: Will d100 (HMK 189)`,
      witness.campaignMinute+plan.intervalD6*DAY,route);
    else unknown.push({characterId:c.id,name:c.name,kind:'psyche-recovery',sourceId:id,description:`Psyche Recovery · ${t.trait}`,reason:'Chybí přesná minuta doloženého d6 plánu; nelze určit čas Will testu'});
   }
  }
 }
 // Persistent trekking results become distinct obligations until an actual
 // rules-executor proof, not a calendar click, resolves each hazard.
 for(const t of trekkingOutstandingCases(characters,journal,clock.campaignId??null)){
  const actor=characters.find(c=>c.id===t.characterId);
  if(actor)push(actor,t.kind,t.sourceId,t.description,t.minute,t.route,{hazard:t.hazard});
 }
 // A critical failure has *activity-dependent* consequences: request the
 // existing follow-up workflow, never fabricate a fall, injury or date.
 for(const e of journal){
  const p=e?.skillTestProof;if(!p)continue;
  if(e.calendarCampaignId&&clock.campaignId&&e.calendarCampaignId!==clock.campaignId)continue;
  // Every episode-requested Skill Test belongs to the travel episode's
  // own task graph. Its CF/F (including Survival Hazard) must not spawn a
  // second generic calendar task. An ordinary stand-alone Skill Test has no
  // calendarEpisodeSkillLink and retains the original follow-up behavior.
  // A recorded Survival CF remains open until its original injury routine
  // completes when the travel episode was explicitly cut at an Accident.
  // Unlike older in-episode hazards, the confirmed trip is NOT the injury proof.
  const deferredAccident=e.calendarEpisodeSkillLink?.field==='orientationProofId'?journal.find(j=>
   j.calendarCampaignId===e.calendarCampaignId&&j.calendarTimeEpisode?.orientation?.skillId===e.id&&
   j.calendarTimeEpisode.hazardDetails?.some(h=>h.hazard==='accident'&&h.externalMedicalPending)):null;
  if(e.calendarEpisodeSkillLink&&!deferredAccident)continue;
  const actualDueMinute=deferredAccident?.calendarTimeEpisode?.endMinute??e.campaignMinute;
  if(deferredAccident&&journal.some(done=>done.skillTestProof?.type==='skill-physical-consequence'&&
   (done.skillTestProof.sourceId===e.id||journal.some(link=>link.id===done.skillTestProof.sourceId&&
    link.skillTestProof?.type==='critical-followup'&&link.skillTestProof.originId===e.id))))continue;
  if(p.type==='critical-followup'){
   // A non-dice Survival Hazard follows the original Trekking CF. It has no
   // secondary SL at all, but still requires actual hazard dice / GM routing.
   if(!['CF','F'].includes(p.result?.level)&&p.activity!=='trek-survival-hazard')continue;
   if(['climb-easy','climb-difficult','acro-balance','jumping-sv'].includes(p.activity)&&
      !journal.some(z=>['climbing-falling','skill-physical-consequence'].includes(z.skillTestProof?.type)&&z.skillTestProof.sourceId===e.id)){
    const actor=characters.find(c=>c.id===p.actorId);
    if(actor){
     const activity=criticalActivities(p.activity==='acro-balance'?'Acrobatics':p.skill).find(a=>a.id===p.activity);
     const context=[p.skill,activity?.label||p.activity,p.technique||'navazující test',p.result?.level].filter(Boolean).join(' · ');
     push(actor,'skill-fall',e.id,`Pád po ${context}: určit skutečnou výšku a dokončit Falling Routine (HMK 67)`,e.campaignMinute,'skills');
    }
   }
   const physicalResolved=journal.some(z=>z.skillTestProof?.type==='skill-physical-consequence'&&z.skillTestProof.sourceId===e.id);
   if(fishingGearDue(journal,e)&&!physicalResolved){
    const actor=characters.find(c=>c.id===p.actorId);
    if(actor)push(actor,'skill-injury',e.id,'Fishing · následné F – vyřešit nesenou výbavu (HMK 71)',e.campaignMinute,'skills');
   }else if((p.activity==='fishing-sv'&&p.result?.level==='CF')||p.activity==='trek-survival-hazard'){
    if(!physicalResolved){
     const actor=characters.find(c=>c.id===p.actorId);
     if(actor)push(actor,'skill-injury',e.id,p.activity==='fishing-sv'?'Fishing – vyhodnotit náhodné zranění d10e (HMK 71)':'Survival CF – dokončit přes původní Skill Test (HMK 148)',e.campaignMinute,'skills');
    }
   }
   continue;
  }
  if(!['success-value-test','success-value-specific','secondary-mastery-value-test','secondary-mastery-test','assistance-success-test','opposed-success-test','success-test'].includes(p.type))continue;
  const sides=p.a?[{id:p.actorId,skill:p.skills?.[0],result:p.a,side:'A'},...(p.b?[{id:p.opponentId,skill:p.skills?.[1],result:p.b,side:'B'}]:[])]:[{id:p.actorId,skill:p.skill,result:p.result,side:'A'}];
  for(const x of sides){
   const writing=e.calendarSkillProjectSV591?.kind==='writing'&&x.side==='A';
   const options=skillFollowupActivities(x.skill,x.result?.level,{
    writingPoetics:writing&&p.secondaryRollResult?.routineId==='writing-poetics',
    acrobaticsContext:x.side==='A'?p.acrobaticsContext:undefined
   });
   if(!['F','CF'].includes(x.result?.level)||x.result.forcedCF||!options.length)continue;
   // The corresponding executors require a documented routine. A generic
   // Skill Test with the same skill must not stop the campaign clock.
   if(x.skill==='Survival'&&!deferredAccident)continue;
   if(x.skill==='Animalcraft'&&!p.animalTrainingSV590)continue;
   // A timed manufacturing test has its own setback and loss-of-time schedule.
   if(x.side==='A'&&x.skill==='Lockcraft'&&e.calendarSkillProjectSV591?.kind==='lockcraft')continue;
   // An Orienteering Survival CF already has its mandatory p.148 Survival
   // Hazard resolved by the *same* confirmed travel episode. Do not create a
   // second, generic calendar CF for the identical d100. During atomic episode
   // completion, the caller supplies an in-memory (never persisted) preflight
   // certificate. Once committed, the durable episode result is the proof.
   // Before either exists the original CF still blocks unrelated time jumps.
   const episodeOrienteeringCF=x.skill==='Survival'&&x.result.level==='CF'&&
    e.calendarEpisodeSkillLink?.field==='orientationProofId';
   // The confirmed Trekking episode is evidence that its Survival Hazard
   // was handled. An Accident is different: its Agility/Injury sequence is
   // deferred to the actual Skill Tests ledger. Clear this SAME CF only
   // when its linked physical-consequence receipt exists; never clear on
   // a coincidental injury, a GM click or a different character's test.
   const accidentMedicalResolved=journal.some(done=>
    done.calendarCampaignId===e.calendarCampaignId&&
    done.skillTestProof?.type==='skill-physical-consequence'&&
    (done.skillTestProof.sourceId===e.id||journal.some(link=>
     link.id===done.skillTestProof.sourceId&&
     link.calendarCampaignId===e.calendarCampaignId&&
     link.skillTestProof?.type==='critical-followup'&&
     link.skillTestProof.originId===e.id)));
   const episodeAlreadyHandled=episodeOrienteeringCF&&journal.some(z=>
    (z.calendarScopedCriticalResolution?.originId===e.id&&
     z.calendarScopedCriticalResolution.campaignId===e.calendarCampaignId)||
    (z.calendarCampaignId===e.calendarCampaignId&&
     z.calendarTimeEpisode?.orientation?.skillId===e.id&&
     !!z.calendarTimeEpisode.survivalHazard&&
     (z.calendarTimeEpisode.hazardDetails||[]).every(h=>
      !h.requiresGMCompletion&&(!h.externalMedicalPending||
       (h.hazard==='accident'&&accidentMedicalResolved)))));
   if(episodeAlreadyHandled)continue;
   if(journal.some(z=>z.skillTestProof?.type==='critical-followup'&&z.skillTestProof.originId===e.id&&z.skillTestProof.side===x.side))continue;
   const c=characters.find(c=>c.id===x.id);
   if(c)push(c,'skill-critical',e.id+'-'+x.side,writing?'Writing · vyhodnotit Will po CF při tvorbě (HMK 132)':
    `${x.skill} ${x.result.level} – GM ověří konkrétní činnost a případný navazující test (HMK ${options[0].page})`,actualDueMinute,'skills',
    {originId:e.id,side:x.side,level:x.result.level,decisionRequired:!writing});
  }
 }
 // Animal Training CF adds a physically confirmed d3 number of 30-day
 // Kethiran months (HMK pp.11,65). A training START already recorded for
 // the SAME stable animal and SAME original Animalcraft SV determines the
 // date exactly. Do not create a permanent unknown-date obligation when
 // those immutable receipts exist: that would deadlock the Calendar before
 // the extended training can be finished. Unlinked extensions still need
 // their original plan.
 for(const event of journal){
  if(event.calendarCampaignId!==clock.campaignId)continue;
  const t=event.skillTestProof?.trainingExtension,w=event.skillTestProof?.writingExtension;
  if(!t&&!w)continue;
  const person=characters.find(c=>c.id===event.characterId);if(!person)continue;
  if(t){
   const cf=event.skillTestProof;
   const origin=journal.find(j=>j.id===cf.originId&&j.calendarCampaignId===clock.campaignId&&j.characterId===person.id);
   const link=origin?.skillTestProof?.animalTrainingSV590;
   const start=journal.find(j=>j.id===link?.startId&&j.calendarCampaignId===clock.campaignId);
   const scheduled=start?.calendarAnimalTrainingStart590;
   const reduced=t.timeReductionMonths;
   const total=t.totalMonths;
   const due=safe(scheduled?.startMinute)&&Number.isSafeInteger(total)?scheduled.startMinute+total*30*DAY:null;
   const baseDue=safe(scheduled?.dueMinute)?(scheduled.calendarDayEligibility600===true?
      Math.floor(scheduled.dueMinute/DAY)*DAY:scheduled.dueMinute):null;
   if(cf.type==='critical-followup'&&cf.activity==='animal-training'&&
      origin?.skillTestProof?.type==='secondary-mastery-value-test'&&
      (origin.skillTestProof?.a?.level??origin.skillTestProof?.result?.level)==='CF'&&
      link?.format==='hmk-animal-training-sv-93893-v1'&&
      link.animalId===t.animalId&&link.ownerId===person.id&&
      scheduled?.animalId===t.animalId&&scheduled?.ownerId===person.id&&
      Number.isSafeInteger(reduced)&&(reduced===0||reduced===1)&&
      [1,2,3].includes(t.dieD3)&&t.additionalMonths===t.dieD3&&
      t.baseMonths===6-reduced&&total===t.baseMonths+t.dieD3&&
      safe(scheduled.startMinute)&&safe(baseDue)&&safe(due)&&
      safe(origin.campaignMinute)&&origin.campaignMinute>=baseDue-reduced*30*DAY){
    // No new roll, fabricated end date, or automatic completion. The
    // existing Animal Training form checks this same due when GM finishes.
    continue;
   }
  }
  if(w){
   const origin=journal.find(j=>j.id===event.skillTestProof.originId&&j.calendarCampaignId===clock.campaignId&&j.characterId===person.id);
   const link=origin?.calendarSkillProjectSV591;
   const start=journal.find(j=>j.id===link?.startId&&j.calendarCampaignId===clock.campaignId)?.calendarSkillProjectStart591;
   if(start?.kind==='writing'&&start.actorId===person.id&&start.scope===w.scope&&
    [1,1.5,2].includes(w.completionTimeMultiplier))continue;
  }
  const reason=t?'Původní datum a vazba Animalcraft SV na konkrétní zahájený výcvik nejsou doložené.':'Doba psaní vyžaduje doložený původní kalendářní plán a skutečný pracovní rytmus.';
  const description=t?`Animal Training CF · ${t.animalName}: d3 ${t.dieD3} → +${t.additionalMonths} měsíce (HMK 65)`:
   `Writing CF · ${w.scope}: ${w.completionTimeMultiplier*100} % původního času (HMK 132)`;
  unknown.push({characterId:person.id,name:person.name,kind:t?'animal-training-date':'writing-completion-date',
    sourceId:event.id,description,reason});
 }
 for(const row of journal){
  const project=row.calendarSkillProjectStart591;
  if(project?.kind!=='writing'||row.calendarCampaignId!==clock.campaignId)continue;
  const person=characters.find(c=>c.id===project.actorId);
  if(!person)continue;
  const state=writingProjectState(journal,row);
  if(state.phase==='initial')push(person,'writing-quality',row.id,
   'Writing · provést Success Value · '+project.projectName+' (HMK 132)',state.readyMinute,'skills',{requiresAction:false});
  if(state.phase==='retry')push(person,'writing-retry',row.id,
   'Writing · další pokus · '+project.projectName+' (HMK 132)',state.readyMinute,'skills',{requiresAction:false});
  if(state.phase==='finish'&&(project.writingPlan||state.result.level==='CF'||state.attempt.calendarSkillProjectSV591.previousAttemptId))push(person,'writing-completion',state.attempt.id,
   'Writing · potvrdit dokončení '+project.projectName+' (HMK 132)',state.dueMinute,'skills');
 }
 for(const row of journal){
  const copy=row.calendarScriptCopy;
  if(copy?.stage!=='start'||row.calendarCampaignId!==clock.campaignId)continue;
  const person=characters.find(c=>c.id===row.characterId),source=copySource(journal,copy.sourceId,row.calendarCampaignId);
  if(!person||!source)continue;
  const {test,done}=findCopyStages(journal,row);
  if(done)continue;
  push(person,'script-copy',row.id,test?'Opis · rozdělit hvězdy a dokončit '+source.name:'Opis · nejčasnější hod pro '+source.name,
   test?test.campaignMinute:row.campaignMinute+Math.ceil(source.baseMinutes/2),'skills',{requiresAction:false});
 }
 for(const row of journal){
  const read=row.calendarScriptReading;
  if(read?.stage!=='start'||row.calendarCampaignId!==clock.campaignId)continue;
  const person=characters.find(c=>c.id===row.characterId),source=readingSource(journal,read.sourceId,row.calendarCampaignId);
  if(!person||!source)continue;
  const stages=readingStages(readingRows(journal,row.calendarCampaignId,row.characterId),row);
  if(stages.done)continue;
  const allocation=stages.read?.calendarScriptReading.read;
  const reflection=stages.reflect?.calendarScriptReading.reflection;
  const time=allocation?Math.max(allocation.readDue,stages.read.campaignMinute)+(reflection?.reflectionMinutes??0):
   stages.test?.campaignMinute??row.campaignMinute+Math.ceil(read.pages*5/2);
  push(person,'script-reading',row.id,'Reading · '+source.name,time,'skills',{requiresAction:false});
 }
 for(const row of journal){
  const batch=row.calendarSkillProjectStart591;
  if(batch?.kind!=='brewing'||row.calendarCampaignId!==clock.campaignId)continue;
  const source=journal.find(x=>x.calendarSkillProjectSV591?.startId===row.id);
  if(!source||isUnusableBrewingSV(source)||journal.some(x=>x.calendarSkillBrewReady600?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  if(person)push(person,'brew-mature',row.id,'Brewing · dokončit zrání '+batch.projectName,batch.craftReadyMinute,'skills',{requiresAction:false});
 }
 for(const row of journal){
  const project=row.calendarSkillProjectStart591;
  if(!isWorkshopCraft(project?.kind)||row.calendarCampaignId!==clock.campaignId||
   journal.some(x=>x.calendarSkillFletching996?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  if(!person)continue;
  const source=journal.find(x=>x.calendarSkillProjectSV591?.startId===row.id);
  const allocation=journal.find(x=>x.calendarSkillFletchingAllocation996?.startId===row.id)?.calendarSkillFletchingAllocation996;
  const reverie=project.faerieLinked?faerieWorkshopState(journal,row.id):null;
  if(allocation&&reverie&&!reverie.expired&&faerieNext(reverie,clock.minute))continue;
  const step=allocation?'potvrdit dokončení':source?'vyhodnotit výsledek':'provést Success Value';
  push(person,'fletching-project',row.id,WORKSHOP_CRAFT_PROJECTS[project.kind].label+' · '+project.projectName+' · '+step,
   allocation?.outcome.dueMinute??source?.campaignMinute??project.earliestMinute,'skills',{requiresAction:false});
 }
 for(const row of journal){
  const project=row.calendarSkillProjectStart591;
  if(!['brewing','glassworking','jewelcraft','metalcraft','woodworking',...Object.keys(MILLING_PROJECTS)].includes(project?.kind)||row.calendarCampaignId!==clock.campaignId||
   journal.some(x=>x.calendarSkillProjectSV591?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  const label=MILLING_PROJECTS[project.kind]?.label||project.kind[0].toUpperCase()+project.kind.slice(1);
  if(person)push(person,'printed-craft-project',row.id,
   label+' · '+project.projectName+' · provést Success Value',
   project.earliestMinute,'skills',{requiresAction:false});
 }
 for(const row of journal){
  const plan=row.calendarSkillProjectStart591;
  if(plan?.kind!=='engineering'||row.calendarCampaignId!==clock.campaignId||
   journal.some(x=>x.calendarSkillProjectComplete591?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  if(!person)continue;
  const source=journal.find(x=>x.calendarSkillProjectSV591?.startId===row.id);
  const schedule=journal.find(x=>x.calendarEngineeringDesignTiming?.startId===row.id)?.calendarEngineeringDesignTiming;
  const step=schedule?'dokončit návrh':source?'vyhodnotit Design Roll':'provést Success Value';
  push(person,'engineering-project',row.id,'Engineering · '+plan.projectName+' · '+step,
   schedule?.dueMinute??source?.campaignMinute??plan.earliestMinute,'skills',{requiresAction:false});
 }
 for(const row of journal){
  if(row.calendarFaeriecraft?.stage!=='start'||row.calendarCampaignId!==clock.campaignId)continue;
  const person=characters.find(c=>c.id===row.characterId),step=faerieNext(faerieState(journal,row.id),clock.minute);
  if(!person||!step)continue;
  const label={leave:'věnovat se reverie',enter:'znovu vstoupit do reverie',finish:'provést Craft SV a Spirit SR',expire:'uzavřít nedokončenou reverie'}[step.stage];
  push(person,'faeriecraft-project',row.id,row.title+' · '+label,step.minute,'skills',{requiresAction:false});
 }
 for(const row of journal){
  const plan=row.calendarConstructionStart;
  if(!plan||row.calendarCampaignId!==clock.campaignId||journal.some(x=>x.calendarConstructionComplete?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  if(!person)continue;
  const result=journal.find(x=>x.calendarConstructionRoll?.startId===row.id)?.calendarConstructionRoll.result;
  push(person,'construction-project',row.id,
   (result?'Dokončení stavby · ':'Construction Roll v polovině · ')+row.title,
   result?.dueMinute??plan.halfwayMinute,'skills',{requiresAction:!result});
 }
 for(const row of journal){
  const plan=row.calendarShipwrightStart;
  if(!plan||row.calendarCampaignId!==clock.campaignId||journal.some(x=>x.calendarShipwrightComplete?.startId===row.id))continue;
  const person=characters.find(c=>c.id===row.characterId);
  if(!person)continue;
  const rolled=journal.find(x=>x.calendarShipwrightRoll?.startId===row.id);
  const terms=journal.find(x=>x.calendarShipwrightFactors?.startId===row.id);
  push(person,'shipwright-project',row.id,
   (terms?'Dokončení plavidla · ':rolled?'Násobitele Shipwright · ':'Shipwright Roll · ')+row.title,
   terms?.calendarShipwrightFactors.result.dueMinute??rolled?.campaignMinute??plan.startMinute,'skills',{requiresAction:false});
 }
 // Tracking SV 3–4 has a *conditional* p.147 Awareness check, not an
 // unconditional extra d100. Restore this obligation from immutable journal.
 for(const tracking of pendingTrackingAwareness(journal,clock.campaignId??null)){
  const p=tracking.calendarTrekTrackingProof;
  const actor=characters.find(c=>c.id===p.trackerId);
  if(actor)push(actor,'tracking-awareness',tracking.id,
   'Tracking SV '+p.score.adjustedSV+' → Awareness d100; úspěch = 1 Spoor star (HMK 147)',
   tracking.campaignMinute,'skills',{trackingId:tracking.id,decisionRequired:true});
 }
 all.sort((a,b)=>a.minute-b.minute||a.id.localeCompare(b.id));
 return {all,unknown,suspended};
}

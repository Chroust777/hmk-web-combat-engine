import {isSevereThermalAreaWound,grimWoundDueDay,woundCourseMinute} from '../rules/healing.js?v=94.299';
import {deceasedCalendarActors} from './hmk-calendar-deceased.js';
import {noncombatHealthDestination} from './hmk-calendar-event-routing.js?v=94.262';
import {medicalOriginOfWound,MEDICAL_ORIGIN,isNoncombatMedicalOrigin,projectLegacyGrimShock,projectLegacyAlchemyShock,projectLegacyFireShock,projectLegacyTravelTrauma} from './hmk-medical-origin.js?v=94.276';
import {validateConcurrentProcedures,openConcurrentProcedures,assertConcurrentProceduresAppendOnly,concurrentTreatmentBlockers,concurrentTreatmentBlockerText} from './hmk-concurrent-procedures.js';
/**
 * HMK v1.2 p.178–182: absolute campaign-time *evidence*, not an alternative
 * combat or healing rules engine. Only GM-confirmed time is authoritative.
 * A day has 1,440 minutes. Day numbers are intentionally neutral: no
 * unsupported Kèthîran month/calendar names or real-world timezone.
 */
import {validateCalendarPlans,nextGMBlockingEvent,assertCalendarPlansAppendOnly} from './hmk-calendar-planner.js?v=94.140';
import {automaticHMKFollowups} from './hmk-calendar-automatic-followups.js?v=94.359';
import {calendarMoraleProjection} from './hmk-calendar-morale-93891.js';
import {projectedCalendarJournal} from './hmk-calendar-campaign-lifecycle.js';
import {automaticAilmentOnset} from './hmk-calendar-automatic-onsets.js';
import {operationalProjectJournal} from './hmk-project-cancellation-94017.js';
import {gmCalendarCancellationMatches} from './hmk-calendar-gm-cancellation.js';
import {pendingParalyticChecks} from './hmk-herbal-paralytic.js';
import {pendingSoporificTests,pendingSoporificEffects} from './hmk-herbal-soporific.js';
export const DAY_MINUTES=1440;
const validInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const ensure=(ok,msg)=>{if(!ok)throw Error(msg);};
const MAX_MINUTE=1000000000;
const KEY=(kind,characterId,woundId='')=>`${kind}:${characterId}:${woundId}`;
const isVerifiedHealthSource=s=>s==='confirmed-combat'||s==='confirmed-health';
const KNOWN=['wound','extended-shock','coma','blood-loss','poison','disease','weather','sleep','aural'];
// Emergency GM deferral preserves a missing roll as a visible DEBT, not a
// fabricated result.  No dice or medical state changes are performed here.
export const GM_DEFERABLE_HEALTH_KINDS=new Set([
 'poison','disease','coma','extended-shock','blood-loss','grim','healing',
 'infection','weather-shock','weather-course','weather-onset','weather-skin',
 'treatment','bleeding','shock-followup','blood-shock','malnutrition-course',
 'injury-mishap','injury-morale','asphyxia','sleep-deprivation',
 'psyche-recovery','psyche-interval','psyche-manifestation','aural-recovery'
]);
const gmDeferredKey=(x)=>JSON.stringify([x.obligationId,x.characterId,x.kind,x.dueMinute]);
export function isGMDeferredCalendarEvent(clock,x){
 return !!clock?.events?.some(e=>e.type==='gm-defer'&&gmDeferredKey(e)===JSON.stringify([x.id,x.characterId,x.kind,x.minute]));
}

export function displayCampaignMinute(minute){
 ensure(validInt(minute,-MAX_MINUTE,MAX_MINUTE),'Neplatný čas kampaně');
 const day=Math.floor(minute/DAY_MINUTES)+1;
 const tod=((minute%DAY_MINUTES)+DAY_MINUTES)%DAY_MINUTES;
 return `Den ${day} · ${String(Math.floor(tod/60)).padStart(2,'0')}:${String(tod%60).padStart(2,'0')}`;
}
export function validateCampaignCalendar(clock){
 if(clock==null)return null;
 ensure(clock.format==='hmk-campaign-calendar-v1'&&validInt(clock.minute,0,MAX_MINUTE),
  'Neplatný formát nebo čas kalendáře');
 ensure(typeof clock.label==='string'&&clock.label.length<=120,'Neplatný název kalendáře');
 ensure(Array.isArray(clock.anchors)&&clock.anchors.length<=30000&&Array.isArray(clock.events)&&clock.events.length<=30000,
  'Neplatná časová evidence');
 const keys=new Set(),combatKeys=new Set();
 for(const a of clock.anchors){
  ensure(a&&KNOWN.includes(a.kind)&&typeof a.characterId==='string'&&a.characterId.length>0&&
   a.characterId.length<=200&&validInt(a.minute,-MAX_MINUTE,MAX_MINUTE)&&
   (a.kind!=='wound'||(typeof a.woundId==='string'&&a.woundId.length>0&&a.woundId.length<=200))&&
   (a.kind==='wound'||a.woundId==null)&&
   ['gm-attested','confirmed-combat','confirmed-health'].includes(a.source)&&
   (!isVerifiedHealthSource(a.source)||(typeof a.combatEventId==='string'&&a.combatEventId.length>0))&&
   (a.eventId==null||(typeof a.eventId==='string'&&a.eventId.length>0))&&
   (a.episodeId==null||(['poison','disease','weather','sleep','aural'].includes(a.kind)&&typeof a.episodeId==='string'&&a.episodeId.length>0&&a.episodeId.length<=200)),
   'Neplatný důkaz počátku časované procedury');
  const key=KEY(a.kind,a.characterId,a.woundId);
  // Wound IDs are permanent. Shock/Coma/BP may begin another episode after recovery.
  if(a.kind==='wound')ensure(!keys.has(key),'Duplicitní časový počátek '+key);
  keys.add(key);
  if(isVerifiedHealthSource(a.source)){const origin=key+'@'+a.combatEventId;ensure(!combatKeys.has(origin),'Duplicitní zdroj časové epizody');combatKeys.add(origin);}
 }
 let last=-1;const eventIds=new Set();
 for(const e of clock.events){
  ensure(e&&typeof e.id==='string'&&e.id.length>0&&!eventIds.has(e.id)&&
   ['init','advance','anchor','resolution','tr-origin','plan','resolve-plan','cancel-plan','membership','gm-defer','gm-cancel','morale-origin','morale-safety'].includes(e.type)&&validInt(e.minute,0,MAX_MINUTE)&&
   e.minute>=last&&typeof e.reason==='string'&&e.reason.length>0&&e.reason.length<=400,
   'Neplatná nebo zpětně vložená časová událost');
  if(e.type==='morale-origin')ensure(typeof e.characterId==='string'&&e.characterId&&
   ['withdrawing','routed'].includes(e.moraleState)&&validInt(e.originMinute,0,e.minute)&&
   e.gmConfirmed===true&&e.reason.length>=10,'Neplatný GM počátek Morale');
  if(e.type==='morale-safety')ensure(typeof e.characterId==='string'&&e.characterId&&
   ['withdrawing','routed'].includes(e.moraleState)&&e.safe===false&&
   validInt(e.checkAfterMinute,e.minute+1,MAX_MINUTE)&&e.gmConfirmed===true&&
   e.reason.length>=10,'Neplatné GM potvrzení nebezpečí Morale');
  if(e.type==='gm-defer')ensure(typeof e.obligationId==='string'&&e.obligationId.length>0&&e.obligationId.length<=350&&
   typeof e.characterId==='string'&&e.characterId.length>0&&e.characterId.length<=200&&
   GM_DEFERABLE_HEALTH_KINDS.has(e.kind)&&validInt(e.dueMinute,0,MAX_MINUTE)&&
   e.dueMinute<=e.minute&&typeof e.gmNote==='string'&&e.gmNote.trim().length>=10&&
   e.gmNote.length<=400&&e.gmConfirmed===true,
   'Neplatná nouzová GM výjimka nebo chybějící zdůvodnění');
  if(e.type==='gm-cancel')ensure(typeof e.targetId==='string'&&e.targetId.length>0&&e.targetId.length<=350&&
   typeof e.targetKind==='string'&&e.targetKind.length>0&&e.targetKind.length<=350&&
   typeof e.targetCharacterId==='string'&&e.targetCharacterId.length<=200&&
   validInt(e.targetDueMinute,0,MAX_MINUTE)&&
   typeof e.rootSourceId==='string'&&e.rootSourceId.length<=350&&
   typeof e.title==='string'&&e.title.length<=160&&e.gmConfirmed===true,
   'Neplatné GM zrušení kalendářové události');
  eventIds.add(e.id);last=e.minute;
 }
 ensure(clock.events.length>0&&clock.events[0].type==='init'&&clock.events.at(-1).minute===clock.minute,
  'Kalendář nemá doložený poslední čas');
 if(clock.characterIds!==undefined){ensure(Array.isArray(clock.characterIds)&&clock.characterIds.length<=10000&&clock.characterIds.every(x=>typeof x==='string'&&x)&&new Set(clock.characterIds).size===clock.characterIds.length,'Neplatné členství postav v kampani');}
 if(clock.journalMinuteEvidence!==undefined){ensure(Array.isArray(clock.journalMinuteEvidence)&&clock.journalMinuteEvidence.length<=400000,'Neplatné propojení starších časů');
  const jIds=new Set();for(const j of clock.journalMinuteEvidence){ensure(j&&typeof j.id==='string'&&j.id&&!jIds.has(j.id)&&typeof j.characterId==='string'&&validInt(j.minute,-MAX_MINUTE,MAX_MINUTE),'Neplatný historický čas hodu');jIds.add(j.id);}}
 validateCalendarPlans(clock);
 validateConcurrentProcedures(clock);
 return clock;
}
export function createCampaignCalendar({day,hour,minute,label='',eventId,gmConfirmed,campaignId=null,characterIds=null}={}){
 ensure(gmConfirmed===true,'Založení kalendáře musí potvrdit GM');
 ensure(validInt(day,1,600000)&&validInt(hour,0,23)&&validInt(minute,0,59),
  'Zadejte platný den kampaně a čas HH:MM');
 ensure(typeof eventId==='string'&&eventId.length>0,'Chybí identita potvrzení');
 const current=(day-1)*DAY_MINUTES+hour*60+minute;
 const c={format:'hmk-campaign-calendar-v1',label:String(label).slice(0,120),minute:current,
  ...(campaignId?{campaignId}:{}),...(characterIds?{characterIds:[...characterIds]}:{}),anchors:[],events:[{id:eventId,type:'init',minute:current,reason:'GM potvrdil výchozí den a čas kampaně'}]};
 return validateCampaignCalendar(c);
}
export function getCampaignAnchor(clock,kind,characterId,woundId=null){
 if(!clock)return null;
 return clock.anchors.filter(x=>x.kind===kind&&x.characterId===characterId&&
  (kind!=='wound'||x.woundId===woundId)).at(-1)??null;
}
/** Episodes use the original verified Combat event ID, not a second timer. */
export function getCampaignEpisodeAnchor(clock,kind,characterId,episodeId){
 if(!clock)return null;
 return clock.anchors.filter(x=>x.kind===kind&&x.characterId===characterId&&
  (x.combatEventId===episodeId||x.episodeId===episodeId)).at(-1)??null;
}
export function elapsedCalendarDays(clock,kind,characterId,woundId=null){
 const a=getCampaignAnchor(clock,kind,characterId,woundId);
 return a?Math.floor((clock.minute-a.minute)/DAY_MINUTES):null;
}
export function anchorCampaignOrigin(clock,{kind,characterId,woundId=null,elapsedMinutes=0,eventId,source='gm-attested',combatEventId=null,episodeId=null,gmConfirmed=false}={}){
 validateCampaignCalendar(clock);
 ensure(gmConfirmed===true||isVerifiedHealthSource(source),'Původ historické události musí potvrdit GM');
 ensure(KNOWN.includes(kind)&&typeof characterId==='string'&&characterId&&
  (kind!=='wound'||(typeof woundId==='string'&&woundId)), 'Neplatný cíl kotvy');
 const prior=['poison','disease','weather','sleep','aural'].includes(kind)?getCampaignEpisodeAnchor(clock,kind,characterId,combatEventId||episodeId):getCampaignAnchor(clock,kind,characterId,woundId);
 ensure(!prior||(isVerifiedHealthSource(source)&&kind!=='wound'&&combatEventId&&combatEventId!==prior.combatEventId),
  'Časový počátek této události už byl jednou potvrzen');
 ensure(!['poison','disease','weather','sleep','aural'].includes(kind)||
  (isVerifiedHealthSource(source)?!!combatEventId:typeof episodeId==='string'&&episodeId.length>0),'Časovaná epizoda vyžaduje ověřenou identitu');
 ensure(validInt(elapsedMinutes,0,MAX_MINUTE)&&elapsedMinutes<=clock.minute+MAX_MINUTE/2,
  'Neplatná doložená doba od začátku');
 ensure(typeof eventId==='string'&&eventId.length>0&&!clock.events.some(e=>e.id===eventId),
  'Duplicitní časová událost');
 ensure(!isVerifiedHealthSource(source)||(typeof combatEventId==='string'&&combatEventId),
  'Automatická kotva vyžaduje ID potvrzené zdravotní nebo bojové události');
 const next=structuredClone(clock);
 next.anchors.push({kind,characterId,...(kind==='wound'?{woundId}:{}),minute:clock.minute-elapsedMinutes,source,eventId,...(episodeId?{episodeId}:{}),...(isVerifiedHealthSource(source)?{combatEventId}:{})});
 next.events.push({id:eventId,type:'anchor',minute:clock.minute,
  reason:`${source}: ${KEY(kind,characterId,woundId)}; doložený věk ${elapsedMinutes} minut`});
 validateCampaignCalendar(next);return next;
}
/** Skip exactly ONE due medical obligation as a visible GM exception.
 * It does NOT resolve the underlying rule/test, injury, poison or disease.
 * The GM must correct the state or perform the original roll separately. */
export function deferGMCalendarHealthObligation(clock,{obligation,characters=[],journal=[],inventory=[],eventId,reason,gmConfirmed}={}){
 validateCampaignCalendar(clock);
 ensure(gmConfirmed===true,'Přeskočení vyžaduje výslovné potvrzení GM');
 ensure(typeof reason==='string'&&reason.trim().length>=10&&reason.length<=400,
  'GM musí uvést konkrétní důvod výjimky (alespoň 10 znaků)');
 ensure(typeof eventId==='string'&&eventId.length>0&&!clock.events.some(e=>e.id===eventId),
  'Neplatné nebo duplicitní ID výjimky');
 ensure(obligation&&typeof obligation.id==='string'&&typeof obligation.characterId==='string'&&
  GM_DEFERABLE_HEALTH_KINDS.has(obligation.kind),'Pouze skutečně splatný zdravotní termín lze odložit');
 const agenda=campaignCalendarAgenda(clock,characters,journal,inventory);
 const source=agenda.due.find(e=>e.id===obligation.id&&e.characterId===obligation.characterId&&
  e.kind===obligation.kind&&e.minute===obligation.minute);
 ensure(!!source,'Zdravotní povinnost již není splatná nebo se její datum změnilo');
 ensure(!isGMDeferredCalendarEvent(clock,source),'Událost již má nouzovou výjimku');
 const next=structuredClone(clock);
 next.events.push({id:eventId,type:'gm-defer',minute:clock.minute,
  reason:'GM vědomě odložil povinný zdravotní hod: '+reason.trim(),
  obligationId:source.id,characterId:source.characterId,kind:source.kind,dueMinute:source.minute,
  gmNote:reason.trim(),gmConfirmed:true});
 validateCampaignCalendar(next);return next;
}
/** Add the verified Combat engine event to the SAME durable calendar log. */
export function recordCampaignResolution(clock,{eventId,sourceEventId,characterId,kind}={}){
 validateCampaignCalendar(clock);
 ensure(typeof eventId==='string'&&eventId&&!clock.events.some(e=>e.id===eventId),
  'Neplatná nebo duplicitní kalendářní událost');
 ensure(typeof sourceEventId==='string'&&sourceEventId&&
  typeof characterId==='string'&&characterId&&typeof kind==='string'&&kind&&
  !clock.events.some(e=>e.type==='resolution'&&e.sourceEventId===sourceEventId),
  'Chybí autoritativní událost, nebo je její čas už zapsán');
 const next=structuredClone(clock);
 next.events.push({id:eventId,type:'resolution',minute:clock.minute,sourceEventId,characterId,kind,
  reason:`Pravidlově potvrzené ${kind}; zdravotní událost ${sourceEventId}`});
 validateCampaignCalendar(next);return next;
}
/** Returns scheduled obligations only when their start times are attested.
 * Procedure validation/physical dice remain with their EXISTING engines.
 */
export function campaignCalendarAgenda(clock,characters=[],journal=[],inventory=[]){
 if(!clock)return {due:[],future:[],unknown:[],all:[],suspended:[]};
 validateCampaignCalendar(clock);
 characters=Array.isArray(clock.characterIds)?characters.filter(c=>clock.characterIds.includes(c.id)):characters;
 const herbalJournal=operationalProjectJournal(journal);
 journal=projectedCalendarJournal(clock,herbalJournal);
 characters=characters.map(c=>{
  const state=c.hmk?.healthState;
  const legacy=projectLegacyFireShock(projectLegacyAlchemyShock(projectLegacyGrimShock(state,clock,c.id),clock,c.id),clock,c.id);
  const projected=projectLegacyTravelTrauma(legacy,clock,c.id);
  return projected===state?c:{...c,hmk:{...c.hmk,healthState:projected}};
 });
 const deceased=deceasedCalendarActors(characters);
 const aliveOwner=x=>!deceased.has(x.characterId);
 const all=[],unknown=[],suspended=[];
 const add=(c,kind,description,daysOrHours,woundId=null,unit='days',extra={},minuteOffset=0)=>{
  const anchor=getCampaignAnchor(clock,kind==='healing'||kind==='infection'||kind==='grim'?'wound':kind,c.id,woundId);
  const route=noncombatHealthDestination({kind,woundId,...extra},c.hmk?.healthState)?{route:'hazards'}:{};
  if(!anchor){unknown.push({characterId:c.id,name:c.name,kind,woundId,description,reason:'Chybí potvrzený okamžik začátku',...extra,...route});return;}
  const minute=unit==='hours'?anchor.minute+daysOrHours*60:woundCourseMinute(anchor.minute,daysOrHours,minuteOffset);
  if(minute===null){unknown.push({characterId:c.id,name:c.name,kind,woundId,description,reason:'Neplatný termín',...extra,...route});return;}
  all.push({id:KEY(kind,c.id,woundId),characterId:c.id,name:c.name,kind,woundId,
   description,minute,anchorMinute:anchor.minute,status:minute<=clock.minute?'due':'future',...extra,...route});
 };
 for(const c of characters){
  const s=c?.hmk?.healthState;if(!s||s.shock==='KIA')continue;
  if(s.wounds?.some(w=>w.bleeding&&!isNoncombatMedicalOrigin(medicalOriginOfWound(w,s.events))))
   unknown.push({characterId:c.id,name:c.name,kind:'bleeding',
    description:'Bojový Bleeder – Blood Loss / Stoppage vyžaduje ověřenou bojovou osu',
    reason:'Zdraví & Expozice zachovává původní čas krvácení. Bez doložených údajů nelze odvodit uplynulá kola.'});
  // Coma Course owns recovery, including legacy saves with a stale reroll.
  const pendingReroll=s.coma?.active?null:s.shockFollowup;
  if(isNoncombatMedicalOrigin(pendingReroll?.domain)){
   const q=pendingReroll;
   // A GM may establish an unconscious NPC without an active campaign clock.
   // NEVER coerce the undetermined source minute (null) to minute 0/10.
   if(q.domain==='gm-health'&&!(Number.isSafeInteger(q.originMinute)&&q.originMinute>=0)){
    unknown.push({characterId:c.id,name:c.name,kind:'weather-shock',sourceId:q.sourceId,
     description:'GM Shock Reroll – nelze určit čas bez potvrzeného počátku',
     reason:'GM musí doložit počáteční minutu v Kalendáři; dosud neproběhlo žádných odhadovaných 10 minut'});
   }else{
    const dueMinute=q.phase==='after-all-bleeding-stopped'?q.originMinute:q.kind==='UNC'?q.originMinute+10:q.originMinute;
    // UNC: ten *actual* minutes from the original Shock; STN/INC: GM
    // certifies the next real action, never a synthetic Combat round.
    all.push({id:KEY('weather-shock',c.id,q.sourceId),characterId:c.id,name:c.name,
     kind:'weather-shock',sourceId:q.sourceId,
     description:q.phase==='after-all-bleeding-stopped'?'Blood Loss Shock Reroll – ihned po zastavení všech Bleederů':q.domain==='gm-health'?(q.kind==='UNC'?'GM Shock Reroll – po 10 skutečných minutách':'GM Shock Reroll – po následující skutečné akci'):
      (q.sourceId.startsWith('mundane-fire:')?'Shock Reroll po požáru':q.domain===MEDICAL_ORIGIN.ALCHEMY?'Alchemy · zotavení ze '+q.kind+' po Crucial Dissolution':
       q.domain===MEDICAL_ORIGIN.SHOUT?'Shock Reroll po Shout':q.domain===MEDICAL_ORIGIN.ASPHYXIA?'Shock Reroll po dušení':q.domain===MEDICAL_ORIGIN.FISHING?'Shock Reroll po zranění při rybolovu':q.domain==='skill-fall'?'Shock Reroll po pádu':'Cestovní Shock Reroll')+(q.kind==='UNC'?' – po 10 minutách':(q.domain===MEDICAL_ORIGIN.ALCHEMY&&q.kind==='INC'?' – GM potvrdí konec příštího tahu':' – GM potvrdí další skutečnou akci')),
     minute:dueMinute,anchorMinute:q.originMinute,status:dueMinute<=clock.minute?'due':'future'});
   }
  }else if(pendingReroll)unknown.push({characterId:c.id,name:c.name,kind:'shock-followup',
   description:'Povinný Shock Reroll v bojové časové ose',reason:'Otevřete Zdraví & Expozici a zkontrolujte původní čas a stav Shock'});
  if(s.extendedShock&&!s.asphyxiaComaPending){add(c,'extended-shock','Extended Shock Course (4 h)',s.extendedShock.elapsedHours+4,null,'hours',isNoncombatMedicalOrigin(s.extendedShock.domain)?{route:'hazards',originDomain:s.extendedShock.domain}:{});}
  if(s.coma?.active&&s.coma.nextCourseDays!=null){add(c,'coma','Coma Course (d10 dní)',s.coma.elapsedDays+s.coma.nextCourseDays,null,'days',isNoncombatMedicalOrigin(s.coma.domain)?{route:'hazards',originDomain:s.coma.domain}:{});}
  // Each independent immersion retains its own witnessed due time. Neither
  // the primary Extended Shock nor another patient's Calendar is replaced.
  for(const p of s.parallelColdShocks??[]){
   if(p.followup){const dueMinute=p.followup.dueMinute;
    all.push({id:KEY('weather-shock',c.id,p.sourceId),characterId:c.id,name:c.name,
     kind:'weather-shock',sourceId:p.sourceId,description:'Samostatný Cold Water Shock Reroll (HMK 169, 185)',
     minute:dueMinute,anchorMinute:p.originMinute,status:dueMinute<=clock.minute?'due':'future'});
   }
   if(p.extendedShock){const dueMinute=p.extendedShock.startMinute+(p.extendedShock.elapsedHours+4)*60;
    all.push({id:KEY('extended-shock',c.id,p.sourceId),characterId:c.id,name:c.name,
     kind:'extended-shock',sourceId:p.sourceId,description:'Cold Water Extended Shock · vlastní 4h Course',
     minute:dueMinute,anchorMinute:p.extendedShock.startMinute,status:dueMinute<=clock.minute?'due':'future'});
   }
   if(p.coma?.active){const dueMinute=p.coma.startMinute+(p.coma.elapsedDays+p.coma.nextCourseDays)*DAY_MINUTES;
    all.push({id:KEY('coma',c.id,p.sourceId),characterId:c.id,name:c.name,
     kind:'coma',sourceId:p.sourceId,description:'Cold Water Coma · vlastní d10 Course',
     minute:dueMinute,anchorMinute:p.coma.startMinute,status:dueMinute<=clock.minute?'due':'future'});
   }
  }
  if(s.bloodLoss?.bp>0){add(c,'blood-loss','Blood Loss Regeneration (10 dní)',s.bloodLoss.healingNextDay??10);}
  // HMK p.183–184,186: onsets and courses are timed by confirmed GM data.
  // Older imported episodes lacking a real campaign origin remain unresolved,
  // never assigned a guessed start from their combat round.
  for(const t of s.toxinCourses??[]){
   if(!['incubating','active'].includes(t.status))continue;
   if(t.alchemicalSource)continue; // Exact rounds are handled by the alchemy agenda.
   const anchor=getCampaignEpisodeAnchor(clock,'poison',c.id,t.id);
   if(!anchor){unknown.push({characterId:c.id,name:c.name,kind:'poison',description:'Poison '+t.sourceId+' · chybí potvrzená expozice v minutách',reason:'Ukotvěte historickou expozici v Kalendáři'});continue;}
   const minutes=t.status==='incubating'?t.onsetMinutes:t.elapsedMinutes+t.periodMinutes;
   if(!Number.isSafeInteger(minutes)||minutes<0){unknown.push({characterId:c.id,name:c.name,kind:'poison',description:'Poison Course čeká na přesný čas potvrzený GM',reason:'Chybí pravidlový interval'});continue;}
   const minute=anchor.minute+minutes;
   all.push({id:KEY('poison',c.id,t.id),characterId:c.id,name:c.name,kind:'poison',
    sourceId:t.sourceId,episodeId:t.id,elapsedMinutes:minutes,description:t.status==='incubating'?'Poison Onset (HMK 186)':'Poison Course d100 (HMK 184/186)',
    minute,anchorMinute:anchor.minute,status:minute<=clock.minute?'due':'future'});
  }
  for(const t of s.diseaseCourses??[]){
   if(!['pending-profile','incubating','active'].includes(t.status))continue;
   const anchor=getCampaignEpisodeAnchor(clock,'disease',c.id,t.id);
   if(!anchor){unknown.push({characterId:c.id,name:c.name,kind:'disease',description:'Disease '+t.diseaseKey+' · chybí potvrzená expozice v minutách',reason:'Ukotvěte historickou expozici v Kalendáři'});continue;}
   const minutes=t.status==='pending-profile'?0:t.status==='incubating'?t.onsetMinutes:t.elapsedMinutes+DAY_MINUTES;
   if(!Number.isSafeInteger(minutes)||minutes<0){unknown.push({characterId:c.id,name:c.name,kind:'disease',description:'Disease Course čeká na přesný čas potvrzený GM',reason:'Doplňte údaje o nástupu'});continue;}
   const minute=anchor.minute+minutes;
   all.push({id:KEY('disease',c.id,t.id),characterId:c.id,name:c.name,kind:'disease',
    sourceId:t.sourceId,episodeId:t.id,elapsedMinutes:minutes,description:t.status==='pending-profile'?'Disease Profile (GM/d6+d10; HMK 183)':t.status==='incubating'?'Disease Onset (HMK 183)':'Disease Course d100 (HMK 184)',
    minute,anchorMinute:anchor.minute,status:minute<=clock.minute?'due':'future'});
  }
  const blocked=s.wounds?.some(w=>w.healing?.infected);
  const validDueDay=(day)=>Number.isSafeInteger(day)&&day>=1&&day<=100000;
  const unresolved=(w,kind,description,reason)=>unknown.push({characterId:c.id,name:c.name,
   kind,woundId:w.id,description,reason});
  for(const w of s.wounds??[]){
   const h=w.healing;
   // Imported/partially migrated records must NEVER silently stop all
   // healing or make a mandatory daily infection roll disappear.
   if(w.healed){
    if(h?.infected)unresolved(w,'infection','Zhojená rána je stále označena jako infikovaná',
     'Nekonzistentní historický Combat State: GM musí doložit vyléčení infekce; neodhadovat d100 ani datum');
    continue;
   }
   const severeArea=isSevereThermalAreaWound(w);
   if((h?.grimWound||severeArea)&&w.severity==='G'){
    const dueDay=grimWoundDueDay(w);
    if(!validDueDay(dueDay))unresolved(w,'grim','Grim Wound bez platného denního Shock termínu',
     'Doložte poslední Grim Shock a jeho další pravidlový den; automatický d100 se nevytváří');
    else add(c,'grim','Grim Wound Shock (denně)',dueDay,w.id);
   }
   if(!h)continue;
   if(!h.treated&&!h.infected&&!severeArea){
    unresolved(w,'treatment','Rána má neúplný záznam Treatment / Untreated',
     'GM musí dokončit rozhodnutí o ošetření v původní zdravotní evidenci; záznam nesmí z kalendáře zmizet');
    continue;
   }
   if(h.infected){
    if(!validDueDay(h.nextInfectionDay)||!Number.isSafeInteger(h.infectionHR)||h.infectionHR<1||h.infectionHR>5){
     unresolved(w,'infection','Aktivní infekce bez platného dalšího Infection Course / HR',
      'Doložte aktuální Infection HR a termín denního Course v původní zdravotní evidenci; čas nelze bezpečně posunout');
    }else add(c,'infection','Infection Course (denně)',h.nextInfectionDay,w.id,'days',{},h.courseMinuteOffset);
   }
   if(severeArea||h.treated&&h.noMundaneHealing){
    // Horse fractures and other explicitly blocked mundane recovery are NOT
    // silently assigned healing rolls, nor do they permanently block the
    // unrelated campaign clock. Show a non-dice status for the GM.
    suspended.push({characterId:c.id,name:c.name,kind:'healing-blocked',woundId:w.id,
     description:'Běžné Healing Rolls nejsou pro tuto ránu dostupné',
     reason:severeArea?'Plošné G4/G5 poranění vyžaduje zvláštní způsob hojení (HMK str.179).':
      'Doložené omezení Healing Rate; rozhodnutí o zvláštním způsobu léčení vyžaduje GM.'});
   }
   if(h.treated&&!h.noMundaneHealing&&!severeArea){
    if(blocked){
     // Infection (HMK p.181) freezes every injury-healing schedule. The
     // stale pre-infection due day is NOT a new roll and must not block
     // calendar progress; after the LAST infection is defeated, the
     // original healing engine reschedules each wound from certified days.
     suspended.push({characterId:c.id,name:c.name,kind:'healing',woundId:w.id,
      description:'Healing Roll pozastaven – aktivní Infection Course',
      reason:'HMK str.181: žádný nový Healing d100 před vyléčením všech infekcí; termín se určí podle potvrzeného aktuálního dne rány.'});
    }else if(!validDueDay(h.nextHealingDay)||!Number.isSafeInteger(h.healingRate)||h.healingRate<1||h.healingRate>6){
     unresolved(w,'healing','Ošetřená rána bez doloženého termínu Healing Roll / HR',
      'Doložte Healing Rate a pětidení termín této rány; zmeškané hody nelze automaticky doplnit');
    }else add(c,'healing','Injury Healing Roll',h.nextHealingDay,w.id,'days',{},h.courseMinuteOffset);
   }
  }
 }
 const living=characters.filter(c=>!deceased.has(c.id));
 const morale=calendarMoraleProjection(clock,living,journal);
 all.push(...morale.all);
 unknown.push(...morale.unknown);
 const automatic=automaticHMKFollowups(clock,living,journal,getCampaignEpisodeAnchor,inventory);
 // A saved Trekking Routine is only a PREPARATION. It does not by itself
 // start a journey or expose the party to its possible hazards. Preserve its
 // skill/hazard navigation as nonblocking preparation until an authenticated
 // scheduled travel activity actually uses that source.
 // If an activity was cancelled at elapsed minute 0, it never started.
 // An interrupted activity with positive elapsed time remains a real event.
 const startedSources=new Set();
 const calendarId=clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`;
 const interrupts=new Map(journal.filter(j=>j.calendarActivityInterruptProof?.activityId)
  .map(j=>[j.calendarActivityInterruptProof.activityId,j.calendarActivityInterruptProof]));
 for(const row of journal){
  const a=row.calendarActivityProof;
  if(!a?.plan?.trekSourceId||row.calendarCampaignId!==calendarId)continue;
  const stopped=interrupts.get(row.id);
  if(!stopped||stopped.elapsedMinutes>0)startedSources.add(a.plan.trekSourceId);
 }
 for(const row of journal){
  if(row.calendarCampaignId!==calendarId)continue;
  if(row.calendarExpeditionProof?.trekSourceId&&
   (!row.calendarExpeditionProof.interrupted||row.calendarExpeditionProof.durationMinutes>0))
   startedSources.add(row.calendarExpeditionProof.trekSourceId);
  if(row.calendarTrekWildernessProof?.sourceId)startedSources.add(row.calendarTrekWildernessProof.sourceId);
 }
 const prepared=[];
 for(const item of automatic.all){
  if(item.kind.startsWith('trek-')&&!startedSources.has(item.sourceId))
   prepared.push({...item,status:'preparation'});
  else all.push(item);
 }
 unknown.push(...automatic.unknown);
 suspended.push(...(automatic.suspended??[]));
 // Some legacy Combat-time notices have the same canonical obligation as a
 // live automatic entry. Render only the actionable event, retaining the
 // same blocking rule: the original Combat proof must resolve it.
 for(let i=unknown.length-1;i>=0;i--){
  const x=unknown[i];
  if(['bleeding','shock-followup'].includes(x.kind)&&
   all.some(y=>y.kind===x.kind&&y.characterId===x.characterId))unknown.splice(i,1);
 }
 // A potion remains due at exactly its ten-minute preparation deadline.
 // The GM may arrive at the deadline but not skip it without the Herblore result.
 const herbMembers=new Map(living.map(c=>[c.id,c]));
 for(const j of journal){const h=j.calendarHerbPotionStart;
  if(!h||j.calendarCampaignId!==clock.campaignId||!herbMembers.has(j.characterId)||
   journal.some(x=>x.calendarHerbPotionComplete?.startId===j.id&&x.calendarCampaignId===clock.campaignId))continue;
  const actor=herbMembers.get(j.characterId);
  all.push({id:'herbal-potion:'+j.id,characterId:actor.id,name:actor.name,kind:'herbal-potion',
   sourceId:j.id,description:'Herblore SV – dokončení '+h.herbType+' (HMK 74)',
   minute:h.dueMinute,anchorMinute:h.minute,status:h.dueMinute<=clock.minute?'due':'future'});
 }
 // The same pending records drive the Herblore forms and the calendar.
 // Round-based Great checks stay on their original initiative timeline.
 const addHerbalCheck=(check,kind,sourceId,minute,description)=>{
  const patient=herbMembers.get(check.targetId);
  if(!patient)return;
  all.push({id:kind+':'+sourceId,characterId:patient.id,name:patient.name,kind,sourceId,
   description,minute,anchorMinute:check.source.campaignMinute,status:minute<=clock.minute?'due':'future',cancellable:false});
 };
 for(const check of pendingParalyticChecks(herbalJournal,clock.campaignId)){
  if(check.potency===3)continue;
  const potency=check.potency===2?'Strong':'Mild';
  addHerbalCheck(check,'herbal-paralytic',check.applicationId,check.dueMinute,'Paralytic '+potency+' · Endurance d100');
 }
 for(const check of pendingSoporificTests(herbalJournal,clock.campaignId)){
  if(check.potency<3)addHerbalCheck(check,'herbal-soporific-end',check.applicationId,check.minute,'Soporific · Endurance Success Value');
 }
 for(const check of pendingSoporificEffects(herbalJournal,clock.campaignId)){
  if(check.potency<3&&check.phase==='weariness')
   addHerbalCheck(check,'herbal-soporific-onset',check.testId,check.dueMinute,check.addIncapacitation?'Soporific · nástup únavy a INC':'Soporific · nástup únavy');
 }
 // Independently begun procedures are scheduled, not already treated.
 // The original Treatment obligation is represented by the authenticated
 // in-progress operation, never emitted a second time at its onset.
 const running=openConcurrentProcedures(clock).filter(op=>aliveOwner(op)&&!deceased.has(op.healerId));
 const busy=new Set(running.map(p=>p.characterId+'::'+p.woundId));
 const occupiedPatient=new Map(running.map(op=>[op.characterId,op]));
 for(let i=all.length-1;i>=0;i--){
  const event=all[i];
  if(event.kind!=='treatment')continue;
  if(busy.has(event.characterId+'::'+event.woundId)){all.splice(i,1);continue;}
  const active=occupiedPatient.get(event.characterId);
  if(!active||active.startMinute>clock.minute||active.endMinute<clock.minute)continue;
  const woundOrigin=getCampaignAnchor(clock,'wound',event.characterId,event.woundId)?.minute;
  if(woundOrigin===undefined||woundOrigin>active.startMinute)continue;
  all.splice(i,1);
  suspended.push({...event,description:'Treatment čeká na dokončení současného zákroku u téhož pacienta.',
   reason:'Další již doložená rána pacienta se vrátí k vyřízení po dokončení nebo přerušení zákroku.'});
 }
 for(let i=unknown.length-1;i>=0;i--)if(unknown[i].kind==='treatment'&&busy.has(unknown[i].characterId+'::'+unknown[i].woundId))unknown.splice(i,1);
 for(const op of running){
  const patient=characters.find(c=>c.id===op.characterId);
  const blocker=concurrentTreatmentBlockerText(concurrentTreatmentBlockers(patient?.hmk?.healthState));
  all.push({id:'concurrent-treatment:'+op.startId,characterId:op.characterId,
   name:patient?.name??op.characterId,kind:'concurrent-treatment',woundId:op.woundId,
   startId:op.startId,description:blocker?'Přerušit ošetření a řešit '+blocker:'Dokončení časovaného Treatment (bez nového hodu)',
   minute:op.endMinute,anchorMinute:op.startMinute,
   status:op.endMinute<=clock.minute?'due':'future'});
 }
 all.sort((a,b)=>a.minute-b.minute||a.id.localeCompare(b.id));
 const isVisible=x=>aliveOwner(x)&&!gmCalendarCancellationMatches(clock,x,journal);
 const eligible=all.filter(isVisible);
 const deferred=eligible.filter(x=>isGMDeferredCalendarEvent(clock,x));
 const actionable=eligible.filter(x=>!isGMDeferredCalendarEvent(clock,x));
 const liveUnknown=unknown.filter(isVisible);
 const liveSuspended=suspended.filter(isVisible);
 return {due:actionable.filter(x=>x.status==='due'),future:actionable.filter(x=>x.status==='future'),
  unknown:liveUnknown,moraleWarnings:morale.warnings.filter(aliveOwner),all:actionable,deferred,suspended:liveSuspended,prepared:prepared.filter(isVisible)};
}
export function advanceCampaignCalendar(clock,{deltaMinutes,eventId,reason,gmConfirmed,characters=[],journal=[],inventory=[],deferConcurrentTreatmentAtStart=false}={}){
 validateCampaignCalendar(clock);
 ensure(gmConfirmed===true,'GM musí potvrdit skutečně uplynulý čas');
 ensure(validInt(deltaMinutes,1,MAX_MINUTE)&&clock.minute+deltaMinutes<=MAX_MINUTE,
  'Čas kampaně nelze vrátit nebo překročit bezpečný limit');
 ensure(typeof reason==='string'&&reason.trim().length>=3&&reason.trim().length<=400,
  'Uveďte doložený důvod posunu času (alespoň 3 znaky)');
 ensure(typeof eventId==='string'&&eventId.length>0&&!clock.events.some(e=>e.id===eventId),'Duplicitní ID');
 ensure(typeof deferConcurrentTreatmentAtStart==='boolean','Neplatný režim časovaného Treatment');
 const agenda=campaignCalendarAgenda(clock,characters,journal,inventory);
 if(agenda.unknown.length)throw Error('Nelze posunout čas: neověřený nebo neuzavřený časový závazek – '+
  agenda.unknown[0].name+' / '+agenda.unknown[0].description+'. '+agenda.unknown[0].reason);
 const nextMinute=clock.minute+deltaMinutes;
 const gmBlocking=nextGMBlockingEvent(clock,nextMinute,characters);
 if(gmBlocking)throw Error(`Nelze přeskočit nevyřízenou GM událost „${gmBlocking.title}“: ${displayCampaignMinute(gmBlocking.dueMinute)}.`);
 // New Treatment is attested by the ONE wound being completed in this
 // transaction. Do not turn the concurrent-Treatment exception into a generic
 // way to skip old wounds or an arbitrary time interval.
 const completedInThisAdvance=[];
 if(deferConcurrentTreatmentAtStart){
  for(const c of characters)for(const w of c?.hmk?.healthState?.wounds??[]){
   const isOrdinary=w.healing?.treatments?.length===1;
   const isAmputation=w.healed===true&&w.healing?.frostAmputated===true&&
      !!w.healing.amputationResult&&!w.healing?.treatments?.length;
   const a=isAmputation?w.healing.amputationProcedureTime:
    w.healing?.treatments?.at(-1)?.procedureTime;
   if((isOrdinary||isAmputation)&&a?.gmConfirmed===true&&
      a.startMinute===clock.minute&&a.endMinute===nextMinute){
    const anchor=getCampaignAnchor(clock,'wound',c.id,w.id);
    if(anchor&&anchor.minute<=clock.minute)completedInThisAdvance.push({actorId:c.id,woundId:w.id,originMinute:anchor.minute});
   }
  }
  ensure(completedInThisAdvance.length===1,
   'Časovaná výjimka vyžaduje jediný nový, GM potvrzený Treatment se správným začátkem a koncem.');
 }
 const continuousTreatmentCohort=(originMinute)=>{
  if(originMinute===clock.minute)return true;
  if(originMinute>clock.minute)return false;
  const periods=[];
  for(const c of characters)for(const w of c?.hmk?.healthState?.wounds??[]){
   if(getCampaignAnchor(clock,'wound',c.id,w.id)?.minute!==originMinute)continue;
   const verifiedPeriods=[...(w.healing?.treatments??[]).map(t=>t.procedureTime)];
   if(w.healed===true&&w.healing?.frostAmputated===true&&w.healing.amputationResult)
    verifiedPeriods.push(w.healing.amputationProcedureTime);
   for(const t of verifiedPeriods){
    if(t?.gmConfirmed===true&&Number.isSafeInteger(t.startMinute)&&Number.isSafeInteger(t.endMinute)&&
       t.startMinute>=originMinute&&t.endMinute<=clock.minute&&t.startMinute<t.endMinute)
     periods.push({start:t.startMinute,end:t.endMinute});
   }
  }
  periods.sort((a,b)=>a.start-b.start||a.end-b.end);
  let coveredTo=originMinute;
  for(const t of periods){if(t.start!==coveredTo)return false;coveredTo=t.end;}
  return periods.length>0&&coveredTo===clock.minute;
 };
 // A verified incubating Poison/Disease onset is deterministic: its initial
 // HR and symptoms were committed at exposure/profile.  The executor applies
 // its effects atomically during THIS clock change, at the actual onset minute.
 // A subsequent d100 Course is mandatory; never jump past that deadline.
 const blockers=[];
 for(const event of agenda.all){
  if(event.requiresAction===false||event.minute>=nextMinute)continue;
  // The item remains out of the recipient's possession during this advance.
  // Once that absence reaches a full day, there is no extension roll to make.
  if(event.kind==='talisman-period'&&Number.isSafeInteger(event.possessionLossMinute)&&
    event.possessionLossMinute<=nextMinute)continue;
  const automatic=automaticAilmentOnset(event,characters);
  if(automatic){
   if(automatic.nextCourseMinute<nextMinute){
    blockers.push({minute:automatic.nextCourseMinute,name:event.name,
     description:(event.kind==='poison'?'Poison':'Disease')+' Course d100 po automatickém nástupu'});
   }
   continue;
  }
  // When two fresh wounds arise at the same minute, a GM-confirmed real
  // Treatment may occupy time while another wound waits untreated. That second
  // Treatment obligation must remain overdue and block the NEXT time advance;
  // it must not make the first legitimate Treatment impossible.
  // This exception is available ONLY to the atomic Treatment executor, never
  // as a generic way to skip healing, infection, shock, or future obligations.
  if(deferConcurrentTreatmentAtStart===true&&event.kind==='treatment'&&event.status==='due'){
   const originMinute=getCampaignAnchor(clock,'wound',event.characterId,event.woundId??event.sourceId)?.minute;
   // A later wound from another onset, a gap between procedures or a second
   // pending health obligation is NOT eligible for this narrow exception.
   if(originMinute===completedInThisAdvance[0].originMinute&&
      continuousTreatmentCohort(originMinute))continue;
  }
  blockers.push(event);
 }
 blockers.sort((a,b)=>a.minute-b.minute);
 const blocked=blockers[0];
 if(blocked)throw Error(`Nelze přeskočit povinný termín ${blocked.description} u ${blocked.name}: ${displayCampaignMinute(blocked.minute)}. Nejprve vyřešte událost.`);
 const next=structuredClone(clock);next.minute=nextMinute;
 next.events.push({id:eventId,type:'advance',minute:nextMinute,reason:reason.trim()});
 validateCampaignCalendar(next);return next;
}
export function assertCampaignCalendarAppendOnly(before,after){
 if(!before?.campaignClock)return true;
 validateCampaignCalendar(before.campaignClock);
 if(!after?.campaignClock){
  const archives=after?.calendarEvidenceArchives??[],prior=before?.calendarEvidenceArchives??[];
  ensure(archives.length===prior.length+1&&archives.at(-1)?.format==='hmk-calendar-character-time-evidence-v1'&&
   before.campaignClock.anchors.length===archives.at(-1).anchors.length&&
   before.campaignClock.anchors.every((a,i)=>JSON.stringify(a)===JSON.stringify(archives.at(-1).anchors[i]))&&
   JSON.stringify(before.campaignClock.concurrentProcedures??[])===JSON.stringify(archives.at(-1).concurrentProcedures??[]),
   'Kalendář lze odstranit jen se zachováním všech časových důkazů a souběžných výkonů');
  return true;
 }
 validateCampaignCalendar(after.campaignClock);
 const old=before.campaignClock,now=after.campaignClock;
 ensure(now.minute>=old.minute&&now.label===old.label,'Kalendář se nesmí vracet ani přejmenovat bez migrace');
 ensure(now.events.length>=old.events.length&&now.anchors.length>=old.anchors.length&&
  old.events.every((x,i)=>JSON.stringify(x)===JSON.stringify(now.events[i]))&&
  old.anchors.every((x,i)=>JSON.stringify(x)===JSON.stringify(now.anchors[i])),
  'Dřívější potvrzené důkazy času nelze přepisovat');
 assertCalendarPlansAppendOnly(old,now);
 assertConcurrentProceduresAppendOnly(old,now);
 if(JSON.stringify(old.characterIds??null)!==JSON.stringify(now.characterIds??null))
  ensure(now.events.slice(old.events.length).some(e=>e.type==='membership'),'Změna členství vyžaduje auditní zápis');
 return true;
}

/** HMK v1.2 pp.176,300,316–317: an SR is evidence, NOT a character-state
 * mutation. This module is the sole GM-confirmed one-shot bridge from an
 * immutable journal proof to persistent Fatigue / time-bound live effects.
 * Creation-derived hmk.religiousStatus and hmk.mysteries are never modified.
 */
import {initialCombatState,applyConfirmedFatigue,validateCombatState} from './persistent-combat-state.js';
import {campaignKey} from './hmk-calendar-multi-campaign.js';
import {DAY_MINUTES,anchorCampaignOrigin} from './hmk-campaign-calendar.js';
import {airtapPeriodFatigue} from './hmk-alchemy-airtap.js?v=94.179';
import {resolveSpecialSR,specialSecondaryById} from './hmk-special-secondary-routines.js?v=94.200';
import {dueTalismanExtensions} from './hmk-shaman-talisman-state.js?v=94.182';
import {ROUNDS_PER_MINUTE} from '../state/scheduler.js';
import {successLevel} from '../rules/tests.js';
import {doctrineChoices} from './hmk-creation-doctrine.js';

const ensure=(ok,msg)=>{if(!ok)throw Error(msg);};
const W=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const astralName=(power)=>[power?.family,power?.subject].filter(Boolean).join(' · ');
export const YEAR=360*DAY_MINUTES;
export const MONTH=30*DAY_MINUTES;
const auralEvents=c=>(c?.hmk?.healthState?.events||[]).filter(e=>['hmk-spell-misfire','hmk-spell-total-release','hmk-shaman-talisman-aural','hmk-shaman-rite-aural'].includes(e.type)&&Number(e.details?.auralShock)>0).length;

const trekRoutines=new Set(['fatigue-walk','fatigue-riding','fatigue-double-walk','fatigue-double-drover']);
const overlapping=(a,b)=>a.start<a.end&&b.start<b.end&&a.start<b.end&&b.start<a.end;
function trekkingSRWindow(routineId,minute){
 if(!trekRoutines.has(routineId)||!Number.isSafeInteger(minute))return null;
 return {start:Math.max(0,minute-specialSecondaryById(routineId).movementMinutes),end:minute};
}
export function trekkingMovementWindow(episode,actor){
 const start=episode.startMinute+(episode.travelDelay?.applied??0);
 const minutes=actor.endNotRequired?0:actor.earlyIncapacity?.activeMovementMinutes??
  episode.movementMinutes??episode.minutes;
 return {start,end:Math.min(episode.endMinute,actor.earlyIncapacity?.minute??Infinity,start+minutes)};
}
export function assertNoSpecialTrekkingOverlap(journal,campaignId,episode){
 const sources=new Map(journal.map(row=>[row.id,row]));
 for(const row of journal){
  const receipt=row.specialOutcomeProof;
  const source=receipt&&sources.get(receipt.sourceId);
  if((row.calendarCampaignId??source?.calendarCampaignId)!==campaignId)continue;
  const window=trekkingSRWindow(receipt?.routineId,receipt?.minute);
  if(!window)continue;
  const actor=episode.actors.find(a=>a.id===receipt.actorId);
  ensure(!actor||!overlapping(window,trekkingMovementWindow(episode,actor)),
   'Cestovní úsek se překrývá s již zapsanou únavou ze situačního Trekking SR.');
 }
}
function religionOf(c){
 const h=c?.hmk||{};
 const from=h.startingDoctrine?.religion;
 const skill=h.religiousStatus?.ritualSkill||'';
 return from||(skill.startsWith('Ritual (')?skill.slice(8,-1):'');
}
export function sharedDivineBenedictions(journal,{actor,minute,campaignId}){
 const faith=religionOf(actor);
 if(!faith||!campaignId||!Number.isSafeInteger(minute))return [];
 const inService=row=>row.calendarCampaignId===campaignId&&row.campaignMinute===minute;
 const sources=new Map(journal.filter(inService).map(row=>[row.id,row]));
 return journal.flatMap(row=>{
  const receipt=row.specialOutcomeProof;
  if(!receipt?.gmConfirmed||receipt.minute!==minute||receipt.details?.faith!==faith||!inService(row))return [];
  const source=sources.get(receipt.sourceId),proof=source?.skillTestProof;
  if(proof?.type!=='special-secondary-roll'||proof.sharedBenedictionId||proof.solitaryPrayer||proof.campaignMinute!==minute||
   proof.actorId!==source.characterId||proof.actorId!==receipt.actorId||proof.actorId===actor.id||
   proof.routineId!==receipt.routineId||!proof.priestId||!proof.primaryResult||
   proof.outcome?.kind!=='divine'||!['ceremony-style','festival-style'].includes(proof.routineId))return [];
  const details=receipt.details;
  if(proof.routineId==='ceremony-style'&&(!details.ceremonyName||!['Low','Mid','High'].includes(details.ceremonyLevel)))return [];
  return [{id:source.id,proof,details}];
 });
}
export function activeSpecialEffects(actor,minute){
 const h=actor?.hmk?.liveEffects||{}, t=W(minute,0,1e9)?minute:null;
 const max0=actor?.hmk?.religiousStatus?.maxPiety;
 const maxPiety=W(max0,0,100)?max0+(t!==null&&h.festival?.until>t?1:0):null;
 return {
  festival:t===null?null:(h.festival?.until>t?h.festival:null),
  blessing:t===null?null:(h.blessing?.until>t?h.blessing:null),
  rites:(h.rites||[]).filter(r=>t!==null&&r.until>t&&r.active!==false&&auralEvents(actor)<=r.auralEventCount),
  talismans:(h.talismans||[]).filter(r=>t!==null&&r.until>t&&r.active!==false),
  lostSpiritPowers:h.lostSpiritPowers||[],
  maxPiety,
  currentPiety:h.currentPiety==null?null:(maxPiety===null?h.currentPiety:Math.min(maxPiety,h.currentPiety))
 };
}
/** Blessing applies ONLY to attested subjects, while the 30-day effect lasts. */
export function activeDoctrineModifier(actor,skill,minute){
 const b=activeSpecialEffects(actor,minute).blessing;
 return b&&b.subjects.includes(skill)?b.bonus:0;
}
export function spiritRecoveryOrigin(actor){
 const hmk=actor?.hmk;
 if(hmk?.arcane?.auralShockLevels!==0)return null;
 return hmk.healthState?.events?.findLast(event=>event.type==='hmk-aural-shock-recovery'&&
  event.details?.before>0&&event.details.after===0)?.id??null;
}
export function validatePhysicalFatiguePeriod({document,actor,minute,routineId}){
 const periods={'fatigue-climbing':5,'fatigue-digging':5,'fatigue-melee':5,
  'fatigue-full-run':5,'fatigue-swimming':1,'fatigue-slow-swim':60};
 const duration=periods[routineId];
 if(duration===undefined)return;
 const campaignId=campaignKey(document.campaignClock);
 ensure(!document.journal.some(row=>row.calendarCampaignId===campaignId&&row.characterId===actor.id&&
  row.specialOutcomeProof?.routineId===routineId&&row.campaignMinute>minute-duration&&row.campaignMinute<=minute),
  'Pro tuto činnost už je v překrývajícím se období zapsaná únava.');
 if(['fatigue-swimming','fatigue-slow-swim'].includes(routineId))ensure(!document.journal.some(row=>
  row.characterId===actor.id&&row.calendarCampaignId===campaignId&&
  row.skillTestProof?.type==='skill-swimming-aftermath'&&
  row.skillTestProof.report?.swimmingFatigue&&
  row.campaignMinute>minute-duration&&row.campaignMinute<=minute),
  'Za toto období už je plavání zaúčtováno z hlavního Swimming testu.');
 if(routineId==='fatigue-climbing')ensure(!document.journal.some(row=>
  row.characterId===actor.id&&row.calendarCampaignId===campaignId&&row.skillTestProof?.climbingFatigue&&
  row.campaignMinute>minute-duration&&row.campaignMinute<=minute),
  'Za toto období už náročné lezení zapsalo Windedness po jednotlivých minutách.');
}

export function validateUnbeddedSleepPeriod({document,actor,minute}){
 const start=Math.max(0,minute-480);
 const expedition=actor.hmk?.expedition;
 const lastClaim=expedition?.claims?.lastEightHour;
 const minuteRecovery=expedition?.minuteRecovery?.sleep;
 const campaignId=campaignKey(document.campaignClock);
 const lastSpecial=document.journal.findLast(row=>row.calendarCampaignId===campaignId&&
  row.specialOutcomeProof?.actorId===actor.id&&row.specialOutcomeProof.routineId==='recovery-no-bedroll');
 const lastSpecialStart=lastSpecial?Math.max(0,lastSpecial.specialOutcomeProof.minute-480):null;
 for(const previous of [lastClaim,minuteRecovery?.windowStart,lastSpecialStart]){
  ensure(!W(previous,0,1e9)||start-previous>=DAY_MINUTES,
   'Obnova za osmihodinový spánek už byla využita v tomto 24hodinovém období.');
 }
 // A completed sleep-deprivation episode may already have removed weariness
 // without recording an expedition claim.
 ensure(!document.journal.some(row=>row.calendarCampaignId===campaignId&&row.characterId===actor.id&&
  row.combatProof?.actionKind==='hmk-sleep-deprivation-sleep'&&row.campaignMinute>minute-DAY_MINUTES&&
  row.campaignMinute<=minute),'Obnova Weariness za osmihodinový spánek už byla zaznamenána u nedostatku spánku.');
 return start;
}

/** A one-time proof receipt prevents reroll re-application and supports replay audit. */
export function applyRecordedSpecialOutcome({document,sourceId,commitId,gmConfirmed=false,
  ceremonyName='',ceremonyLevel='',subjects=[],spiritPowerIndex=null,talismanItemId='',
  basePeriodDays=null,recipientId='',powerIndex=null,attestedPeriod=false}={}){
 ensure(gmConfirmed===true&&attestedPeriod===true,'GM musí potvrdit odehrání celého období / obřadu / příslušného následku.');
 ensure(document?.campaignClock&&W(document.campaignClock.minute,0,1e9),'Pro časované následky je nutný potvrzený kalendář kampaně.');
 ensure(typeof sourceId==='string'&&sourceId&&typeof commitId==='string'&&commitId&&sourceId!==commitId,'Chybí ID zdrojového SR či zápisu následku');
 const source=document.journal.find(j=>j.id===sourceId);
 const proof=source?.skillTestProof;
 ensure(proof?.type==='special-secondary-roll'&&proof.outcome&&source.characterId===proof.actorId,'Zdroj musí být uložený původní zvláštní Secondary Roll');
 ensure(!document.journal.some(j=>j.id===commitId||j.specialOutcomeProof?.sourceId===sourceId),'Následek tohoto Secondary Roll už byl zapsán');
 ensure(proof.campaignMinute==null||proof.campaignMinute===document.campaignClock.minute,
  'Od původního hodu se změnil čas kampaně. Starý SR nelze použít na nové období.');
 const campaignId=campaignKey(document.campaignClock);
 ensure(!source.calendarCampaignId||source.calendarCampaignId===campaignId,'Původní hod patří do jiné kampaně.');
 const next=structuredClone(document),actor=next.characters.find(c=>c.id===proof.actorId);
 ensure(actor,'Postava původního SR už není aktivní');
 actor.hmk??={};const h=actor.hmk;
 h.liveEffects??={};const active=h.liveEffects, minute=next.campaignClock.minute;
 const outcome=proof.outcome,id=proof.routineId;let detail='',effect={};
 if(proof.sharedBenedictionId){
  const shared=sharedDivineBenedictions(document.journal,{actor,minute,campaignId}).find(x=>x.id===proof.sharedBenedictionId);
  ensure(shared&&shared.proof.routineId===id,'Původní potvrzená Benediction pro tento obřad už není dostupná.');
  ensure(!document.journal.some(row=>row.specialOutcomeProof?.actorId===actor.id&&
   row.specialOutcomeProof?.sharedBenedictionId===shared.id),'Tento účastník už má následek tohoto obřadu zapsaný.');
  const leader=shared.proof;
  ensure(proof.priestId===leader.priestId&&proof.stars===leader.stars&&proof.secondaryML===leader.secondaryML&&
   proof.style===leader.style&&proof.primaryResult?.ml===leader.primaryResult.ml&&proof.primaryResult?.roll===leader.primaryResult.roll&&
   proof.primaryResult?.level===leader.primaryResult.level,'Změnil se původní hod vedoucího obřadu.');
  if(id==='ceremony-style'){
   ceremonyName=shared.details.ceremonyName;ceremonyLevel=shared.details.ceremonyLevel;
   ensure(outcome.benedictionModifier===leader.outcome.benedictionModifier&&proof.physicalDice?.length===0,
    'Ceremony musí převzít původní Benediction Modifier kněze.');
  }else{
   ensure(W(proof.moralityDifference,0,20),'Chybí odchylka MOR účastníka Festivalu.');
   const checked=resolveSpecialSR({routine:specialSecondaryById(id),secondaryML:leader.secondaryML,stars:leader.stars,
    rolls:outcome.rolls,moralityDifference:proof.moralityDifference});
   ensure(checked.renewedFaith===outcome.renewedFaith,'Renewed Faith musí odpovídat hodům tohoto účastníka.');
  }
 }
 ensure(id!=='fatigue-sleep','Zapište celé období v Nebezpečí → Nedostatek spánku, kde se současně vyhodnotí Psyche Stress.');
 if(outcome.kind==='fatigue'||outcome.kind==='recovery'){
  ensure(!actor.hmk.injuries?.length||actor.hmk.healthState,'Starší rány nejsou převedeny do Combat State');
  const state=h.healthState??initialCombatState();
  const winded=['fatigue-climbing','fatigue-digging','fatigue-melee','fatigue-full-run','fatigue-sprint','fatigue-swimming'].includes(id);
  const kind=winded?'windedness':'weariness';
  const window=trekkingSRWindow(id,minute);
  if(window)ensure(!next.journal.some(row=>{
   const episode=row.calendarTimeEpisode;
   if(row.calendarCampaignId!==campaignId||episode?.kind!=='travel')return false;
   const traveler=episode.actors?.find(a=>a.id===actor.id);
   return traveler&&overlapping(window,trekkingMovementWindow(episode,traveler));
  }),'Za tento úsek už Cestování vyhodnotilo Endurance. Únavu nelze zapsat podruhé.');
  validatePhysicalFatiguePeriod({document:next,actor,minute,routineId:id});
  const recovery=outcome.kind==='recovery';
  const sleepStart=id==='recovery-no-bedroll'?validateUnbeddedSleepPeriod({document:next,actor,minute}):null;
  const sprintRound=id==='fatigue-sprint'?(proof.physicalFatigueRound??null):null;
  ensure(sprintRound===null||W(sprintRound,1,ROUNDS_PER_MINUTE),'Sprint vyžaduje platné pětisekundové kolo.');
  const amount=recovery?outcome.wearinessRecovered:outcome.accrual;
  ensure(recovery?[5,10].includes(amount):W(amount,0,500)&&amount%5===0,
   'Neověřený přírůstek/obnova Fatigue');
  const max=recovery?Math.min(state.fatigue.weariness,amount):amount;
  const movementMinutes=specialSecondaryById(id)?.movementMinutes;
  const airtapFatigue=outcome.kind==='fatigue'&&movementMinutes!==undefined?
   airtapPeriodFatigue(next.journal,next.campaignClock,actor,max,movementMinutes):null;
  const delta=recovery?-max:(airtapFatigue?.added??max);
  // A minute may hold multiple independent sprint rounds. Historical sprint
  // receipts have no round evidence and still occupy their entire minute.
  ensure(!next.journal.some(row=>{
   const claim=row.specialOutcomeProof;
   if(row.calendarCampaignId&&row.calendarCampaignId!==campaignId||claim?.actorId!==actor.id||
    claim.minute!==minute||!['fatigue','recovery'].includes(claim.family))return false;
   return !(sprintRound!==null&&claim.routineId==='fatigue-sprint'&&
    W(claim.details?.roundInMinute,1,ROUNDS_PER_MINUTE)&&claim.details.roundInMinute!==sprintRound);
  }), 'V tomto čase už je zapsaná Fatigue nebo Recovery. U sprintu lze zapsat jen jeden následek v témže kole.');
  const updated=applyConfirmedFatigue({state,round:Math.max(1,state.lastRound||1),eventId:'special:'+sourceId,kind,delta});
  h.healthState=updated.state;
  detail=`${kind} ${delta>=0?'+':''}${delta}; celkem ${Object.values(updated.state.fatigue).reduce((a,b)=>a+b,0)+updated.state.bloodLoss.weaknessFatigue}`;
  effect={family:outcome.kind,kind,delta};
  if(sprintRound!==null)effect.roundInMinute=sprintRound;
  if(sleepStart!==null){
   const expedition=h.expedition??={};
   (expedition.claims??={}).lastEightHour=sleepStart;
   (expedition.minuteRecovery??={}).sleep={windowStart:sleepStart,credited:15,carry:0};
   effect.sleepStartMinute=sleepStart;
  }
  if(airtapFatigue){
   effect.airtapFatigue=airtapFatigue;
   detail+=`. Airtap: +${delta} místo +${max}`;
  }
 }else if(id==='festival-style'){
  const faith=religionOf(actor),priest=next.characters.find(c=>c.id===proof.priestId);
  ensure(faith&&faith===religionOf(priest),'Festival vyžaduje doložené shodné náboženství účastníka i vedoucího.');
  if(proof.solitaryPrayer){
   ensure(proof.priestId===actor.id&&!proof.sharedBenedictionId&&proof.style==='Will'&&
    proof.stars===proof.primaryResult?.svTier?.stars,'Solitary Prayer vyžaduje vlastní Ritual a vlastní Will.');
   const checked=resolveSpecialSR({routine:specialSecondaryById(id),secondaryML:proof.secondaryML,stars:proof.stars,
    rolls:outcome.rolls,moralityDifference:proof.moralityDifference});
   ensure(checked.tn===outcome.tn&&checked.renewedFaith===outcome.renewedFaith,
    'Renewed Faith musí odpovídat doloženým Will d10.');
   ensure(!document.journal.some(row=>row.calendarCampaignId===campaignId&&row.specialOutcomeProof?.routineId===id&&
    row.specialOutcomeProof?.actorId===actor.id&&row.specialOutcomeProof?.minute===minute),
    'Výsledek Festivalu pro tuto postavu již byl v této minutě potvrzen.');
  }else ensure(!document.journal.some(row=>row.calendarCampaignId===campaignId&&row.specialOutcomeProof?.routineId===id&&
   row.specialOutcomeProof?.details?.solitaryPrayer&&row.specialOutcomeProof.actorId===actor.id&&row.specialOutcomeProof.minute===minute),
   'Samostatný Festival pro tuto postavu již byl v této minutě potvrzen.');
  if(outcome.renewedFaith){
   active.festival={sourceId,faith,from:minute,until:minute+YEAR};
   detail=`Renewed Faith: +1 maximální Piety do ${active.festival.until} (360 dní); bonus se nikdy nesčítá.`;
  }else detail='Festival neudělil Renewed Faith; trvalé hodnoty zůstávají beze změny.';
  effect={family:'divine',kind:'festival',faith,renewedFaith:!!outcome.renewedFaith,until:active.festival?.until??null,...(proof.solitaryPrayer?{solitaryPrayer:true}:{})};
 }else if(id==='ceremony-style'){
  const faith=religionOf(actor),priest=next.characters.find(c=>c.id===proof.priestId);
  ensure(faith&&faith===religionOf(priest),'Ceremony: kněz i účastník musí mít doložené shodné náboženství.');
  ensure(typeof ceremonyName==='string'&&ceremonyName.trim().length>=3&&ceremonyName.length<=100,'Uveďte konkrétní název uskutečněné Ceremony.');
  ensure(['Low','Mid','High'].includes(ceremonyLevel),'Potvrďte skutečnou úroveň obřadu Low/Mid/High.');
  ensure(Array.isArray(subjects)&&new Set(subjects).size===subjects.length,'Duplicitní Doctrine Subjects');
  const permitted=doctrineChoices(faith,ceremonyLevel),status=h.religiousStatus||{},rml=status.ritualML;
  ensure(permitted.length&&W(rml,1,1000),'Chybí ověřený Ritual ML nebo Doctrine náboženství.');
  const priestML=proof.primaryResult?.ml;
  ensure(W(priestML,1,1000),'V původním důkazu chybí Ritual ML kněze.');
  const rIndex=Math.floor(rml/10),pIndex=Math.floor(priestML/10);
  const maxPiety=Math.max(0,Number.isInteger(status.maxPiety)?status.maxPiety:Math.max(1,status.circle||0)-(status.orthodoxyPenalty||0))+
   (active.festival?.until>minute?1:0);
  ensure(subjects.length===Math.min(maxPiety,permitted.length)&&subjects.every(x=>permitted.includes(x)),'Vybrané Doctrine Subjects neodpovídají úrovni obřadu a maximum Piety.');
  const key=faith+'|'+ceremonyName.trim().toLowerCase();
  ensure(!(active.blessing?.key===key&&active.blessing.until>minute),'Tentýž obřad nelze během 30 dní opakovaně využít.');
  const bonus=Math.max(0,Math.min(pIndex+1,rIndex+outcome.benedictionModifier));
  active.blessing={sourceId,key,faith,from:minute,until:minute+MONTH,bonus,subjects:[...subjects],maxPiety};
  active.currentPiety=maxPiety;
  detail=`Blessing +${bonus} na ${subjects.join(', ')||'žádné Doctrine Subjects'}; Piety obnoveno na ${maxPiety}, do ${active.blessing.until} (30 dní).`;
  effect={family:'divine',kind:'ceremony',faith,ceremonyName:ceremonyName.trim(),ceremonyLevel,bonus,maxPiety,subjects:[...subjects],until:active.blessing.until};
 }else if(id==='astral-recovery'){
  const powers=h.startingSpiritPowers?.powers??[];
  const recoveryId=spiritRecoveryOrigin(actor);
  ensure(recoveryId&&proof.auralRecoverySourceId===recoveryId,'Chybí odpovídající dokončené zotavení z Aural Shock.');
  ensure(proof.spiritPowerIndex===spiritPowerIndex&&W(proof.primaryResult?.roll,1,100)&&
   ['S','CS','F','CF'].includes(proof.primaryResult?.level)&&outcome.success===['S','CS'].includes(proof.primaryResult.level),
   'K této síle chybí potvrzený Spirit d100.');
  ensure(W(spiritPowerIndex,0,powers.length-1),'Vyberte konkrétní uloženou Spirit Power ze seznamu postavy.');
  ensure(Array.isArray(powers)&&powers.length,'Postava nemá doložené uložené Spirit Powers');
  active.spiritChecks??=[];active.lostSpiritPowers??=[];
  ensure(!active.lostSpiritPowers.includes(spiritPowerIndex)&&
   !active.spiritChecks.some(x=>x.powerIndex===spiritPowerIndex&&x.recoveryId===recoveryId),
   'Síla byla ztracena nebo už má Spirit test pro toto zotavení.');
  active.spiritChecks.push({sourceId,recoveryId,powerIndex:spiritPowerIndex,minute,success:outcome.success});
  if(!outcome.success)active.lostSpiritPowers.push(spiritPowerIndex);
  detail=`${astralName(powers[spiritPowerIndex])}: ${outcome.success?'uložená síla zachována':'uložená síla ztracena; nové získání vyžaduje astrální cestu'}.`;
  effect={family:'astral',kind:'spirit-recovery',recoveryId,powerIndex:spiritPowerIndex,success:outcome.success};
 }else if(id==='astral-rite-member'){
  const shaman=next.characters.find(c=>c.id===proof.priestId);
  ensure(shaman&&shaman.id!==actor.id,'Shamanic Rite: účastník nesmí být sám vedoucí šaman.');
  const powers=shaman.hmk?.startingSpiritPowers?.powers??[];
  ensure(W(powerIndex,0,powers.length-1),'Vyberte konkrétní uloženou Anima III Power vedoucího šamana.');
  const pow=powers[powerIndex];
  ensure(pow.anima===3&&['Ancestor','Totem'].includes(pow.family),
   'Tento Rite vyžaduje uloženou Anima III Ancestor/Totem sílu. Energy Rite má vlastní Success Value a samostatnou proceduru.');
  ensure(!(shaman.hmk?.liveEffects?.lostSpiritPowers||[]).includes(powerIndex)&&
   !(shaman.hmk?.arcane?.auralShockLevels>0),'Shaman nesmí použít ztracenou sílu ani vykonávat Trance během Aural Shock.');
  const trance=proof.primaryResult?.level;
  ensure(['S','CS','F','CF'].includes(trance),'Shamanic Rite vyžaduje doložený Trance.');
  if(trance==='F'||trance==='CF'){
   ensure(outcome.success===false&&outcome.rolls?.length===0,'Po neúspěšném Trance účastníci nehází Spirit SR.');
   ensure(!next.journal.some(row=>row.calendarCampaignId===campaignId&&
    row.specialOutcomeProof?.minute===minute&&row.specialOutcomeProof?.details?.kind==='rite-performance-failure'&&
    row.specialOutcomeProof.details.shamanId===shaman.id),
    'Následek neúspěšného Trance tohoto šamana je v této minutě už zapsán.');
   const will=proof.criticalWill;
   if(trance==='CF')ensure(W(will?.roll,1,100)&&W(will?.eml,0,100)&&W(will.traumaSLPenalty??0,0,1)&&
    ['CF','F','S','CS'][Math.max(0,successLevel(will.roll,will.eml)-(will.traumaSLPenalty??0))]===will.level,
    'Trance CF vyžaduje odpovídající potvrzený Will d100.');
   const shock=trance==='CF'?(will.level==='CF'?3:will.level==='F'?2:0):0;
   if(shock){
    applyShamanRiteAuralShock(next,shaman,{shock,trance,will,sourceId,commitId});
   }
   detail='Trance '+trance+': Rite se nezdařil.'+(will?' Will '+will.level+'.':'')+
    (shock?' Šaman '+shaman.name+': Aural Shock +'+shock+', Weakness +'+shock*5+'.':'');
   effect={family:'astral',kind:'rite-performance-failure',success:false,shamanId:shaman.id,powerIndex,
    tranceLevel:trance,willLevel:will?.level??null,auralShock:shock};
  }else if(outcome.success){
   active.rites??=[];
   ensure(!active.rites.some(r=>r.until>minute&&r.family===pow.family&&
    (pow.family==='Totem'||r.subject===pow.subject)),
    'Stejný Ancestor Rite pro tuto dovednost nebo další Totem Rite již působí.');
   const rite={sourceId,from:minute,until:minute+MONTH,shamanId:shaman.id,powerIndex,
    family:pow.family,subject:pow.subject,anima:3,active:true,auralEventCount:auralEvents(actor)};
   active.rites.push(rite);
   detail=`${pow.family} Rite ${pow.subject}: 30 dní, do ${rite.until}. ${pow.family==='Ancestor'?'Mastery Boost, pokud již má účastník ML této dovednosti.':'Mírný totemový instinkt podle HMK str.304.'}`;
   effect={family:'astral',kind:'rite',success:true,shamanId:shaman.id,powerIndex,until:rite.until};
  }else{
   detail='Spirit SR při Rite neuspěl: časovaný účinek nevznikl.';
   effect={family:'astral',kind:'rite',success:false,shamanId:shaman.id,powerIndex};
  }
 }else if(id==='astral-talisman'){
  // An extension SR cannot establish a talisman out of thin air: a valid Trance bestowal is prerequisite.
  const due=dueTalismanExtensions(actor,next.inventory,minute).find(t=>
   t.itemId===talismanItemId&&t.sourceId===proof.talismanGrantId&&proof.talismanItemId===talismanItemId);
  ensure(due,'Spirit d10 musí patřit k původně vybranému talismanu v držení příjemce a na konci jeho období.');
  const current=active.talismans.find(t=>t.sourceId===due.sourceId);
  if(outcome.success){current.until+=current.periodDays*DAY_MINUTES;detail=`Talisman prodloužen o ${current.periodDays} dní.`;}
  else{current.active=false;detail='Spirit SR neúspěšný; talisman pozbyl účinku.';}
  effect={family:'astral',kind:'talisman-extension',itemId:talismanItemId,grantSourceId:current.sourceId,success:!!outcome.success,until:current.until};
 }else{
  throw Error('Pro tuto činnost zatím nelze bezpečně vytvořit automatický trvalý účinek: '+id+'. Původní hod zůstává v deníku.');
 }
 next.journal.push({id:commitId,characterId:actor.id,title:`HMK · potvrzený následek ${source.title}`,body:detail,
  createdAt:new Date().toISOString(),calendarCampaignId:campaignId,campaignMinute:minute,specialOutcomeProof:{sourceId,actorId:actor.id,routineId:id,
   family:effect.family,minute,gmConfirmed:true,details:effect,...(proof.sharedBenedictionId?{sharedBenedictionId:proof.sharedBenedictionId}:{})}});
 return {document:next,detail,effect};
}

/** Import and save gate: do not accept fabricated, unattested time-bound bonuses. */
export function validateSpecialEffectEvidence(document){
 const past=new Map((document.journal||[]).map(x=>[x.id,x]));
 for(const c of [...(document.characters||[]),...(document.trash||[])]){
  const h=c?.hmk?.liveEffects;if(!h)continue;
  ensure(h&&typeof h==='object'&&!Array.isArray(h),'Neplatné trvalé SR účinky');
  const verify=(o,routine,duration)=>{
   if(!o)return;
   ensure(typeof o.sourceId==='string'&&W(o.from,0,1e9)&&W(o.until,0,1e9)&&o.until-o.from===duration,
    'Časovaný účinek nemá pravidlovou dobu trvání');
   const src=past.get(o.sourceId),confirmation=(document.journal||[]).find(x=>x.specialOutcomeProof?.sourceId===o.sourceId);
   ensure(src?.skillTestProof?.routineId===routine&&confirmation?.specialOutcomeProof?.actorId===c.id,
    'Časovaný účinek neodkazuje na potvrzený původní Secondary Roll');
  };
  verify(h.festival,'festival-style',YEAR);
  verify(h.blessing,'ceremony-style',MONTH);
  if(h.blessing)ensure(W(h.blessing.bonus,0,200)&&Array.isArray(h.blessing.subjects)&&
   h.blessing.subjects.every(x=>typeof x==='string'&&x.length<100),'Chybné parametry Benediction');
  if(h.currentPiety!==undefined)ensure(W(h.currentPiety,0,200),'Neplatný Piety stav');
  for(const rite of h.rites||[]){
   const src=past.get(rite.sourceId)?.skillTestProof;
   const applied=(document.journal||[]).some(j=>j.specialOutcomeProof?.sourceId===rite.sourceId&&j.specialOutcomeProof?.actorId===c.id);
   const powers=document.characters.find(x=>x.id===rite.shamanId)?.hmk?.startingSpiritPowers?.powers??[];
   ensure(src?.routineId==='astral-rite-member'&&src.actorId===c.id&&src.priestId===rite.shamanId&&
    src.outcome?.success===true&&applied&&powers[rite.powerIndex]?.anima===3&&
    powers[rite.powerIndex]?.family===rite.family&&powers[rite.powerIndex]?.subject===rite.subject&&
    W(rite.from,0,1e9)&&W(rite.auralEventCount,0,999999)&&rite.until-rite.from===MONTH,
    'Časovaný Rite musí mít prokazatelný Trance + Spirit SR a správnou uloženou Anima III sílu.');
  }

  if(h.spiritChecks!==undefined){
   const checked=new Set(),powers=c.hmk?.startingSpiritPowers?.powers||[];
   ensure(Array.isArray(h.spiritChecks)&&Array.isArray(h.lostSpiritPowers||[]),'Neplatný seznam uložených Spirit Powers');
   for(const x of h.spiritChecks){
    const proof=past.get(x.sourceId)?.skillTestProof;
    const key=JSON.stringify([x.recoveryId??null,x.powerIndex]);
    ensure(W(x.powerIndex,0,powers.length-1)&&!checked.has(key)&&
     typeof x.success==='boolean'&&proof?.routineId==='astral-recovery',
     'Zotavovací Spirit test neodpovídá uložené síle');
    if(x.recoveryId)ensure(proof.actorId===c.id&&proof.auralRecoverySourceId===x.recoveryId&&
     proof.spiritPowerIndex===x.powerIndex&&proof.outcome?.success===x.success&&W(proof.primaryResult?.roll,1,100),
     'Spirit d100 nemá shodnou sílu a původ zotavení.');
    checked.add(key);
   }
   ensure((h.lostSpiritPowers||[]).every(index=>h.spiritChecks.some(x=>x.powerIndex===index&&x.success===false)),
    'Ztracené síly musí vycházet z neúspěšného Spirit SR');
  }
 }
 return true;
}

export function applyShamanRiteAuralShock(next,shaman,{shock,trance,will,sourceId,commitId,energyWielding=false}){
 const state=shaman.hmk.healthState??initialCombatState();
 validateCombatState(state);
 ensure(state.shock!=='KIA'&&state.fatigue.otherWeakness+shock*5<=99999,'Aural Shock šamana nelze uložit.');
 const eventId='shaman-rite-aural:'+commitId;
 state.fatigue.otherWeakness+=shock*5;
 state.events.push({id:eventId,type:'hmk-shaman-rite-aural',round:Math.max(1,state.lastRound||1),
  details:{auralShock:shock,...(energyWielding?{energyWieldingLevel:trance}:{tranceLevel:trance}),
   willLevel:will.level,sourceEventId:sourceId}});
 validateCombatState(state);
 shaman.hmk.healthState=state;
 shaman.hmk.arcane??={};shaman.hmk.arcane.auralShockLevels=shock;
 next.campaignClock=anchorCampaignOrigin(next.campaignClock,{kind:'aural',characterId:shaman.id,
  episodeId:eventId,eventId:'aural-anchor:'+commitId,gmConfirmed:true});
}

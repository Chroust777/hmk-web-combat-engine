/** Detailed GM minute-episode follow-ups. HMK 1.2 pp.142,147–150.
 * Pure/append-only data. Never fabricates a Skill Test, injury or weather roll.
 */
import {trekWatchfulness,trekSurpriseProcedure} from './hmk-trekking-wilderness-tasks.js';
import {coldHazardDieSides} from './hmk-trekking-weather-roll.js';
import {successLevel,successValue} from '../rules/tests.js';
const requireTrue=(v,message)=>{if(!v)throw Error(message)};
const die=(n,s)=>Number.isSafeInteger(n)&&n>=1&&n<=s;
const levels=['CF','F','S','CS'];
export const EPISODE_DAYLIGHT_HOURS={polar:{winter:6,spring:12,autumn:12,summer:18},
 high:{winter:8,spring:12,autumn:12,summer:16},mid:{winter:10,spring:12,autumn:12,summer:14},
 low:{winter:12,spring:12,autumn:12,summer:12}};
/** HMK p.142 provides durations, NOT geographical sunrise time or twilight duration.
 * Both boundaries must be certified by GM when automatic segmentation is used. */
export function episodeLightIntervals({startMinute,minutes,latitudeBand,season,sunriseMinute,twilightMinutes=0}={}){
 const hours=EPISODE_DAYLIGHT_HOURS[latitudeBand]?.[season];
 requireTrue(hours&&Number.isSafeInteger(startMinute)&&startMinute>=0&&Number.isSafeInteger(minutes)&&minutes>0&&
  minutes<=10080&&Number.isSafeInteger(sunriseMinute)&&sunriseMinute>=0&&sunriseMinute<1440&&
  Number.isSafeInteger(twilightMinutes)&&twilightMinutes>=0&&twilightMinutes<=180,
  'Světlo vyžaduje doloženou šířku, období, čas východu slunce a délku soumraku GM.');
 const dayLength=hours*60;
 let cursor=startMinute,segments=[];
 while(cursor<startMinute+minutes){
  const dayStart=Math.floor(cursor/1440)*1440;
  const sunrise=dayStart+sunriseMinute;
  const sunset=sunrise+dayLength;
  const breaks=[sunrise-twilightMinutes,sunrise,sunset,sunset+twilightMinutes,
   sunrise-twilightMinutes-1440,sunrise-1440,sunset-1440,sunset+twilightMinutes-1440,
   sunrise-twilightMinutes+1440,sunrise+1440,sunset+1440,sunset+twilightMinutes+1440,
   dayStart+1440,startMinute+minutes].filter(x=>x>cursor).sort((a,b)=>a-b);
  const finish=Math.min(startMinute+minutes,breaks[0]);
  const centre=(cursor+finish)/2;
  // Compare against the local sunrise/sunset from this or an adjacent day.
  let period='night';
  for(const shift of [-1440,0,1440]){
   const rise=sunrise+shift,set=sunset+shift;
   if(centre>=rise&&centre<set){period='day';break;}
   if(twilightMinutes&&(centre>=rise-twilightMinutes&&centre<rise||centre>=set&&centre<set+twilightMinutes))period='twilight';
  }
  if(segments.length&&segments.at(-1).period===period&&segments.at(-1).end===cursor)segments.at(-1).end=finish;
  else segments.push({start:cursor,end:finish,period});
  cursor=finish;
 }
 return {format:'hmk-episode-light-intervals-v1',sourcePage:142,latitudeBand,season,sunriseMinute,
  twilightMinutes,daylightHours:hours,segments,minutesByPeriod:{day:segments.filter(s=>s.period==='day').reduce((a,s)=>a+s.end-s.start,0),
   twilight:segments.filter(s=>s.period==='twilight').reduce((a,s)=>a+s.end-s.start,0),
   night:segments.filter(s=>s.period==='night').reduce((a,s)=>a+s.end-s.start,0)}};
}
export const EPISODE_DISTANCE_FT=Object.freeze({'alpine-vegetation':200,'cropland-grassland':250,
 'cropland-pasture':250,'dunes':100,'grassland':250,'heath-moor':250,
 'ice-snow-rockfield':300,'mixed-forest':50,'mixed-woodland':100,'cold-woodland':100,
 'needleleaf-forest':100,'wetlands':150});
export function episodeEncounterDistance({terrain,d4,period='day',moon='dark',hearingD10=null}={}){
 const base=EPISODE_DISTANCE_FT[terrain];
 requireTrue(base&&die(d4,4)&&['day','twilight','night'].includes(period)&&
  ['bright','quarter','dark'].includes(moon),'Encounter Distance: zadejte terén, skutečný d4 a světlo (HMK 150).');
 const ratio=period==='day'?1:period==='twilight'?1/2:moon==='bright'?1/4:moon==='quarter'?1/10:1/20;
 const sightingFeet=base*d4*ratio;
 const forest=['mixed-forest','mixed-woodland','cold-woodland','needleleaf-forest'].includes(terrain);
 requireTrue(forest?(hearingD10===null||die(hearingD10,10)):hearingD10===null,
  'Hearing d10 platí pouze v lese nebo lesnaté krajině.');
 return {format:'hmk-episode-encounter-distance-v1',terrain,d4,period,moon,
  sightingFeet,hearingD10,hearingFeet:hearingD10===null?null:sightingFeet*hearingD10,sourcePage:150};
}
/** Active travel party authority; never infer one person to ride while another
 * supplies the same mount's Riding test. Guide may be a third person.
 * The transport-of-patients branch has its own physically verified handler.
 * Only new, uncommitted trip forms call this resolver; historical receipts
 * retain their original actor IDs. */
export function episodeTravelAnimalRoles({conveyance='foot',memberIds=[],guideId='',
 riderId='',droverId='',transportedMemberIds=[]}={}){
 requireTrue(['foot','mount','cart','wagon'].includes(conveyance)&&Array.isArray(memberIds)&&
  memberIds.length>0&&new Set(memberIds).size===memberIds.length&&memberIds.includes(guideId),
  'Doprava: neplatná skupina nebo průvodce.');
 requireTrue(!riderId||memberIds.includes(riderId),
  'Jezdec není členem vyhodnocované skupiny. Změňte jezdce v Pochodu.');
 requireTrue(!droverId||memberIds.includes(droverId),
  'Drover není členem vyhodnocované skupiny. Změňte vodiče/vozku v Pochodu.');
 const passengerTransport=conveyance==='mount'&&transportedMemberIds.length>0;
 const rider=conveyance==='mount'&&!passengerTransport?(riderId||guideId):null;
 if(rider&&droverId&&droverId!==rider)throw Error(
  'Jízda na koni: jezdec a Drover musí být jedna a táž postava. Riding vyhodnocuje skutečný jezdec '+rider+'.');
 return {riderId:rider,droverId:rider||droverId||guideId,
  riderIsDrover:!!rider,passengerTransport};
}
/** GM enters actual d100 and EML. The derived Skill Test level is calculated, never invented. */
export function episodeEncounterSurprise({partyModes={},conveyance='foot',drovingAnimals=false,foeWatchfulness='normal',
 foeIsBeast=false,partySkill=null,foeSkill=null,partyLevel=null,foeLevel=null,decision=null,
 partyRoll=null,partyEML=null,foeRoll=null,foeEML=null,requireWitness=false}={}){
 requireTrue(foeIsBeast||['lax','normal','alert'].includes(foeWatchfulness),'Zvolte skutečnou bdělost protistrany.');
 const party=trekWatchfulness({modes:partyModes,conveyance,drovingAnimals});
 const other=foeIsBeast?'alert':foeWatchfulness;
 const procedure=trekSurpriseProcedure({party,foe:other});
 // HMK pp.60–62: a witnessed original d100 and EML determine its SL;
 // manual selection of S/CS/F/CF alone is not a forensic Skill Test.
 const witnessed=(skill,roll,eml,level,who)=>{
  requireTrue((roll===null||Number.isSafeInteger(roll)&&roll>=1&&roll<=100)&&
   (eml===null||Number.isSafeInteger(eml)&&eml>=-200&&eml<=200),
   'Surprise: neplatné d100 nebo EML '+who+'.');
  // A partly entered test is a draft, never a roll with a guessed EML.
  // The app's step-by-step checklist identifies the next missing input.
  if(roll===null||eml===null)return null;
  requireTrue(skill!==null,'Surprise: chybí dovednost '+who+'.');
  const derived=levels[successLevel(roll,eml)];
  requireTrue(level===null||level===derived,'Surprise: ruční úroveň neodpovídá původnímu d100/EML '+who+'.');
  return {format:'hmk-surprise-d100-witness-v1',skill,roll,eml,level:derived,sourcePage:60};
 };
 const partyEvidence=witnessed(partySkill,partyRoll,partyEML,partyLevel,'družiny');
 const foeEvidence=witnessed(foeSkill,foeRoll,foeEML,foeLevel,'protistrany');
 const pLevel=partyEvidence?.level||partyLevel,fLevel=foeEvidence?.level||foeLevel;
 const validSkill=s=>s===null||['Awareness','Stealth'].includes(s);
 requireTrue(validSkill(partySkill)&&validSkill(foeSkill),'Surprise: neznámá dovednost.');
 if(partySkill!==null)requireTrue(procedure.partySkills.includes(partySkill),'Surprise: nesprávná dovednost družiny.');
 if(foeSkill!==null)requireTrue(other==='alert'||foeSkill==='Awareness',
  'Normal a Lax protivník používá Awareness, nikoliv Stealth.');
 // A success level is not evidence unless the real tested skill was named.
 // Automatic Surprise never authorises extra (invented or duplicated) tests.
 requireTrue(requireWitness?(pLevel===null||partySkill!==null):
  ((pLevel===null&&partySkill===null)||(pLevel!==null&&partySkill!==null)),
  'Surprise: doložte současně skutečnou dovednost a úroveň testu družiny.');
 requireTrue(requireWitness?(fLevel===null||foeSkill!==null):
  ((fLevel===null&&foeSkill===null)||(fLevel!==null&&foeSkill!==null)),
  'Surprise: doložte současně skutečnou dovednost a úroveň testu protistrany.');
 if(requireWitness){
  requireTrue(pLevel===null||!!partyEvidence,'Surprise: d100/EML družiny jsou povinné.');
  requireTrue(fLevel===null||!!foeEvidence,'Surprise: d100/EML protistrany jsou povinné.');
 }
 if(procedure.kind==='automatic')requireTrue(pLevel===null&&fLevel===null&&partySkill===null&&foeSkill===null&&partyRoll===null&&partyEML===null&&foeRoll===null&&foeEML===null,
  'Surprise: automatický výsledek nemá žádné nové hody.');
 if(procedure.kind==='unopposed')requireTrue(procedure.preferred==='party'?(fLevel===null&&foeSkill===null&&foeRoll===null&&foeEML===null):(pLevel===null&&partySkill===null&&partyRoll===null&&partyEML===null),
  'Surprise: při Unopposed se netestuje méně bdělá strana.');
 let winner=procedure.automaticWinner,verified=false;
 if(procedure.kind==='automatic')verified=true;
 else if(procedure.kind==='unopposed'){
  const actual=procedure.preferred==='party'?pLevel:fLevel;
  requireTrue(actual===null||levels.includes(actual),'Surprise: neplatná úroveň testu.');
  if(actual!==null){winner=levels.indexOf(actual)>=2?procedure.preferred:null;verified=true;}
 }else{
  requireTrue((pLevel===null||levels.includes(pLevel))&&(fLevel===null||levels.includes(fLevel)),
   'Surprise: neplatná úroveň opposed testu.');
  if(pLevel!==null&&fLevel!==null){
   const p=levels.indexOf(pLevel),f=levels.indexOf(fLevel);
   // HMK p.150: a guide must SUCCEED and have the higher level.
   // A better failure (F versus CF) never confers Surprise.
   winner=p>f&&p>=2?'party':f>p&&f>=2?'foe':null;verified=true;
  }
 }
 requireTrue(decision===null||['ambush','parlay','observe','leave'].includes(decision),
  'Surprise: GM musí zvolit skutečné rozhodnutí.');
 const alertness=winner==='party'?other==='lax'?'foe-unaware':'foe-confused':
  winner==='foe'?(party.effective==='lax'?'party-unaware':'party-confused'):
  !verified?'pending':procedure.kind==='opposed'&&pLevel!=='F'&&pLevel!=='CF'?'both-aware':'both-confused';
 return {format:'hmk-episode-encounter-surprise-v1',party,foeWatchfulness:other,
  foeIsBeast,procedure:procedure.kind,preferred:procedure.preferred,
  partySkill,foeSkill,partyLevel:pLevel,foeLevel:fLevel,
  ...(partyEvidence?{partyEvidence}:{}),...(foeEvidence?{foeEvidence}:{}),winner,verified,decision,alertness,sourcePage:150};
}
export const DEVIATION_COMPASS_LABELS=Object.freeze({
 N:'sever',NE:'severovýchod',E:'východ',SE:'jihovýchod',
 S:'jih',SW:'jihozápad',W:'západ',NW:'severozápad'
});
export function episodeHazardFollowup({hazard,repairSkill=null,repairLevel=null,
 equipmentDisposition='repair',complicationDecision='test',
 accidentAgility=null,accidentD6=null,accidentZD10=null,complicationSkill=null,complicationLevel=null,
 directionTurn=null,directionD10=null,directionCompass=null,directionAwareness=null,directionObservationDeferred=false}={}){
 requireTrue(['equipment','accident','complication','misdirection','lost','lost-time'].includes(hazard),
  'Nesprávný druh hazardu.');
 requireTrue(directionCompass===null||(['misdirection','lost'].includes(hazard)&&
  die(directionD10,10)&&typeof directionCompass==='string'&&Object.hasOwn(DEVIATION_COMPASS_LABELS,directionCompass)),
  'Světová strana odklonu vyžaduje doložený směrový hod a platný údaj z mapy.');
 requireTrue((['repair','ignore','abandon'].includes(equipmentDisposition)||hazard==='equipment'&&equipmentDisposition==='no-equipment')&&
  ['test','reroute'].includes(complicationDecision),'Hazard: neplatné rozhodnutí GM.');
 const outcomes={CF:'irreparable',F:'long-delay',S:'short-delay',CS:'no-delay'};
 let result='pending';
 if(hazard==='equipment'){
  requireTrue(repairSkill===null||['Hideworking','Metalcraft','Textilecraft','Woodworking'].includes(repairSkill),
   'Výstroj: zvolte opravářskou dovednost z HMK 148.');
  requireTrue(repairLevel===null||levels.includes(repairLevel),'Výstroj: doložte skutečnou úroveň testu.');
  result=equipmentDisposition==='no-equipment'?'no-equipment':equipmentDisposition==='ignore'?'ignored':equipmentDisposition==='abandon'?'abandoned':
   repairLevel===null?'pending':outcomes[repairLevel];
 }
 if(hazard==='accident'){
  requireTrue(accidentAgility===null||levels.includes(accidentAgility),'Nehoda: chybí platný Agility test.');
  if(accidentAgility==='CF'||accidentAgility==='F'){
   requireTrue((accidentD6===null&&accidentZD10===null)||(die(accidentD6,6)&&die(accidentZD10,10)),
    'Nehoda: musí být doloženy skutečné d6 Impact a d10 ZD.');
   result=accidentD6===null?'pending-injury':{impact:accidentD6+4+(accidentAgility==='CF'?5:0),
    aspect:'b',zd:accidentZD10,requiresInjurySequence:true};
  }else result=accidentAgility===null?'pending':'avoided';
 }
 if(hazard==='complication'){
  requireTrue(complicationSkill===null||['Agility','Animalcraft','Climbing','Timbercraft','Swimming'].includes(complicationSkill),
   'Komplikace: vyberte pravidlovou dovednost.');
  requireTrue(complicationLevel===null||levels.includes(complicationLevel),'Komplikace: nesprávná úroveň testu.');
  result=complicationDecision==='reroute'?'reroute':complicationLevel===null?'pending':outcomes[complicationLevel];
 }
 if(hazard==='misdirection'||hazard==='lost'){
  requireTrue(directionD10===null||die(directionD10,10),'Směr: skutečný d10 musí být 1–10.');
  requireTrue(directionTurn===null||['left','right'].includes(directionTurn),'Směr: doložte vlevo/vpravo.');
  // HMK p.148: a left/right deviation is not independent GM testimony.
  // It can only be derived from the actual odd/even d10. Previously supplying
  // directionTurn alone could produce a final, non-pending hazard receipt.
  requireTrue(directionTurn===null||die(directionD10,10),
   'Směr: levé/pravé odchýlení vyžaduje doložený skutečný d10.');
  requireTrue(directionD10===null||directionTurn===(directionD10%2?'left':'right'),
   'Směr: odchýlení neodpovídá lichému/sudému d10.');
  requireTrue(directionAwareness===null||levels.includes(directionAwareness),'Směr: nesprávný Awareness výsledek.');
  requireTrue(typeof directionObservationDeferred==='boolean'&&
   (!directionObservationDeferred||(hazard==='misdirection'&&directionAwareness===null)),
   'Misdirection: odložení Awareness je možné jen bez doloženého hodu; výsledek nesmí být vymyšlen.');
  result=directionTurn===null?'pending-direction':hazard==='lost'?'requires-special-bearing':
   directionObservationDeferred?'continue-misdirected':
   directionAwareness===null?'pending-awareness':levels.indexOf(directionAwareness)>=2?'reoriented':'continue-misdirected';
 }
 if(hazard==='lost-time')result='extra-slow-current-episode';
 return {format:'hmk-episode-hazard-followup-v1',hazard,repairSkill,repairLevel,equipmentDisposition,complicationDecision,accidentAgility,
  accidentD6,accidentZD10,complicationSkill,complicationLevel,directionTurn,directionD10,directionAwareness,
  ...(directionCompass?{directionCompass}:{}),
  ...(directionObservationDeferred?{directionObservationDeferred:true}:{}),
  result,requiresGMCompletion:result==='pending'||result==='pending-injury'||result==='pending-direction'||
   result==='pending-awareness'||(typeof result==='object'&&result.requiresInjurySequence),sourcePages:[148,149]};
}
export function episodeTrackingFollowup({adjustedSV,criticalFailure=false,awarenessLevel=null,spoorSpent=0}={}){
 requireTrue(Number.isInteger(adjustedSV)&&typeof criticalFailure==='boolean'&&
  (awarenessLevel===null||levels.includes(awarenessLevel))&&Number.isInteger(spoorSpent)&&spoorSpent>=0,
  'Tracking vyžaduje doložený SV, Awareness a příděl Spoor.');
 const needsAwareness=adjustedSV>=3&&adjustedSV<=4;
 const hasOneSpoor=needsAwareness&&['S','CS'].includes(awarenessLevel);
 const stars=hasOneSpoor?1:Math.min(5,Math.max(0,adjustedSV-4));
 requireTrue(spoorSpent<=stars,'Spoor nesmí převýšit získané hvězdy.');
 return {format:'hmk-episode-tracking-followup-v1',adjustedSV,criticalFailure,
  awarenessLevel,needsAwareness,spoorStars:stars,spoorSpent,
  trailCapacity:stars-spoorSpent,
  hasOneSpoor,
  forcedBearingNextEpisode:criticalFailure,sourcePage:147};
}
/** HMK 353 + 147: a creature tracks with its own Awareness SV + its Scent Index.
 * This is NOT an assistance modifier on a human Tracking test.  The bestiary
 * supplies the values; each additional point of SV above 9 grants one Spoor star.
 * A GM-confirmed presence and d100 are indispensable; no automatic or fabricated roll.
 */
export function episodeAnimalScentTracking93936({animalId,name,breed,awarenessML,scentIndex,roll,trackingModifier=0,gmPresent=false,observationRoll=null}={}){
 requireTrue(typeof animalId==='string'&&!!animalId&&typeof name==='string'&&!!name&&
  typeof breed==='string'&&breed.length>0&&
  Number.isSafeInteger(awarenessML)&&awarenessML>=1&&awarenessML<=100&&
  Number.isSafeInteger(scentIndex)&&scentIndex>=1&&scentIndex<=20&&
  Number.isSafeInteger(trackingModifier)&&trackingModifier>=-100&&trackingModifier<=100&&
  gmPresent===true,'Scent: vyberte skutečně evidované přítomné zvíře s ověřeným Awareness a Scent Index.');
 requireTrue(die(roll,100),'Scent: doložte a potvrďte skutečný Awareness d100 (1–100) zvířete.');
 const sl=successLevel(roll,awarenessML),level=['CF','F','S','CS'][sl];
 const rawSV=successValue({ml:awarenessML,sl});
 const adjustedSV=rawSV+scentIndex+trackingModifier;
 const needsObservation=adjustedSV===3||adjustedSV===4;
 requireTrue(observationRoll===null||needsObservation&&die(observationRoll,100),
  'Scent Observation: další Awareness d100 patří pouze výsledku SV 3–4.');
 const observationLevel=observationRoll===null?null:['CF','F','S','CS'][successLevel(observationRoll,awarenessML)];
 const observation=observationLevel?{observationRoll,observationLevel}:{};
 return Object.freeze({format:'hmk-animal-scent-tracking-v1',animalId,name,breed,awarenessML,scentIndex,
  roll,level,rawSV,trackingModifier,adjustedSV,spoorStars:needsObservation?
   Number(observationLevel==='S'||observationLevel==='CS'):Math.max(0,adjustedSV-4),
  needsAwareness:needsObservation&&observationRoll===null,...observation,sourcePages:[147,353,355],
  independentAnimalTest:true,humanTrackingBonus:0});
}
/** Printed p.149 Cold/Heat Hazard Rolls; the GM supplies actual Area AV,
 * protective shelter and genuine dice. Exposure must be committed in the
 * existing Health/Trauma system; an episode receipt cannot mutate injuries. */
export function episodeWeatherExposure({kind,areaAV,roll,protection=0,fireStrength=0,fireshieldAV=0,iceshieldAV=0,warmthAV=0,
 continuousSleet=false,shelteredFromSleet=false,resting=false,shade=false,tropicalNative=false,endLevel=null}={}){
 requireTrue(['cold','heat'].includes(kind)&&Number.isInteger(areaAV)&&areaAV>=0&&areaAV<=20&&
  Number.isInteger(protection)&&protection>=0&&protection<=5&&
  Number.isInteger(fireStrength)&&fireStrength>=0&&fireStrength<=10&&
  ['CF','F','S','CS',null].includes(endLevel),'Weather Hazard: doložte AV, ochranu a END (Survival) test.');
 // HMK p.149: the d10 Heat Hazard die requires *shaded rest*, not
 // merely proximity to shade during a travelling episode. Cold-only
 // equipment and fire bonuses cannot be smuggled into a heat receipt.
 requireTrue(kind!=='heat'||(!shade||resting),
  'Heat Hazard: stín d10 je dovolen pouze při odpočinku.');
 requireTrue(kind!=='heat'||(protection===0&&fireStrength===0&&!continuousSleet),
  'Heat Hazard: ochrana proti chladu ani oheň nesmějí být použity pro vedro.');
 requireTrue(Number.isSafeInteger(fireshieldAV)&&fireshieldAV>=0&&fireshieldAV<=6&&(kind==='heat'||!fireshieldAV),'Fireshield platí pouze proti Heat.');
 requireTrue(Number.isSafeInteger(iceshieldAV)&&iceshieldAV>=0&&iceshieldAV<=6&&(kind==='cold'||!iceshieldAV),'Iceshield platí pouze proti Cold.');
 requireTrue(Number.isSafeInteger(warmthAV)&&warmthAV>=0&&warmthAV<=2&&(!warmthAV||kind==='cold'&&!iceshieldAV),'Warmth platí pouze proti Cold, samostatně.');
 requireTrue(typeof shelteredFromSleet==='boolean'&&(!shelteredFromSleet||kind==='cold'&&continuousSleet),
  'Úkryt před plískanicí patří pouze k Cold Hazard při souvislé plískanici.');
 let faces,tn,trigger;
 if(kind==='cold'){
  faces=coldHazardDieSides(continuousSleet,shelteredFromSleet);
  tn=Math.min(areaAV+iceshieldAV+warmthAV,4)+protection+fireStrength;
  trigger=(n)=>n>tn;
 }else{
  faces=shade?10:resting?6:4;
  if(tropicalNative)faces={4:6,6:8,10:12}[faces];
  tn=Math.max(0,Math.max(1,areaAV)-fireshieldAV);
  trigger=(n)=>n<=tn;
 }
 requireTrue(roll===null||die(roll,faces),'Weather Hazard: skutečný hod neodpovídá velikosti kostky.');
 const exposed=roll===null?null:trigger(roll);
 const effects={cold:{CF:'cold-exposure-frostbite',F:'cold-exposure',S:'fatigue-5',CS:'none'},
  heat:{CF:'heat-exposure-HR4-sunburn',F:'heat-exposure-HR5',S:'fatigue-10',CS:'fatigue-5'}};
 return {format:'hmk-episode-weather-exposure-v1',kind,areaAV,protection,fireStrength,
  continuousSleet,...(shelteredFromSleet?{shelteredFromSleet}:{}),resting,shade,tropicalNative,...(fireshieldAV?{fireshieldAV}:{}),...(iceshieldAV?{iceshieldAV}:{}),...(warmthAV?{warmthAV}:{}),faces,tn,roll,exposed,
  endLevel,effect:exposed===null?'pending':!exposed?'none':endLevel===null?'pending-endurance':effects[kind][endLevel],
  sourcePage:149};
}

/** Minutová domácí adaptace HMK p.149: fatigue-5/10 applies only while the
 * corresponding Cold/Heat hazard is actually present. Units are reference-rate minute units
 * of four-hour reference accrual and are added to the character carry ledger;
 * no artificial watch boundary or second END roll is created. */
export function episodeWeatherFatigueUnits({weather,exposure=[],minutes,dayMinutes,nightMinutes}={}){
 requireTrue(weather?.format==='hmk-trekking-weather-day-v1'&&Number.isSafeInteger(minutes)&&minutes>0&&
   Number.isSafeInteger(dayMinutes)&&Number.isSafeInteger(nightMinutes)&&dayMinutes>=0&&nightMinutes>=0&&dayMinutes+nightMinutes===minutes,
   'Weather fatigue vyžaduje doložené počasí a skutečné minuty den/noc.');
 const out={},seen=new Set();
 for(const item of exposure){
  requireTrue(typeof item.id==='string'&&item.id.length>0&&['cold','heat'].includes(item.kind),
   'Weather fatigue: neplatná postava či hazard.');
  const key=item.id+':'+item.kind;
  requireTrue(!seen.has(key),'Weather fatigue: duplicitní hazard stejné postavy.');
  seen.add(key);
  const points=item.effect==='fatigue-5'?5:item.effect==='fatigue-10'?10:0;
  const affected=(weather.daylightHazard===item.kind?dayMinutes:0)+(weather.nightHazard===item.kind?nightMinutes:0);
  out[item.id]=(out[item.id]||0)+points*affected;
 }
 return out;
}

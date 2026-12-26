import assert from 'node:assert/strict';
import {SL} from '../../src/rules/tests.js';
import {ailmentOutcome,ailmentCourse,exposureAdvance,exposureHealing,malnutritionSchedule} from '../../src/rules/ailments.js';
import {initialCombatState} from '../../src/integration/persistent-combat-state.js';
import {prepareDiseaseExposure,prepareDiseaseProfile} from '../../src/integration/hmk-disease-course.js';
import {evaluateTrekkingWeatherRoll,certifyTrekkingWeatherRoll,validateTrekkingWeatherRollEvidence} from '../../src/integration/hmk-trekking-weather-roll.js';
import {episodeWeatherExposure,episodeEncounterDistance} from '../../src/integration/hmk-episode-travel-detail.js';
import {trekHazards} from '../../src/integration/hmk-trekking-routine.js';
import {trackingModifiers,trackingOutcome} from '../../src/integration/hmk-trekking-wilderness-tasks.js';
import {previewExposureSkinLocation} from '../../src/integration/hmk-weather-trauma-completion.js';
import {resolveLockPicking,lockPickingStatus} from '../../src/integration/hmk-lock-picking.js';
import {workshopQuality,occupationalWorkshop} from '../../src/rules/craft-workshop-p121.js';
import {BEASTS_P122,VEHICLES_TACK_P122} from '../../src/rules/conveyance-printed-p122.js';
import {stableHauling575} from '../../src/integration/hmk-stable-operations-575.js';
import {CRAFT_ITEMS_TOOLS_P121,WATER_WEIGHT_P121} from '../../src/rules/possessions-printed.js';
import {TIMED_CRAFT_ITEMS_599} from '../../src/integration/hmk-skill-timed-work-591.js';
import {CRAFT_WORK_600} from '../../src/integration/hmk-skill-crafts-600.js';
let comparisons=0;
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);comparisons++;};
const throws=(f,msg)=>{assert.throws(f,msg);comparisons++;};
for(const [severity,weakness,shock] of [[0,0,'killed'],[1,0,'unconscious'],[2,0,'incapacitated'],[3,0,'stunned'],[4,10,'none'],[5,5,'none'],[6,0,'none']]){
 const outcome=ailmentOutcome(severity);
 eq([outcome.weaknessFatigue,outcome.shockState,outcome.dead,outcome.defeated],[weakness,shock,severity===0,severity===6]);
}
for(const [sl,course,advance,healing,skipAdvance,skipHealing] of [
 [SL.CF,-2,-2,0,false,true],[SL.F,-1,-1,0,false,false],[SL.S,1,0,1,false,false],[SL.CS,2,0,2,true,false],
]){
 for(let hr=1;hr<=5;hr++){
  eq(ailmentCourse({healingRate:hr,sl}).healingRate,hr+course);
  const a=exposureAdvance({healingRate:hr,sl}),h=exposureHealing({healingRate:hr,sl});
  eq([a.healingRate,a.skipNext,h.healingRate,h.skipNext],[hr+advance,skipAdvance,hr+healing,skipHealing]);
 }
}
for(const [kind,days] of [['starvation',3],['thirst',1]])for(const halfRations of [false,true])for(const completeRest of [false,true]){
 eq(malnutritionSchedule({kind,halfRations,completeRest}),{advanceEveryDays:days*(halfRations?2:1)*(completeRest?2:1),healingEveryDays:1});
}
const actor={id:'patient',hmk:{attributes:{end:12,wil:12}}};
const ci=[1,1,1,2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,5];
const hr=[1,1,2,2,2,3,3,3,3,3,3,3,4,4,4,4,5,5,5,5];
const symptoms=['chills','coughing','diarrhoea','dizziness','fever','headache','lesions/rash','pain','swelling','vomiting'];
for(let d20=1;d20<=20;d20++){
 const params={actor,state:initialCombatState(),sourceId:'qa-disease',diseaseKey:'qa-pathogen',transmission:'contact',
  contagionIndexD20:d20,contagionD100:100,confirmedStandardLethal:true,gmConfirmed:true};
 const exposure=prepareDiseaseExposure({...params,contagionIndex:ci[d20-1]});
 eq([exposure.report.sl,exposure.report.eml],['CF',12*ci[d20-1]]);
 throws(()=>prepareDiseaseExposure({...params,contagionIndex:ci[d20-1]===5?4:5}),/CI neodpovídá/);
 const n=(d20-1)%10;
 const profile=prepareDiseaseProfile({actor,state:exposure.state,sourceId:params.sourceId,onsetD6:3,
  symptomD10s:[n+1,n+1,1,10],virulenceD20:d20,gmConfirmed:true});
 eq([profile.episode.initialHR,profile.episode.onsetMinutes,profile.episode.symptoms],[hr[d20-1],2160,[symptoms[n],symptoms[n],symptoms[0],symptoms[9]]]);
}
for(const [complexion,tn] of [['very-light',10],['light',7],['medium',4],['dark',2],['very-dark',1]]){
 for(let roll=1;roll<=10;roll++)eq(previewExposureSkinLocation({kind:'sunburn',complexion,skinD10:roll}).il,roll>tn?0:roll<=6?1:2);
}
for(let windD20=1;windD20<=20;windD20++)for(let durationD20=1;durationD20<=20;durationD20++){
 const period=[120,120,120,...Array(14).fill(60),30,30,30][windD20-1];
 const duration=[...Array(12).fill(60),...Array(5).fill(120),180,180,240][durationD20-1];
 for(const av of [0,1,3,4]){
  const r=previewExposureSkinLocation({kind:'frostbite',av,windD20,durationD20});
  const il=av===4?0:Math.floor(duration/(av?2*period:period));
  eq([r.periodMinutes,r.durationMinutes,r.il,r.gmDecisionRequired],[period,duration,il,il>5]);
 }
}
for(let roll=1;roll<=10;roll++){
 const h=trekHazards({bearingDeficit:2,directionD10:[roll,1],survivalCriticalFailure:true,survivalD10:roll});
 eq([h.direction,h.survival],[[...Array(4).fill('lost-time'),...Array(5).fill('misdirection'),'lost'][roll-1],
  [...Array(3).fill('equipment'),...Array(3).fill('accident'),...Array(4).fill('complication')][roll-1]]);
}
for(const [terrain,base,woodland] of [
 ['alpine-vegetation',200,false],['cropland-pasture',250,false],['dunes',100,false],['grassland',250,false],
 ['heath-moor',250,false],['ice-snow-rockfield',300,false],['mixed-forest',50,true],['mixed-woodland',100,true],
 ['needleleaf-forest',100,true],['wetlands',150,false],
])for(const [period,moon,denom] of [['day','dark',1],['twilight','dark',2],['night','bright',4],['night','quarter',10],['night','dark',20]]){
 for(const d4 of [1,2,3,4]){
  const r=episodeEncounterDistance({terrain,d4,period,moon,hearingD10:woodland?7:null});
  const feet=(base*d4)/denom;
  eq([r.sightingFeet,r.hearingFeet],[feet,woodland?feet*7:null],terrain);
 }
}
for(const [cond,delta] of [[{continuousSnow:true},4],[{continuousRain:true},-1],[{partyTracked:4},0],[{partyTracked:5},1],[{partyTracked:11},2],
 [{alpine:true},-1],[{twilight:true},-1],[{night:true},-3],[{road:'unpaved'},-2],[{road:'paved'},-4]])eq(trackingModifiers(cond).delta,delta);
for(let sv=-2;sv<=12;sv++){
 const r=trackingOutcome(sv,{criticalFailure:true});
 eq([r.spoorStars,r.awarenessNeeded,r.nextWatchBearingOnCF],[Math.min(5,Math.max(0,sv-4)),[3,4].includes(sv),true]);
}
for(let difficulty=1;difficulty<=9;difficulty++){
 const lock={label:'QA Lock',complexity:difficulty,toolId:'kit',ml:100,modifier:0};
 for(const [d100,level,open,rounds] of [[100,'CF',false,7],[99,'F',false,7],[6,'S',true,7],[5,'CS',true,4]]){
  const r=resolveLockPicking([], {...lock,d100,durationDice:[1,2,4]});
  eq([r.level,r.opened,r.rounds,r.seconds],[level,open,rounds,rounds*5]);
 }
}
const lock={label:'QA Lock',complexity:3,toolId:'kit',ml:65,modifier:0};
const cf=resolveLockPicking([], {...lock,d100:100,durationDice:[1,1,1]});
eq(lockPickingStatus([cf],lock).adjustedML,15);
eq(lockPickingStatus([cf,cf],lock).eml,null);
const cold={kind:'cold',areaAV:4,continuousSleet:true,roll:6};
eq(episodeWeatherExposure(cold).faces,10);
eq(episodeWeatherExposure({...cold,protection:3,shelteredFromSleet:true}).faces,6);
throws(()=>episodeWeatherExposure({...cold,roll:7,protection:3,shelteredFromSleet:true}),/velikosti kostky/);
eq(evaluateTrekkingWeatherRoll({...cold,shelterAV:3,shelteredFromSleet:true}).sides,6);
const source={id:'watch',characterId:'patient',calendarCampaignId:'campaign',campaignMinute:480,calendarTrekProof:{
 format:'hmk-trekking-watch-evidence-v1',weatherWatch:{hazard:'cold',requiresWeatherHazardRoll:true,precipitation:'sleet',continuous:true}}};
const args={source,actorId:'patient',campaignId:'campaign',minute:480,input:{...cold,shelterAV:3},entryId:'weather',createdAt:'2026-01-01'};
const saved=certifyTrekkingWeatherRoll(args);
eq(saved.calendarTrekWeatherRoll.sides,6);
eq(validateTrekkingWeatherRollEvidence([source,JSON.parse(JSON.stringify(saved))]),true);
const historic=structuredClone(saved);
delete historic.calendarTrekWeatherRoll.shelteredFromSleet;
Object.assign(historic.calendarTrekWeatherRoll,{sides:10,roll:9,exposed:true,requiresEndurance:true});
eq(validateTrekkingWeatherRollEvidence([source,historic]),true);
for(const [resting,shadedRest,normal,hot] of [[false,false,4,6],[true,false,6,8],[true,true,10,12]]){
 for(const nativeHotClimate of [false,true]){
  const inputs={kind:'heat',areaAV:3,resting,shadedRest,nativeHotClimate};
  eq(evaluateTrekkingWeatherRoll({...inputs,roll:3}).exposed,true);
  eq(evaluateTrekkingWeatherRoll({...inputs,roll:4}).exposed,false);
  eq(evaluateTrekkingWeatherRoll({...inputs,roll:3}).sides,nativeHotClimate?hot:normal);
 }
}
for(let wealth=0;wealth<=40;wealth++){
 const normal=wealth<5?1:wealth<7?2:wealth<13?3:wealth<17?4:5;
 const alchemy=wealth<10?null:wealth<13?1:wealth<17?2:wealth<20?3:wealth<30?4:5;
 eq(workshopQuality(wealth).quality,normal);
 eq(workshopQuality(wealth,{alchemy:true})?.quality??null,alchemy);
}
eq(occupationalWorkshop({skill:'Fletching',masteryLevel:49,wealth:10}).eligible,false);
eq(occupationalWorkshop({skill:'Fletching',masteryLevel:50,wealth:10}).workshop.quality,3);
eq(VEHICLES_TACK_P122.map(x=>[x.name,x.skill,x.weightLb,x.priceD]),[
 ['Bit & bridle','M',1,12],['Blanket, horse','T',3,36],['Cart, 2-wheel','W',200,84],['Collar, horse','H',15,20],
 ['Harness, horse','H',8,20],['Harness, ox','H',7,20],['Horseshoes, 4','M',2,6],['Pack harness','H',10,24],
 ['Saddle bags, 15 lb','H',3,36],['Saddle, riding','H',10,80],['Saddle, war','H',20,240],
 ['Sled','W',200,80],['Wagon, 4-wheel','W',800,220],['Wheel','W',20,18],
]);
eq(BEASTS_P122.map(x=>[x.maxMasteryBoosts,x.priceD]),[[1,96],[3,144],[4,24],[4,18],[4,12],[3,120],[4,1440],[2,120],
 [3,180],[1,180],[1,240],[2,360],[2,480],[2,540],[3,960],[2,480]]);
const ox={spec:{breed:'bovine',name:'Bovine'}},horse={spec:{breed:'palfrey',name:'Palfrey, cart horse'}};
for(const [vehicleName,team,capacity] of [
 ['Cart, 2-wheel',[ox],2500],['Cart, 2-wheel',[horse],2000],['Sled',[horse],2000],['Sled',[horse,horse],3000],
 ['Wagon, 4-wheel',[ox,ox],8000],['Wagon, 4-wheel',[horse,horse],6400],['Wagon, 4-wheel',[ox,horse],null],
])eq(stableHauling575({vehicleName,team}).capacityLb,capacity);
const libraryTools = Object.fromEntries(CRAFT_ITEMS_TOOLS_P121.map(x=>[x.id,x]));
const wood=TIMED_CRAFT_ITEMS_599.woodworking;
for(const [id,project,libWeight,projectWeight] of [
 ['hmk-p121-003',wood.barrel10,8,30],['hmk-p121-004',wood.barrel50,40,90],
 ['hmk-p121-013',wood.decoratedBox,1,3],['hmk-p121-042',CRAFT_WORK_600.ceramics.liddedJar1qt,2,3],
])eq([libraryTools[id].weightLb,project.weightLb],[libWeight,projectWeight],id);
eq(WATER_WEIGHT_P121.map(([,weight])=>weight),[0.25,1.25,2.5,10,50,100,500]);
console.log(JSON.stringify({status:'PASS',comparisons,sourcePages:[7,51,66,78,91,121,122,147,148,149,150,183,184,185,186]}));

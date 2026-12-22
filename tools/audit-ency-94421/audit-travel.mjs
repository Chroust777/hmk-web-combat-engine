import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=pathToFileURL(resolve(process.argv[2]??'.')+'/');
const trek=await import(new URL('src/integration/hmk-trekking-routine.js',root));
const orient=await import(new URL('src/integration/hmk-trekking-orienteering.js',root));
const wild=await import(new URL('src/integration/hmk-trekking-wilderness-tasks.js',root));
const {TERRAIN,FORAGE_RESULTS}=await import(new URL('src/encyclopedia/reference-tables.js',root));
let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
const terrains=[
 ['paved-road','unpaved-road','rural-track','wilderness-trail','cropland-grassland','mixed-woodland','heath-moor','needleleaf-forest','mixed-forest','dunes','wetlands'],
 ['paved-road','unpaved-road','rural-track','wilderness-trail','cropland-grassland','mixed-woodland','heath-moor','needleleaf-forest','mixed-forest'],
 ['paved-road','unpaved-road','rural-track','wilderness-trail','cold-woodland','alpine-vegetation','needleleaf-forest','ice-snow-rockfield','mixed-forest'],
];
const rates=[
 [[5,10,5,5],[5,9,5,4],[5,9,4,3],[5,8,3,2],[4,6,2,1],[4,6,2,1],[4,6,.5,.5],[4,5,1,.5],[3,4,.5,.5],[3,4,.5,.5],[1,1,null,null]],
 [[4,9,4,4],[4,8,4,3],[4,7,2,1],[4,6,1,.5],[3,5,1,.5],[3,5,1,.5],[3,5,.5,.5],[3,3,.5,null],[2,2,.5,null]],
 [[3,6,3,2],[3,6,2,1],[3,5,1,.5],[3,4,.5,0],[2,4,0,0],[2,4,0,0],[2,2,0,0],[1,2,0,0],[1,1,0,0]],
];
const num=value=>value==='—'?null:Number(String(value).replace(',','.'));
for (const [i,topography] of ['flat','rough','mountain'].entries()) for(const [j,terrain] of terrains[i].entries()){
  const row=trek.trekMovementTableRow({topography,terrain});
  eq([row.foot,row.mount,row.cart,row.wagon],rates[i][j]);
  eq(TERRAIN[i][1][j].slice(1,5).map(num),rates[i][j]);
  const dots=j<2?0:j<4?'rain':j>=9?2:1;
  eq(row.bearingSymbol,dots);
  for(const rain of [true,false])eq(trek.trekBearingRequirement({topography,terrain,continuousPrecipitation:rain}).requiredBearing,dots==='rain'?Number(rain):dots);
}
const opts={topography:'flat',terrain:'cropland-grassland',conveyance:'foot',minutes:60};
eq(trek.trekMovement({...opts,slow:1}).kilometres,2);
eq(trek.trekMovement({...opts,progress:3,slow:1,progressD10:[2,4]}).finalLPW,5);
eq(trek.trekMovement({...opts,loaded:true,slow:1}).leagues,.25);
eq(trek.trekMovement({...opts,doubleTime:true}).leagues,2);
for(const size of [1,9,10,19,20,29,30]) for(const night of [true,false]) for(const familiar of [true,false]){
  const context=orient.createOrienteeringContext({night,partySize:size,familiar,torchlight:night,fullMoon:night,stationaryForaging:true});
  const expected=6-Math.floor(size/10)-Number(night)+Number(familiar)+2;
  const r=orient.adjustedOrienteeringSV({baseSV:6,context});
  eq([r.adjustedSV,r.advantageModes],[expected,Math.max(0,Math.min(5,expected-4))]);
}
for(let n=1;n<=10;n++){
  const h=trek.trekHazards({bearingDeficit:2,directionD10:[1,n],survivalCriticalFailure:true,survivalD10:n});
  eq([h.direction,h.survival],[n<=4?'lost-time':n<=9?'misdirection':'lost',n<=3?'equipment':n<=6?'accident':'complication']);
}
const entries=[
  ['ice-snow-rockfield','spring'],['ice-snow-rockfield','summer'],['needleleaf-forest','spring'],
  ['needleleaf-forest','summer'],['mixed-forest','summer'],['cropland-pasture','autumn'],
];
const expected=[[null,null,null,0,1,1],[null,null,0,0,1,1],[null,0,1,1,1,2],[0,1,1,2,2,3],[1,2,2,3,3,4]];
eq(FORAGE_RESULTS.map(row=>row.slice(1).map(num)),expected);
for (const [column,[habitat,season]] of entries.entries()) for(let roll=1;roll<=10;roll++){
  const value=expected[roll<=2?0:roll<=4?1:roll<=7?2:roll<=9?3:4][column];
  const r=wild.foragingDie({habitat,season,roll,target:'food-water'});
  eq([r.found,r.foodDays,r.waterDays],[value,value??0,value===null?0:Math.max(1,value)]);
}
eq(wild.trackingModifiers({continuousSnow:true,partyTracked:10,night:true,road:'unpaved'}).delta,1);
eq(wild.trackingOutcome(4,{criticalFailure:true}),{adjustedSV:4,spoorStars:0,awarenessNeeded:true,nextWatchBearingOnCF:true,sourcePage:147});
for(const [i,a] of ['lax','normal','alert'].entries())for(const [j,b] of ['lax','normal','alert'].entries())
  eq(wild.trekSurpriseProcedure({party:{effective:a,skills:['Awareness']},foe:b}).kind,['opposed','unopposed','automatic'][Math.abs(i-j)]);
for(const [env,day,night] of [['highway',2,1],['rural',4,1],['wilderness',1,1],['underworld',9,9]]) {
  eq(trek.trekEncounterCheck({environ:env,roll:day}).encounter,true);
  eq(trek.trekEncounterCheck({environ:env,night:true,roll:night,elapsedWildernessNightWatches:1}).encounter,true);
}
eq(trek.trekWeatherReference('winter','subpolar'),{coldTN:7,hotTN:null,precipitationTN:6,nightDelta:-3,sourcePage:144});
eq(trek.trekWeatherReference('summer','warm'),{coldTN:null,hotTN:10,precipitationTN:3,nightDelta:-2,sourcePage:144});
console.log(JSON.stringify({status:'PASS',checks,movementRows:29,pages:[144,145,146,147,148,150]}));

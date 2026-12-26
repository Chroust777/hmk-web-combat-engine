import assert from 'node:assert/strict';
import {fishingConditions, resolveFishingCatch} from '../../src/integration/hmk-fishing-catch-548.js';
import {fishingGearDue} from '../../src/integration/hmk-fishing-cf-gear-538.js';
import {jumpingDistance} from '../../src/integration/hmk-jumping-distance.js';
import {foragingDie, trackingModifiers, trackingOutcome, trekWatchfulness} from '../../src/integration/hmk-trekking-wilderness-tasks.js';
import {episodeEncounterDistance, episodeEncounterSurprise} from '../../src/integration/hmk-episode-travel-detail.js';
import {trekEncounterCheck} from '../../src/integration/hmk-trekking-routine.js';
import {episodeEncounterByMinutes} from '../../src/integration/hmk-time-episodes.js';

const counts = {};
function check(area, actual, expected) {
  assert.deepEqual(actual, expected, area);
  counts[area] = (counts[area] || 0) + 1;
}

// Independent transcription and boundary probes from printed HMK 70–71.
const fishingBands = [[5, 'Poor', 1], [25, 'Fair', 3], [75, 'Average', 5], [95, 'Good', 7], [100, 'Excellent', 9]];
for (let roll = 1; roll <= 100; roll++) {
  const [, condition, baseTN] = fishingBands.find(([end]) => roll <= end);
  for (const penalty of [0, 1, 8, 10]) {
    const actual = fishingConditions(roll, penalty);
    check('Fishing TN', [actual.condition, actual.baseTN, actual.tn], [condition, baseTN, baseTN - penalty]);
  }
}
function catchFor(sv, foodD10, options = {}, level = 'S', secondarySkills = []) {
  return resolveFishingCatch({
    proof: {type:'secondary-mastery-value-test', skills:['Fishing'], actorId:'qa-fisher',
      a:{roll:41, sv, level}, secondarySkills},
    originId:'qa-origin', actorId:'qa-fisher', periodConfirmed:true, baseSVNotPreAdjusted:true,
    conditionsD100:50, foodD10, ...options,
  });
}
const catches = [
  [-3, 0, 0], [0, 0, 0], [1, 0, 2], [2, 0, 2], [3, 0, 4], [4, 0, 4],
  [5, 1, 4], [6, 2, 4], [7, 3, 4], [8, 4, 4], [9, 5, 4], [10, 5, 4], [30, 5, 4],
];
for (const [sv, stars, dice] of catches) {
  for (let hits = 0; hits <= dice; hits++) {
    for (const [technique, offshore, multiplier] of [['line',false,1],['line',true,2],['net',false,2],['net',true,4]]) {
      const actual = catchFor(sv, [...Array(hits).fill(5), ...Array(dice - hits).fill(6)], {technique, offshore});
      const days = ((hits === 4 ? 2 : 1) * stars + hits) * multiplier;
      check('Fishing output', [actual.expectedDice, actual.stars, actual.successes, actual.foodDays,
        actual.totalFishPounds, actual.ediblePounds], [dice, stars, hits, days, days * 6, days * 3]);
    }
  }
}
check('Fishing technique', catchFor(4, [1, 1], {technique:'bare'}, 'S', ['Dexterity']).adjustedSV, 2);
check('Fishing technique', catchFor(4, [1, 1, 1, 1], {technique:'spear'}, 'S', ['Melee']).adjustedSV, 4);
check('Fishing technique', catchFor(4, [1, 1, 1, 1], {saltWater:true}, 'CS').foodDays, 6);
check('Fishing technique', catchFor(4, [1, 1, 1, 1], {saltWater:true}, 'S').foodDays, 4);
check('Fishing technique', catchFor(2, [1, 1], {gmSaturationPenalty:5}).foodDays, 0);
check('Fishing technique', catchFor(2, [3, 4], {conditionsMode:'gm', conditionsD100:null, gmCondition:'Fair'}).foodDays, 1);
check('Fishing CF', catchFor(0, [], {}, 'CF').criticalFailureHandoffRequired, true);
assert.throws(() => catchFor(4, [1,1], {technique:'bare'}), /Dexterity/);
assert.throws(() => catchFor(4, [1,1,1,1], {technique:'spear'}, 'S', ['Agility']), /Melee/);
assert.throws(() => catchFor(3, [1,1]), /4 fyzických/);
for (const level of ['CF','F','S','CS']) {
  check('Fishing CF', fishingGearDue([], {skillTestProof:{type:'critical-followup',skill:'Fishing',activity:'fishing-sv',result:{level}}}), level === 'F');
}

// HMK 77, 160: run-up rounding, Full Move ceiling, shared move and reach.
const jumps = [[0,0,0,5],[0,4.99,0,5],[0,5,0,6],[7,10,0,14],[7,10,17,13],[7,20,0,16],[7,40,0,0]];
for (const [sv, runUp, otherMove, distance] of jumps) {
  check('Jumping horizontal', jumpingDistance({mode:'horizontal',sv,runUp,otherMove,fullMove:20,turnMove:40}).distance,distance);
}
const ceiling = jumpingDistance({mode:'horizontal',sv:7,runUp:25,fullMove:20,turnMove:40});
check('Jumping horizontal', [ceiling.bonus, ceiling.ruleDistance, ceiling.distance], [4,16,15]);
for (const [sv, otherMove, reach] of [[0,0,6],[1,0,6.5],[3,0,7.5],[8,19.5,6.5]]) {
  check('Jumping vertical',jumpingDistance({mode:'vertical',sv,otherMove,fullMove:20,turnMove:20,heightIn:72}).distance,reach);
}
assert.throws(() => jumpingDistance({mode:'horizontal',sv:7,runUp:16,otherMove:15,fullMove:20,turnMove:20}), /přesahují pohyb/);

// HMK 147: independent source cells sampled for each season/habitat and all dice branches.
const fieldSeasons = {
  'alpine-vegetation':'PFPt','cropland-pasture':'FGeP',desert:'Pttt',
  grassland:'PFFP','heath-moor':'PFFP','ice-snow-rockfield':'tPtt',
  'mixed-forest':'FGAP','mixed-cold-woodland':'FAAP','needleleaf-forest':'FAFP',
};
const fieldResults = {t:'-------001',P:'----000112',F:'--00111112',A:'0000111223',G:'1111111223',e:'1111222334'};
for (const [habitat, qualities] of Object.entries(fieldSeasons)) {
  for (const [i, season] of ['spring','summer','autumn','winter'].entries()) {
    for (let roll = 1; roll <= 10; roll++) {
      const mark = fieldResults[qualities[i]][roll - 1];
      const found = mark === '-' ? null : Number(mark);
      const food = foragingDie({habitat,season,roll,target:'food-water'});
      const herbs = foragingDie({habitat,season,roll,target:'herbs',herbName:'Sage'});
      check('Foraging food and water', [food.found,food.foodDays,food.waterDays], [found,found ?? 0,found === null ? 0 : Math.max(1,found)]);
      check('Foraging herbs', [herbs.foodDays,herbs.waterDays,herbs.herbDoses], [0,0,found ?? 0]);
    }
  }
}
assert.throws(() => foragingDie({habitat:'wetlands',season:'spring',roll:1,target:'food-water'}), /biotop/);
for (const [conditions, delta] of [
  [{continuousSnow:true},4],[{continuousRain:true},-1],[{partyTracked:4},0],[{partyTracked:5},1],
  [{partyTracked:9},1],[{partyTracked:10},2],[{alpine:true},-1],[{twilight:true},-1],[{night:true},-3],
  [{road:'unpaved'},-2],[{road:'paved'},-4],[{night:true,continuousSnow:true,road:'paved',partyTracked:14},-1],
]) check('Tracking modifier',trackingModifiers(conditions).delta,delta);
for (const [sv, spoor, awareness] of [[-2,0,false],[2,0,false],[3,0,true],[4,0,true],[5,1,false],
  [6,2,false],[7,3,false],[8,4,false],[9,5,false],[10,5,false],[20,5,false]]) {
  for (const criticalFailure of [false,true]) {
    const result = trackingOutcome(sv,{criticalFailure});
    check('Tracking outcome',[result.spoorStars,result.awarenessNeeded,result.nextWatchBearingOnCF],[spoor,awareness,criticalFailure]);
  }
}

// HMK 150: the printed TN and distance tables are separate from surprise.
for (const [environ, day, nightTN] of [['highway',2,1],['rural',4,1],['wilderness',1,1],['underworld',9,9]]) {
  for (const night of [false,true]) {
    for (let roll = 1; roll <= 10; roll++) {
      const tn = night ? nightTN : day;
      const result = trekEncounterCheck({environ,night,roll,elapsedWildernessNightWatches:1});
      check('Encounter TN',[result.tn,result.encounter],[tn,roll <= tn]);
    }
  }
}
for (const watches of [0,2,4,6]) {
  check('Encounter TN',trekEncounterCheck({environ:'wilderness',night:true,roll:null,elapsedWildernessNightWatches:watches}).checkDue,false);
}
check('Encounter TN',trekEncounterCheck({environ:'highway',roll:null,continuation:true}).checkDue,false);
// The minute variant should recover the printed chance of at least one encounter
// at the reference duration, and combine independent day/night probabilities.
for (const [environ, day, nightTN] of [['highway',.2,.1],['rural',.4,.1],['wilderness',.1,.1],['underworld',.9,.9]]) {
  for (const [night,minutes,expected] of [[false,240,day],[true,environ==='wilderness'?480:240,nightTN]]) {
    const result = episodeEncounterByMinutes({environ,night,minutes,d100:1,d100Sub:1});
    check('Minute Encounter',Number(result.chance.toFixed(8)),expected);
  }
}
const mixedLight = {minutes:480,environ:'wilderness',d100:30,d100Sub:40,lightMinutes:{day:240,night:240}};
check('Minute Encounter',Number(episodeEncounterByMinutes(mixedLight).chance.toFixed(8)),Number((1-.9*Math.sqrt(.9)).toFixed(8)));
const rural = {minutes:120,environ:'rural',d100Sub:50};
check('Minute Encounter',Number(episodeEncounterByMinutes({...rural,d100:50}).chance.toFixed(8)),.22540333);
check('Minute Encounter',episodeEncounterByMinutes({...rural,d100:77}).count,0);
check('Minute Encounter',episodeEncounterByMinutes({...rural,d100:79}).count,1);
const terrainFeet = [
  ['alpine-vegetation',200],['cropland-pasture',250],['dunes',100],['grassland',250],['heath-moor',250],
  ['ice-snow-rockfield',300],['mixed-forest',50],['mixed-woodland',100],['needleleaf-forest',100],['wetlands',150],
  ['cropland-grassland',250],['cold-woodland',100],
];
for (const [terrain, feet] of terrainFeet) {
  for (const [period,moon,divisor] of [['day','dark',1],['twilight','dark',2],['night','bright',4],['night','quarter',10],['night','dark',20]]) {
    for (let d4 = 1; d4 <= 4; d4++) {
      const distance = feet*d4/divisor;
      for (const hearingD10 of terrain.includes('forest') || terrain.includes('woodland') ? [null,1,5,10] : [null]) {
        const result = episodeEncounterDistance({terrain,d4,period,moon,hearingD10});
        check('Encounter distance',[result.sightingFeet,result.hearingFeet],[distance,hearingD10===null?null:distance*hearingD10]);
      }
    }
  }
}
for (const [modes, effective, demoted, skills] of [
  [{lax:1},'lax','lax',['Awareness']],[{},'normal','lax',['Awareness']],
  [{stalking:1},'alert','normal',['Stealth']],[{vigilance:1},'alert','normal',['Awareness']],
]) {
  const ordinary = trekWatchfulness({modes});
  check('Watchfulness',[ordinary.effective,ordinary.skills],[effective,skills]);
  for (const conveyance of ['foot','mount','cart','wagon']) {
    check('Watchfulness',trekWatchfulness({modes,conveyance,drovingAnimals:conveyance==='foot'}).effective,demoted);
  }
}
const levels = ['CF','F','S','CS'];
const witness = {CF:90,F:81,S:41,CS:40};
const modes = {lax:{lax:1},normal:{},alert:{vigilance:1}};
for (const a of Object.keys(modes)) {
  for (const b of Object.keys(modes)) {
    const settings = {partyModes:modes[a],foeWatchfulness:b,requireWitness:true};
    const partyRoll = level => ({partySkill:'Awareness',partyEML:60,partyRoll:witness[level]});
    const foeRoll = level => ({foeSkill:'Awareness',foeEML:70,foeRoll:witness[level]});
    const checkSurprise = (inputs, kind, winner, state) => {
      const result = episodeEncounterSurprise({...settings,...inputs});
      check('Surprise',[result.verified,result.procedure,result.winner,result.alertness],[true,kind,winner,state]);
    };
    if (a === b) {
      for (const [left, l] of levels.entries()) for (const [right, r] of levels.entries()) {
        const winner = left > right && left >= 2 ? 'party' : right > left && right >= 2 ? 'foe' : null;
        const state = winner ? (winner==='party'?'foe':'party')+'-'+(a==='lax'?'unaware':'confused') :
          left === right && left >= 2 ? 'both-aware' : 'both-confused';
        checkSurprise({...partyRoll(l),...foeRoll(r)},'opposed',winner,state);
      }
    } else {
      const winner = a==='alert' || a==='normal' && b==='lax' ? 'party' : 'foe';
      const other = winner === 'party' ? 'foe' : 'party';
      const state = other+'-'+((other==='party'?a:b)==='lax'?'unaware':'confused');
      if (a !== 'normal' && b !== 'normal') checkSurprise({},'automatic',winner,state);
      else for (const [i, level] of levels.entries()) checkSurprise(
        (winner==='party'?partyRoll:foeRoll)(level),'unopposed',i>=2?winner:null,i>=2?state:'both-confused');
    }
  }
}
console.log(JSON.stringify({assertions:Object.values(counts).reduce((a,b)=>a+b,0), expectedRejections:5, counts},null,2));

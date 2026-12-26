import assert from 'node:assert/strict';
import {
  trappingStart93909, trappingWork93909, trappingSVLink93909, trappingResult93908, trappingSecondarySkill,
  validateTrappingJournal93908,
} from '../../src/integration/hmk-trapping-93908.js';
import {
  WILD_FRESH_CARRY_93912, wildSpoilage93912, wildFreshState93912, wildSaltStart93912,
  wildSaltFinish93912, validateWildFreshness93912, assertWildDueBeforeAdvance93912,
} from '../../src/integration/hmk-wild-freshness-93912.js';
import {regionalWind, weatherForecast} from '../../src/integration/hmk-field-craft.js';

const counts = {};
const check = (area, actual, expected) => {
  assert.deepEqual(actual, expected, area);
  counts[area] = (counts[area] ?? 0) + 1;
};
let rejected = 0;
const reject = (operation, message) => {assert.throws(operation,message);rejected++};
const campaignId = 'c', actorId = 'a';
const confirmation = {campaignId,actorId,gmConfirmed:true};
const row = (id, campaignMinute, fields) => ({id,characterId:actorId,calendarCampaignId:campaignId,campaignMinute,...fields});
const testProof = (skill, sv, level, secondarySkills = []) => ({
  type:'secondary-mastery-value-test',actorId,skills:[skill],secondarySkills,
  a:{level,sv,roll:{S:41,CS:40,F:81,CF:85}[level]},
});

// HMK 61–62, 85: 480 minutes of actual work; one eligible secondary; one food-day per star.
const start = row('start',0,{calendarTrappingStart93908:trappingStart93909({...confirmation,minute:0})});
const work = (journal, id, fromMinute, toMinute) => row(id,toMinute,{calendarTrappingWork93909:trappingWork93909({
  ...confirmation,journal,minute:toMinute,startId:'start',fromMinute,toMinute,
})});
const first = work([start],'first',0,200);
reject(()=>trappingSVLink93909({...confirmation,journal:[start,first],minute:480,startId:'start'}),/480 minut/);
reject(()=>work([start,first],'overlap',195,475),/překrývat/);
reject(()=>work([start,first],'too-long',220,501),/přesáhnout 480/);
const second = work([start,first],'second',230,510);
const daysBySV = new Map([[-2,0],[0,0],[3,0],[4,0],[5,1],[6,2],[7,3],[8,4],[9,5],[10,5],[20,5],[21,5]]);
const workJournal = [start,first,second];
const link = trappingSVLink93909({...confirmation,journal:workJournal,minute:510,startId:'start'});
check('Trapping work',[link.workedMinutes,link.completedAtMinute],[480,510]);
for (const level of ['CF','F','S','CS']) {
  for (const secondary of [null,'Woodworking','Metalcraft']) {
    for (const sv of [-2,0,3,4,5,6,7,8,9,20]) {
      const expectedBonus = secondary && (level==='S'||level==='CS') ? 1 : 0;
      const expectedDays = sv + expectedBonus <= 4 ? 0 : daysBySV.get(sv+expectedBonus);
      const proof={...testProof('Survival',sv,level,secondary?[secondary]:[]),trappingSecondaryRule:true};
      const source=row('sv',510,{calendarTrappingSV93908:link,skillTestProof:proof});
      const journal=[...workJournal,source];
      const result=trappingResult93908({journal,campaignId,actorId,minute:510,originId:'sv',secondary:'none',periodConfirmed:true});
      // Original proof already has the EML modifier. Result applies the separate +1 SV once.
      check('Trapping yield',[result.secondary,result.bonus,result.adjustedSV,result.foodDays],
        [secondary??'none',expectedBonus,sv+expectedBonus,expectedDays]);
      const resultRow=row('yield',510,{skillTestProof:result});
      check('Trapping replay',validateTrappingJournal93908([...journal,resultRow]),true);
    }
  }
}
for (const skills of [['Jumping'],['Metalcraft','Woodworking'],['Metalcraft','Metalcraft'],['']]) {
  reject(()=>trappingSecondarySkill(skills),/nejvýše jeden/);
  const proof={...testProof('Survival',5,'S',skills),trappingSecondaryRule:true};
  const source=row('sv',510,{calendarTrappingSV93908:link,skillTestProof:proof});
  reject(()=>validateTrappingJournal93908([...workJournal,source]),/nejvýše jeden/);
}
const old=row('sv',510,{calendarTrappingSV93908:link,skillTestProof:testProof('Survival',5,'S',['Woodworking','Jumping'])});
const oldJournal=[...workJournal,old];
const oldResult=trappingResult93908({journal:oldJournal,campaignId,actorId,minute:510,originId:'sv',periodConfirmed:true});
check('Trapping legacy',[oldResult.bonus,oldResult.foodDays,validateTrappingJournal93908([...oldJournal,row('yield',510,{skillTestProof:oldResult})])],
  [0,1,true]);

// HMK 85: one die per day's portion and +3 days per star after a whole day of salting.
const lot=row('lot',0,{calendarForagingCarry:{format:WILD_FRESH_CARRY_93912,quantity:2.5,totalWeightLb:10}});
const fresh={...confirmation,carryId:'lot'};
check('Freshness schedule',wildFreshState93912([lot],campaignId,'lot',1438).freshnessDue,false);
check('Freshness schedule',assertWildDueBeforeAdvance93912([lot],campaignId,1000,1439),true);
reject(()=>assertWildDueBeforeAdvance93912([lot],campaignId,1000,1440),/denní hod/);
for (const [temperature, max] of [['hot',2],['warm',4],['cool',8],['cold',12]]) {
  for (const [rolls,lost,retained] of [[[1,1,1],2.5,0],[[max,max,1],.5,2],[[1,max,max],1,1.5],[[max,max,max],0,2.5]]) {
    const result=wildSpoilage93912({...fresh,journal:[lot],minute:1439,temperature,rolls});
    check('Spoilage',[result.dieSides,result.spoiledFoodDays,result.retainedFoodDays],[max,lost,retained]);
    const journal=[lot,row('spoil',1439,{calendarCatchSpoilage93912:result})];
    const state=wildFreshState93912(journal,campaignId,'lot',1439);
    check('Spoilage replay',[validateWildFreshness93912(journal),state.physicalRemaining,state.edibleRemaining,state.spoiledRemaining,state.nextDueMinute],
      [true,2.5,retained,lost,retained>0?2879:null]);
  }
  reject(()=>wildSpoilage93912({...fresh,journal:[lot],minute:1439,temperature,rolls:[1,1,max+1]}),/skutečný hod/);
}
reject(()=>wildSpoilage93912({...fresh,journal:[lot],minute:1438,temperature:'warm',rolls:[1,1,1]}),/ještě není splatná/);
reject(()=>wildSpoilage93912({...fresh,journal:[lot],minute:1439,temperature:'warm',rolls:[1,1]}),/každý/);
const salt=wildSaltStart93912({...fresh,journal:[lot],minute:0,saltConfirmed:true});
check('Curing schedule',salt.readyMinute,1440);
const nearly=[lot,row('salting',0,{calendarCatchSaltStart93912:salt})];
const timely=wildSpoilage93912({...fresh,journal:nearly,minute:1439,temperature:'cold',rolls:[12,12,12]});
const ready=[...nearly,row('spoil',1439,{calendarCatchSpoilage93912:timely})];
reject(()=>wildSaltFinish93912({...fresh,journal:nearly,startId:'salting',skillId:'roll',minute:1439}),/neuplynul/);
for (const [sv,interval] of [[-2,1],[4,1],[5,4],[6,7],[7,10],[8,13],[9,16],[18,16]]) {
  for (const skill of ['Survival','Cookery']) {
    const src=row('roll',1440,{skillTestProof:testProof(skill,sv,'S')});
    const result=wildSaltFinish93912({...fresh,journal:[...ready,src],startId:'salting',skillId:'roll',minute:1440});
    check('Curing schedule',[result.intervalDays,result.nextDueMinute],[interval,(interval+1)*1440-1]);
    check('Curing replay',validateWildFreshness93912([...ready,src,row('done',1440,{calendarCatchSaltFinish93912:result})]),true);
  }
}

// HMK 64: explicit source vectors for WF, d12 direction and duration.
const directions=['N','N','NE','SE','SE','S','S','SW','SW','SW','NW','NW'];
const bands=[[1,15,0],[16,55,1],[56,84,2],[85,99,3],[100,100,4]];
for (const [lo,hi,force] of bands)
  for (let forceD100=lo;forceD100<=hi;forceD100++)
    for (const [i,direction] of directions.entries()) {
      const wind=regionalWind({forceD100,directionD12:i+1,duration:[1,3,4]});
      check('Regional wind',[wind.force,wind.direction,wind.hours],[force,direction,8]);
    }
for (const x of [1,2,3,4]) for (const y of [1,2,3,4]) for (const z of [1,2,3,4])
  check('Regional wind duration',regionalWind({forceD100:100,directionD12:12,duration:[x,y,z]}).hours,x+y+z);
reject(()=>regionalWind({forceD100:100,directionD12:13,duration:[1,1,1]}),/d12/);
reject(()=>regionalWind({forceD100:100,directionD12:12,duration:[1,1,5]}),/d4/);
for(const skill of ['Agriculture','Survival','Piloting','Seamanship']){
  const forecast=(d100,fields)=>weatherForecast({skill,roll:{d100,ml:60,penalty:0,origin:'manual'},...fields});
  for (const [roll,level,detail,fields] of [[85,'CF','neznámé',{}],[81,'F','neúplné',{wind:'N'}],
    [41,'S','obecné',{temperature:'Warm',precipitation:'Dry',wind:'N'}]]) {
    const actual=forecast(roll,fields);
    check('Forecast',[actual.sl,actual.detail,actual.watches],[level,detail,1]);
  }
  for(const first of [1,2,3]) for(const second of [1,2,3]){
    const actual=forecast(40,{extension:[first,second],temperature:'Warm',precipitation:'Dry',wind:'N'});
    check('Forecast',[actual.sl,actual.detail,actual.watches],['CS','konkrétní',first+second]);
  }
  reject(()=>forecast(41,{extension:[1,2],temperature:'Warm',precipitation:'Dry',wind:'N'}),/CS/);
  reject(()=>forecast(40,{extension:[1,4],temperature:'Warm',precipitation:'Dry',wind:'N'}),/d3/);
}
console.log(JSON.stringify({assertions:Object.values(counts).reduce((a,b)=>a+b,0),rejected,counts},null,2));

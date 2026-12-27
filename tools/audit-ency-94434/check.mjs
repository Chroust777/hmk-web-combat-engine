import assert from 'node:assert/strict';
import {balanceWidthOutcome,resolveBalanceNerves} from '../../src/integration/hmk-skill-balance-547.js';
import {projectChronicleMovement} from '../../src/integration/hmk-chronicle-movement-556.js';
import {criticalFollowupPlan,criticalFollowupResult,skillFollowupActivities} from '../../src/integration/hmk-skill-critical-activities.js';
import {jumpingDistance} from '../../src/integration/hmk-jumping-distance.js';
import {TRACKING} from '../../src/encyclopedia/reference-tables.js';

let checks=0;
function eq(actual,expected){assert.deepEqual(actual,expected);checks++;}
function reject(fn,message){assert.throws(fn,message);checks++;}
const widths=[['Acrobatics',1,3],['Acrobatics',2,2],['Acrobatics',3,1],
 ['Agility',4,0],['Agility',5,0],['Agility',6,0]];
const starsBySV=[0,0,0,0,0,1,2,3,4,5];
for(const [skill,width,penalty] of widths){
 for(let value=-2;value<=15;value++){
  const result=balanceWidthOutcome(skill,value,width);
  const sv=value-penalty;
  eq(result,{widthPenalty:penalty,adjustedSV:sv,needsWill:[3,4].includes(sv),
   stars:starsBySV[Math.max(0,Math.min(9,sv))]});
 }
 for(const sv of [3,4]){
  const proof={type:'secondary-mastery-value-test',actorId:'a',skills:[skill],a:{sv,roll:41,ml:60}};
  for(const [willRoll, level, move] of [[5,'CS',5],[41,'S',5],[81,'F',0],[90,'CF',0]]){
   const r=resolveBalanceNerves({proof,originId:'balance',actorId:'a',widthInches:width,activityConfirmed:true,
    widthPenaltyConfirmed:skill==='Acrobatics',willML:65,willEML:60,willRoll});
   eq([r.will.level,r.moveStars,r.moveFeetBeforeHalfMoveCap],[level,move/5,move]);
  }
 }
}
for(const [skill,width] of [['Acrobatics',0],['Acrobatics',4],['Agility',3],['Agility',7]]){
 reject(()=>balanceWidthOutcome(skill,8,width),/šířku/);
}
const halfWitnesses=[[35,0,0,0,15],[45,0,0,0,20],[55,10,5,0,20],[45,10,0,4,15],[5,0,0,0,0],[4,0,0,0,0]];
for(const [baseMove,enc,fatigue,impairment,half] of halfWitnesses){
 const movement=projectChronicleMovement({baseMove,load:{encReady:true,modifiedENC:enc},
  fatigue,injury:{ready:true,blocked:false,impairment}});
 eq(movement.half,half);
 eq(Math.min(25,movement.half),half);
}
for(const skill of ['Acrobatics','Agility']){
 const context={acrobaticsContext:skill==='Acrobatics'?'acrobatics-balance':'agility-balance'};
 for(const mainRoll of [95,100]){
  const balance=criticalFollowupPlan(skill,'acro-balance',{level:'CF',roll:mainRoll},context);
  eq(balance.test,'Agility');
  for(const [r,expected] of [[40,'CS'],[41,'S'],[81,'F'],[85,'CF']])
   eq(criticalFollowupResult(balance,r,60).level,expected);
 }
}
for(const [context,cf,f] of [
 ['acrobatics-balance',['acro-balance'],['acro-balance-failure']],
 ['acrobatics-performance',[],[]],
 ['gymnastics',['acro-gymnastics'],['acro-gymnastics-failure']],
]){
 for(const [level,expected] of [['CF',cf],['F',f]])
  eq(skillFollowupActivities('Acrobatics',level,{acrobaticsContext:context}).map(a=>a.id),expected);
}
eq(skillFollowupActivities('Acrobatics','CF').map(a=>a.id),['acro-balance','acro-gymnastics']);
for(const primary of [95,100]){
 const stumble=criticalFollowupPlan('Jumping','jumping-sv',{roll:primary,level:'CF',sv:5});
 eq(stumble.test,'Stumble');
 for(const [die,level] of [[40,'CS'],[41,'S'],[81,'F'],[85,'CF']]){
  const result=criticalFollowupResult(stumble,die,60);
  eq(result.level,level);
  assert.match(result.effect,level==='F'||level==='CF'?/Skok se neprovede/:/původním Jumping SV/);
  checks++;
 }
}
eq(jumpingDistance({mode:'horizontal',sv:7,fullMove:35,turnMove:15,runUp:10}).distance,5);
eq(jumpingDistance({mode:'vertical',sv:5,fullMove:35,turnMove:35,heightIn:72}).distance,8.5);
assert.match(TRACKING.find(row=>row[0]==='CF')[1],/jeden bezplatný Bearing/);checks++;
console.log(JSON.stringify({status:'PASS',checks,sources:[64,77,147,160,161]}));

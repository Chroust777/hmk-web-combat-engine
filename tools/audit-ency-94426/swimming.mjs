import assert from 'node:assert/strict';
import {
  previewSwimmingDanger, swimmingLoadContext, swimmingMinutePlan,
} from '../../src/integration/hmk-skill-environment-consequences.js';

const actor={id:'qa-swimmer',hmk:{attributes:{str:11}}};
const inventory=[];
const wet=(ordinaryRawEML,soakedClothingENC)=>swimmingLoadContext({actor,inventory,ordinaryRawEML,soakedClothingENC});
const context=wet(65,0);
const run=(sv,water='inland',windForce=0)=>previewSwimmingDanger({actor,inventory,water,windForce,
  original:{ml:65,roll:23,sl:2,sv,swimmingTest:context}});
const printedWind={
  inland:[0,-1,-2,-3,-4],
  near:[0,-1,-3,-4,-6],
  mid:[0,-1,-4,-6,-8],
  far:[0,-1,-6,-8,-8],
};
for(const [water,adjustments] of Object.entries(printedWind)){
  for(const [windForce,modifier] of adjustments.entries()){
    assert.equal(run(9,water,windForce).adjustedSV,9+modifier);
  }
}
const printedDistances=[0,80,100,120,140,160,180,200,230,260,300];
for(const [sv,feet] of printedDistances.entries()){
  assert.equal(run(sv).swimFeet,feet);
}
assert.equal(run(-1).sinks,true);
assert.equal(run(0).treads,true);
assert.equal(run(11).swimFeet,300);
assert.equal(wet(20,20).automaticSink,false);
assert.equal(wet(19,20).automaticSink,true);
const slow=run(8,'mid',3);
assert.equal(slow.swimFeet,100);
assert.deepEqual(swimmingMinutePlan(slow,{pace:'slow',previousSlowMinutes:58}),
  {pace:'slow',slowMinutes:59,due:false,feet:50,fullRateFeet:100,base:0});
assert.deepEqual(swimmingMinutePlan(slow,{pace:'slow',previousSlowMinutes:59}),
  {pace:'slow',slowMinutes:0,due:true,feet:50,fullRateFeet:100,base:5});
console.log(JSON.stringify({status:'PASS',windCells:20,distanceRows:printedDistances.length,
  checked:['SV −1/0/11','EML −1/0','slow minute 59/60']}));

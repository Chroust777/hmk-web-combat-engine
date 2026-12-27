import assert from 'node:assert/strict';
import {
  criticalFollowupPlan,
  criticalFollowupResult,
} from '../../src/integration/hmk-skill-critical-activities.js';

let checks=0;
for(let roll=5;roll<=100;roll+=5){
  const plan=criticalFollowupPlan('Fishing','fishing-sv',{roll,level:'CF'});
  assert.equal(plan.test,roll%10===0?'Dexterity':'Agility');
  assert.equal(plan.requiresRoll,true);
  for(const [follow,expected] of [[1,'S'],[5,'CS'],[99,'F'],[100,'CF']]){
    assert.equal(criticalFollowupResult(plan,follow,50).level,expected);
    checks++;
  }
}
assert.equal(criticalFollowupPlan('Fishing','fishing-sv',{roll:100,level:'CF',forcedCF:true}),null);
assert.equal(criticalFollowupPlan('Fishing','fishing-sv',{roll:99,level:'F'}),null);
assert.equal(criticalFollowupPlan('Jumping','jumping-sv',{roll:95,level:'CF'}).test,'Stumble');
console.log(JSON.stringify({status:'PASS',fishingOriginalDice:20,fishingFollowupResults:checks,rejections:2,unchangedJumping:1}));

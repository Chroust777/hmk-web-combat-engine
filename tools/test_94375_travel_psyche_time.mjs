import assert from 'node:assert/strict';
import {projectedCalendarJournal} from '../src/integration/hmk-calendar-campaign-lifecycle.js';

const clock = {campaignId:'test-a', minute:550, strictJournalEvidence:true};
const origin = {
  id:'injury-morale', characterId:'guide', calendarCampaignId:'test-a', campaignMinute:540,
  skillTestProof:{type:'weather-injury-morale', originEventId:'morale-cf'}
};
const plan = {
  id:'recovery-plan', characterId:'guide', campaignMinute:550,
  combatProof:{
    actionKind:'psyche-recovery-schedule', characterId:'guide', startGameDay:1,
    sourceEventIds:['morale-cf']
  }
};

assert.equal(projectedCalendarJournal(clock,[origin,plan])[1],plan);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,calendarCampaignId:'test-a'}])[1].campaignMinute,550);
assert.equal(projectedCalendarJournal({...clock,campaignId:'test-b'},[origin,plan])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,calendarCampaignId:'test-b'}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[{...origin,characterId:'other'},plan])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,campaignMinute:549}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,campaignMinute:551}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,combatProof:{...plan.combatProof,startGameDay:2}}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,combatProof:{...plan.combatProof,sourceEventIds:['morale-cf','other']}}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal(clock,[origin,{...plan,combatProof:{...plan.combatProof,sourceEventIds:'morale-cf'}}])[1].campaignMinute,null);
assert.equal(projectedCalendarJournal({...clock,journalMinuteEvidence:[{id:plan.id,minute:420}]},[origin,plan])[1].campaignMinute,420);
assert.equal(plan.campaignMinute,550);
assert.equal(plan.calendarCampaignId,undefined);
console.log('PASS travel Psyche time projection, 13 checks');

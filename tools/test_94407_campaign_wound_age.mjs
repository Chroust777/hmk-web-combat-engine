import assert from 'node:assert/strict';
import {
 anchorCampaignOrigin, campaignCalendarAgenda, createCampaignCalendar, getCampaignAnchor,
} from '../src/integration/hmk-campaign-calendar.js';
import {
 assertCampaignPortfolioAppendOnly, beginAdditionalCalendar, switchCampaign, syncCampaignMembership,
} from '../src/integration/hmk-calendar-multi-campaign.js';
import {initialCombatState} from '../src/integration/persistent-combat-state.js';
import {removeCalendarSafely} from '../src/integration/hmk-calendar-campaign-lifecycle.js';

const person={id:'guide',name:'QA průvodce',kind:'PC',hmk:{healthState:initialCombatState()}};
const wound={id:'shoulder-s3',location:'sh',side:'left',severity:'S',level:3,aspect:'blunt',bleeding:false,
 nextAdvanceRound:null,healing:{treated:true,healingRate:6,nextHealingDay:5}};
person.hmk.healthState.wounds.push(wound);
person.hmk.injuries=[{...wound,combatRecord:true}];
const clock=(campaignId,day=1,hour=8,minute=0,characterIds=[person.id])=>
 createCampaignCalendar({campaignId,label:campaignId,day,hour,minute,eventId:campaignId+'-init',gmConfirmed:true,characterIds});
const oldAtWound=anchorCampaignOrigin(clock('Původní QA',1,9),{kind:'wound',characterId:person.id,woundId:wound.id,
 eventId:'old-anchor',combatEventId:'past-accident',source:'confirmed-health'});
const old={...oldAtWound,minute:2020,events:[...oldAtWound.events,{id:'time',type:'advance',minute:2020,reason:'Posun QA'}]};
const original={schemaVersion:1,campaignClock:old,characters:[person],inventory:[],items:[],trash:[],journal:[]};
const initial=(doc)=>getCampaignAnchor(doc.campaignClock,'wound',person.id,wound.id);
const healing=(doc,group)=>campaignCalendarAgenda(doc.campaignClock,doc.characters)[group].find(e=>e.kind==='healing');
const fork=beginAdditionalCalendar(original,clock('Nová QA'));
assert.equal(initial(fork).minute,-1000);
assert.equal(initial(fork).forkedFromAnchorEventId,'old-anchor');
assert.equal(healing(fork,'future').minute,6200);
assert.equal(healing(fork,'unknown'),undefined);
assert.deepEqual(fork.campaignClocks[0],old);
assertCampaignPortfolioAppendOnly(original,fork);
const returned=switchCampaign(fork,'Původní QA');
assert.equal(initial(returned).minute,540);
assert.equal(healing(returned,'future').minute,7740);
assert.equal(switchCampaign(returned,'Nová QA').campaignClock.anchors.length,1);

const empty=beginAdditionalCalendar(original,clock('Bez průvodce',1,8,0,[]));
const inactive=beginAdditionalCalendar(empty,clock('Další QA'));
assert.equal(initial(inactive).minute,-1000);
const enrolled=syncCampaignMembership(empty,{...empty.campaignClock,characterIds:[person.id],
 events:[...empty.campaignClock.events,{id:'add-member',type:'membership',minute:480,reason:'GM confirmed'}]});
assert.equal(initial(enrolled).minute,-1000);
assertCampaignPortfolioAppendOnly(empty,enrolled);

const firstUnknown=beginAdditionalCalendar({...original,campaignClock:{...old,anchors:[]}},clock('Bez dokladu'));
assert.equal(initial(firstUnknown),null);
assert.equal(healing(firstUnknown,'unknown').reason,'Chybí potvrzený okamžik začátku');
const differentSourceAge={...empty,campaignClocks:[...empty.campaignClocks,
 {...old,campaignId:'ostatní',minute:old.minute+5,events:[...old.events,{id:'time2',type:'advance',minute:old.minute+5,reason:'Posun QA'}]}],campaignActorBranches:{...empty.campaignActorBranches,
 ostatní:structuredClone(empty.campaignActorBranches['Původní QA'])}};
const ambiguous=beginAdditionalCalendar(differentSourceAge,clock('Nejednoznačná QA'));
assert.equal(initial(ambiguous),null);
const removed=removeCalendarSafely(fork,'deletion-archive');
assert.equal(removed.campaignClock,undefined);
assert.deepEqual(removed.campaignClocks,fork.campaignClocks);
assert.deepEqual(removed.characters,fork.characters);
assert.equal(removed.calendarEvidenceArchives.at(-1).anchors[0].minute,-1000);
console.log('PASS stáří rány v nové kampani i po přidání účastníka, oddělené časové osy, bez odhadu u nejednoznačných případů, archiv při odstranění');
if(process.argv.includes('--browser-fixtures')){
 console.log(JSON.stringify({original,unknown:firstUnknown}));
}

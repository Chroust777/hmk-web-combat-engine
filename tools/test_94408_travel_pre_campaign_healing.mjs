import assert from 'node:assert/strict';
import {
 advanceCampaignCalendar,anchorCampaignOrigin,campaignCalendarAgenda,createCampaignCalendar,
} from '../src/integration/hmk-campaign-calendar.js';
import {beginAdditionalCalendar} from '../src/integration/hmk-calendar-multi-campaign.js';
import {groupConcurrentObligations,mandatoryCalendarWindow} from '../src/integration/hmk-calendar-chronology.js';
import {
 applyConfirmedGrimWoundShock,applyConfirmedInfectionCourse,applyConfirmedInjuryHealing,
} from '../src/integration/hmk-healing-persistence.js';
import {initialCombatState} from '../src/integration/persistent-combat-state.js';

const actor={id:'patient',kind:'PC',name:'QA pacient',hmk:{attributes:{end:12,wil:12},healthState:initialCombatState()}};
const wound={id:'s3-shoulder',location:'sh',severity:'S',level:3,aspect:'blunt',side:'left',bleeding:false,
 nextAdvanceRound:null,healing:{treated:true,healingRate:6,nextHealingDay:5}};
actor.hmk.healthState.wounds.push(wound);
actor.hmk.injuries=[{...wound,combatRecord:true}];
const create=(campaignId)=>createCampaignCalendar({campaignId,label:campaignId,day:1,hour:8,minute:0,
 characterIds:[actor.id],eventId:campaignId+'-init',gmConfirmed:true});
const start=anchorCampaignOrigin(create('source'),{kind:'wound',characterId:actor.id,woundId:wound.id,
 source:'confirmed-health',combatEventId:'injury-proof',eventId:'anchor-proof',gmConfirmed:true});
const previous={...start,minute:8440,events:[...start.events,{id:'time',type:'advance',minute:8440,reason:'Stav QA'}]};
const fixture={schemaVersion:1,characters:[actor],campaignClock:previous,journal:[],inventory:[],items:[],trash:[]};
const doc=beginAdditionalCalendar(fixture,create('target'));
const clock=doc.campaignClock;
const agenda=campaignCalendarAgenda(clock,doc.characters);
const obligation=agenda.due.find(event=>event.kind==='healing');
assert.equal(obligation.minute,-280);
const barrier=mandatoryCalendarWindow({minute:clock.minute,agenda});
assert.equal(barrier.maxAllowed,0);
assert.deepEqual(barrier.first?.woundId,wound.id);
assert.deepEqual(groupConcurrentObligations(agenda.due)[0].items,[obligation]);
assert.throws(()=>advanceCampaignCalendar(clock,{deltaMinutes:1,eventId:'blocked',reason:'QA test',gmConfirmed:true,
 characters:doc.characters}),/Nelze přeskočit povinný termín Injury Healing Roll/);
const originMinute=obligation.minute-5*1440;
const state=doc.characters[0].hmk.healthState;
const input={state,round:1,woundId:wound.id,daySinceInjury:5,endurance:12,will:12,roll:5,gmConfirmed:true};
const historicalEvidence={origin:'QA zápis původního d100',woundOnsetMinute:originMinute,
 dueMinute:obligation.minute,recordedAtMinute:clock.minute,recordedAtDay:5,gmConfirmed:true,noBonusConfirmed:true};
const result=applyConfirmedInjuryHealing({...input,eventId:'healing',historicalEvidence});
assert.equal(result.state.wounds[0].level,1);
assert.equal(result.state.wounds[0].healing.nextHealingDay,10);
for(const evidence of [
 {...historicalEvidence,dueMinute:obligation.minute+1},
 {...historicalEvidence,recordedAtMinute:obligation.minute},
 {...historicalEvidence,noBonusConfirmed:false},
]){
 assert.throws(()=>applyConfirmedInjuryHealing({...input,eventId:'invalid',historicalEvidence:evidence}),/Historický Healing Roll/);
}
const infected=structuredClone(state);
Object.assign(infected.wounds[0].healing,{infected:true,infectionHR:2,nextInfectionDay:5});
const infection=applyConfirmedInfectionCourse({...input,state:infected,eventId:'infection',
 historicalEvidence:{origin:historicalEvidence.origin,onsetMinute:originMinute,dueMinute:obligation.minute,recordedAtMinute:clock.minute}});
assert.equal(infection.state.wounds[0].healing.infectionHR,4);
const grim=structuredClone(state);
Object.assign(grim.wounds[0],{severity:'G',level:4});
Object.assign(grim.wounds[0].healing,{grimWound:true,nextGrimShockDay:5});
const shock=applyConfirmedGrimWoundShock({...input,state:grim,eventId:'grim',locationShock:4,shockML:75,
 originMinute:obligation.minute,historicalEvidence});
assert.equal(shock.state.wounds[0].healing.nextGrimShockDay,6);
console.log('PASS předstartovní Healing blokuje shodně Cestování i Kalendář a zachová původní termín');
if(process.argv.includes('--fixture'))console.log(JSON.stringify(doc));

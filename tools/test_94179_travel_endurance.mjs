import assert from 'node:assert/strict';
import {calculateTimeEpisode,episodeEnduranceRoles,validateTimeEpisodes} from '../src/integration/hmk-time-episodes.js';
import {applyRecordedSpecialOutcome,assertNoSpecialTrekkingOverlap} from '../src/integration/hmk-special-outcome-commit.js';
import {initialCombatState} from '../src/integration/persistent-combat-state.js';
import {airtapTravelUnits} from '../src/integration/hmk-alchemy-airtap.js';

const campaignId='qa',minute=480,minutes=60;
const ids=['walker','drover','driver','rider','passenger'];
const inputs={minute,minutes,doubleTime:true};
const foot={conveyance:'foot',memberIds:ids.slice(0,2),droverId:'drover',animalIds:['mule']};
const roles=episodeEnduranceRoles(foot);
assert.deepEqual(roles,{walker:'walker',drover:'drover'});
const run=(context,roll)=>calculateTimeEpisode({...inputs,conveyance:context.conveyance,
 memberIds:context.memberIds,walkingHandlerIds:context.walkingHandlerIds,enduranceRoles:episodeEnduranceRoles(context),
 enduranceByActor:Object.fromEntries(context.memberIds.map(id=>[id,12])),
 endRollByActor:Object.fromEntries(context.memberIds.map(id=>[id,[roll]]))});
const results=episode=>Object.fromEntries(episode.actors.map(a=>[a.id,[a.sr.tn,a.delta]]));
assert.deepEqual(results(run(foot,7)),{walker:[6,10],drover:[6,5]});
assert.deepEqual(results(run(foot,6)),{walker:[6,5],drover:[6,0]});
const wagon={conveyance:'wagon',memberIds:ids.slice(1),droverId:'driver',walkingHandlerIds:['drover'],
 occupancy:{riders:[{riderId:'rider'}],handlers:[{handlerId:'drover'}]}};
assert.deepEqual(results(run(wagon,7)),{drover:[6,5],driver:[8,0],rider:[8,0],passenger:[6,5]});
assert.deepEqual(results(run(wagon,9)),{drover:[6,5],driver:[8,5],rider:[8,5],passenger:[6,5]});
const episode={...run(foot,7),settings:{guideId:'walker',droverActorId:'drover',stableAnimalIds:['mule']}};
const travelRow={id:'travel',calendarCampaignId:campaignId,campaignMinute:minute,characterId:'walker',calendarTimeEpisode:episode};
assert.doesNotThrow(()=>validateTimeEpisodes([travelRow]));
const changed=structuredClone(travelRow);
changed.calendarTimeEpisode.enduranceRoles.drover='walker';
assert.throws(()=>validateTimeEpisodes([changed]),/role.*Endurance/);
const legacy=calculateTimeEpisode({...inputs,memberIds:['walker'],enduranceByActor:{walker:12},endRollByActor:{walker:[7]}});
assert.doesNotThrow(()=>validateTimeEpisodes([{...travelRow,calendarTimeEpisode:legacy}]));
const drover=episode.actors.find(a=>a.id==='drover');
assert.equal(airtapTravelUnits(drover,{minutes,begin:minute,onFoot:true,role:'drover',airtap:{untilMinute:minute+minutes}}),600);

const finish=minute+minutes;
const source={id:'sr',title:'Double Time',characterId:'drover',calendarCampaignId:campaignId,
 skillTestProof:{type:'special-secondary-roll',actorId:'drover',routineId:'fatigue-double-drover',
  campaignMinute:finish,outcome:{kind:'fatigue',accrual:5}}};
const character={id:'drover',hmk:{healthState:initialCombatState()}};
const document={campaignClock:{minute:finish,campaignId,characterIds:['drover']},characters:[character],
 journal:[source]};
const commit=doc=>applyRecordedSpecialOutcome({document:doc,sourceId:'sr',commitId:'sr-committed',gmConfirmed:true,attestedPeriod:true});
assert.throws(()=>commit({...document,journal:[travelRow,source]}),/už Cestování vyhodnotilo/);
assert.equal(commit({...document,journal:[{...travelRow,calendarCampaignId:'other'},source]}).effect.delta,5);
assert.equal(commit({...document,journal:[{...travelRow,calendarTimeEpisode:{...episode,actors:[episode.actors[0]]}},source]}).effect.delta,5);
assert.equal(commit({...document,journal:[{...travelRow,calendarTimeEpisode:{...episode,startMinute:420,endMinute:480}},source]}).effect.delta,5);
const saved=commit(document).document;
assert.throws(()=>assertNoSpecialTrekkingOverlap(saved.journal,campaignId,episode),/překrývá/);
assert.doesNotThrow(()=>assertNoSpecialTrekkingOverlap(saved.journal,campaignId,{...episode,startMinute:finish,endMinute:finish+minutes}));
assert.doesNotThrow(()=>assertNoSpecialTrekkingOverlap(saved.journal,'other',episode));
assert.equal(character.hmk.healthState.fatigue.weariness,0);
console.log('PASS Trekking roles, legacy receipt, Airtap and overlap in both directions');

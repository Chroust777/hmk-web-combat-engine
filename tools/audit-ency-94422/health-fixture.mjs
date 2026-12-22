import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const root = resolve(process.argv[2]);
const mod = n => import(pathToFileURL(resolve(root,'src/integration',n)));
const {createCampaignCalendar,anchorCampaignOrigin}=await mod('hmk-campaign-calendar.js');
const {initialCombatState}=await mod('persistent-combat-state.js');
const data=JSON.parse(readFileSync(resolve(root,'tools/audit-kuzhai-94417/fixtures/miner.json')));
const actor=data.characters[0];
actor.name='QA pacient';
const wound={id:'qa-blunt',location:'ua',side:'left',severity:'M',level:1,aspect:'blunt',bleeding:false,nextAdvanceRound:null,recordedRound:1};
actor.hmk.healthState=initialCombatState();
actor.hmk.healthState.wounds=[wound];
actor.hmk.injuries=[{...wound,combatRecord:true}];
data.campaignClock=anchorCampaignOrigin(createCampaignCalendar({campaignId:'qa-ency',label:'QA Encyklopedie',day:1,hour:8,minute:0,
 characterIds:[actor.id],eventId:'qa-init',gmConfirmed:true}),{kind:'wound',characterId:actor.id,woundId:wound.id,elapsedMinutes:0,eventId:'qa-injury',gmConfirmed:true});
data.journal=[];
console.log(JSON.stringify(data));

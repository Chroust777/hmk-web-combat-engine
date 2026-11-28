/** HMK 271. Airtap doubles held breath and halves movement fatigue. */
import {activeAdditionalTemporary} from './hmk-alchemy-imbibing.js?v=94.174';
import {trekkingDoubleTimeBase} from './hmk-calendar-expedition.js?v=94.179';
import {campaignKey} from './hmk-calendar-multi-campaign.js';

export function campaignAirtapEvidence(journal,clock,actor,minute=clock?.minute){
 if(!clock?.characterIds?.includes(actor?.id)||actor.hmk?.healthState?.shock==='KIA')return null;
 return airtapEvidence({journal,campaignId:campaignKey(clock),minute,actorId:actor.id,
  auralShockLevels:actor.hmk?.arcane?.auralShockLevels??0});
}

export function airtapMovementFatigue(base,sources,periods=sources.length){
 if(!sources.length)return null;
 return {sources,base,added:Math.round(base*(1-sources.length/(2*periods)))};
}

// A confirmed duration ends at the outcome minute. A sprint uses the live round.
export function airtapPeriodFatigue(journal,clock,actor,base,minutes){
 const end=clock.minute;
 if(minutes===0){
  const source=campaignAirtapEvidence(journal,clock,actor);
  return source?airtapMovementFatigue(base,[source]):null;
 }
 const campaignId=campaignKey(clock);
 if(!journal.some(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<end&&
  row.calendarAlchemyImbibing?.elixirName==='Airtap'&&row.calendarAlchemyImbibing.targetId===actor.id&&
  row.calendarAlchemyImbibing.finalAS>0))return null;
 const sources=[];
 for(let t=Math.max(0,end-minutes);t<end;t++){
  const source=campaignAirtapEvidence(journal,clock,actor,t);
  if(source)sources.push(source);
 }
 return airtapMovementFatigue(base,sources,minutes);
}

export function airtapEvidence({journal,campaignId,minute,actorId,auralShockLevels=0}){
 if(auralShockLevels!==0)return null;
 const sources=activeAdditionalTemporary(journal,campaignId,actorId,minute,'Airtap')
  .filter(source=>source.state.nextDueMinute>minute);
 if(!sources.length)return null;
 const source=sources.reduce((best,dose)=>dose.state.nextDueMinute>best.state.nextDueMinute?dose:best);
 return {useId:source.useId,finishId:source.finishId,fromMinute:minute,untilMinute:source.state.nextDueMinute,sourcePage:271};
}

export function airtapTravelUnits(actor,{minutes,begin,onFoot,role=null,airtap}){
 const dice=actor.hourlyEndSR;
 const rate=(actor.extraFatigue??0)+(actor.duneFatigue??0);
 const protectedMinutes=airtap?Math.max(0,Math.min(minutes,airtap.untilMinute-begin)):0;
 const hourlyBase=trekkingDoubleTimeBase(role,onFoot);
 const base=count=>dice?
  dice.reduce((units,roll,i)=>units+Math.min(60,Math.max(0,count-60*i))*4*
   Math.max(0,hourlyBase-(roll.success?5:0)),0):
  count*(actor.sr?.success?0:5);
 return base(minutes)+minutes*rate-(base(protectedMinutes)+protectedMinutes*rate)/2;
}

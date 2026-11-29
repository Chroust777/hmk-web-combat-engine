import {SL} from '../rules/tests.js';

export const SLEIGHT_OF_HAND_PAGE=77;
export const DISCOURSE_DEBATE_PAGE=68;
export const PERFORMANCE_SKILLS=Object.freeze({Dancing:68,Legerdemain:77,Musician:81,Singing:84});
export const OLFACTORY_SKILLS=Object.freeze(['Alchemy','Brewing','Cookery','Embalming','Herblore','Perfumery']);

export function sleightOfHandOutcome(a,b,{performerSide,comparison}){
 const performer=performerSide==='a'?a:b,observer=performerSide==='a'?b:a;
 const observerSide=performerSide==='a'?'b':'a';
 return {sourcePage:SLEIGHT_OF_HAND_PAGE,performerSide,succeeded:performer.sl>=SL.S,
  noticed:observer.sl<SL.S?false:comparison.tie?null:comparison.winner===observerSide};
}

export function discourseDebateOutcome(a,b,topic){
 return {sourcePage:DISCOURSE_DEBATE_PAGE,topic,svA:a.sv,svB:b.sv,
  winner:a.sv===b.sv?null:a.sv>b.sv?'a':'b',tie:false};
}

export function performanceOutcome(skill,sv,minute){
 return {skill,sv,sourcePage:PERFORMANCE_SKILLS[skill],
  modifier:sv<=0?-20:sv<=2?-10:sv<5?0:Math.min(5,sv-4)*5,startMinute:minute,endMinute:minute+60};
}

export function strongestOlfactoryMastery(masteries){
 return masteries.reduce((best,mastery)=>OLFACTORY_SKILLS.includes(mastery.name)&&mastery.ml>(best?.ml??0)?mastery:best,null);
}

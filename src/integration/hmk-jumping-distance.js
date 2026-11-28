/** HMK v1.2 pp.77,160: the saved Jumping SV and the movement of the same turn. */
export function jumpingDistance({sv,mode,fullMove,turnMove,runUp=0,otherMove=0,heightIn=null}){
 if(!Number.isSafeInteger(sv)||!['horizontal','vertical'].includes(mode))
  throw Error('Chybí původní Jumping SV nebo způsob skoku.');
 if(![fullMove,turnMove,runUp,otherMove].every(n=>Number.isFinite(n)&&n>=0)||fullMove<5||turnMove>2*fullMove)
  throw Error('Postava nemá doložený dostupný pohyb pro tento skok.');
 const remaining=turnMove-otherMove-runUp;
 if(remaining<0)throw Error('Rozběh a ostatní pohyb přesahují pohyb tohoto tahu.');
 if(mode==='horizontal'){
  const bonus=Math.floor(Math.min(runUp,fullMove)/5);
  const reach=Math.max(0,sv+5+bonus);
  return {mode,sv,fullMove,turnMove,runUp,otherMove,remaining,bonus,ruleDistance:reach,distance:Math.min(reach,remaining)};
 }
 if(runUp!==0||!Number.isFinite(heightIn)||heightIn<=0)
  throw Error('Pro svislý dosah doložte výšku postavy v palcích.');
 const rise=Math.max(0,sv/2);
 return {mode,sv,fullMove,turnMove,otherMove,remaining,heightIn,ruleDistance:heightIn/12+rise,
  distance:heightIn/12+Math.min(rise,remaining)};
}

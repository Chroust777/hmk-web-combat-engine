/** HMK 1.2 pp. 33, 61, 73, 80, 92, 414. Market facts and recorded appraisals. */
import {boostedMastery} from './hmk-character-creation.js?v=94.221';
import {effectiveMasteryLevel, indexOf, successLevel, successValue} from '../rules/tests.js';

export const MERCANTILE_EXPERTISES = [
 'Agriculture', 'Animalcraft', 'Brewing', 'Ceramics', 'Fishing', 'Fletching', 'Glassworking',
 'Herblore', 'Hideworking', 'Jewelcraft', 'Lockcraft', 'Masonry', 'Metalcraft', 'Milling',
 'Mineralogy', 'Perfumery', 'Shipwright', 'Textilecraft', 'Timbercraft', 'Weaponcraft', 'Woodworking'
];

export const MERCANTILE_DISTANCES = {
 native: {label:'Domácí říše', penalty:0},
 realm: {label:'Jiná říše ve stejném regionu', penalty:-10},
 adjacent: {label:'Sousední region', penalty:-20},
 distant: {label:'Vzdálený region ve Venârivè', penalty:-40},
 remote: {label:'Mimo Venârivè, v Lýthii', penalty:-60}
};

const integerIn = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
const normalizeMercantileText = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
const keyOf = value => normalizeMercantileText(value).toLocaleLowerCase('cs');

export function mercantileMarket(name, mkt) {
 name = normalizeMercantileText(name);
 if (!name || name.length > 100 || (mkt !== null && !integerIn(mkt, 1, 9)))
  throw Error('Zadejte název trhu a případně MKT 1–9.');
 return {marketKey:keyOf(name), name, mkt};
}

export function mercantileExpertise(name, expertiseML, sb) {
 name = normalizeMercantileText(name);
 if (!name || name.length > 60 || !integerIn(expertiseML, 1, 1000) ||
     (sb !== null && (!integerIn(sb, 1, 100) || expertiseML > sb * 7)))
  throw Error('Zadejte doloženou odbornost a její ML. Při známém SB je strop SB × 7.');
 return {expertiseKey:keyOf(name), name, expertiseML, sb};
}

export function mercantileXPGrant(reference) {
 reference=normalizeMercantileText(reference);
 if(!reference||reference.length>100)throw Error('Zadejte jedinečný název nebo číslo herního sezení.');
 return {reference,key:keyOf(reference),xp:10};
}

export function mercantileXPState(entries) {
 let balance=0,lastGrant=null,used=false;
 for(const row of entries){
  if(row.calendarMercantileXPGrant){
   balance+=row.calendarMercantileXPGrant.xp;
   lastGrant=row;
   used=false;
  }
  const development=row.calendarMercantileExpertise?.development;
  if(development?.method==='xp'){
   balance-=development.cost;
   used=true;
  }
 }
 return {balance,lastGrant,used};
}

export function developMercantileExpertise({name,previous,generalML,sb,sm,method,dp=null,xp=null,minute}) {
 if(!integerIn(sb,1,100)||!integerIn(generalML,1,1000)||sm!==5)
  throw Error('Rozvoj odbornosti vyžaduje doložené Mercantilism SM 5 a jeho SB.');
 let startML=previous?.calendarMercantileExpertise.expertiseML??generalML;
 let result,development;
 if(method==='dp'){
  const {before,spent,bonus}=dp??{};
  if(!integerIn(before,1,1000)||!integerIn(spent,1,1000)||!integerIn(bonus,-100,100)||
     Math.max(0,boostedMastery(sb,5,before).ml+bonus)!==generalML)
   throw Error('Chybí použitelný DP nad SM 5.');
  const after=Math.max(0,boostedMastery(sb,5,before-1).ml+bonus);
  if(!previous)startML=after;
  if(!integerIn(startML,1,sb*7-1))throw Error('Odbornost už dosáhla stropu SB × 7.');
  const boosts=boostedMastery(sb,0,2,startML);
  result=boosts.ml;
  development={method,previousId:previous?.id??null,startML,generalML,sm,
   dp:{before,spent,bonus},generalMLAfter:after,boosts:boosts.increase.map(item=>item.boost)};
 }else if(method==='xp'){
  const cost=Math.max(1,indexOf(generalML));
  if(!xp?.lastGrant||xp.lastGrant.campaignMinute>minute)throw Error('Nejprve zapište příděl XP za sezení.');
  if(xp.used)throw Error('Příděl z tohoto sezení už byl použit na Mercantilism.');
  if(xp.balance<cost)throw Error('Na zlepšení chybí '+(cost-xp.balance)+' XP.');
  if(startML>=sb*7)throw Error('Odbornost už dosáhla stropu SB × 7.');
  result=Math.min(startML+2,sb*7);
  development={method,previousId:previous?.id??null,startML,generalML,sm,grantId:xp.lastGrant.id,cost};
 }else throw Error('Vyberte DP nebo XP.');
 return {...mercantileExpertise(name,result,sb),development};
}

export function mercantileAppraisalContext({generalML, expertise, distance, modifier}) {
 if (!integerIn(generalML, 1, 1000) || !Object.hasOwn(MERCANTILE_DISTANCES, distance) ||
     !Number.isSafeInteger(modifier))
  throw Error('Vyberte obchodní úkol a vztah ke kultuře. Postava musí znát Mercantilism.');
 const testedML = expertise?.expertiseML ?? generalML;
 const culturePenalty = MERCANTILE_DISTANCES[distance].penalty;
 const adjustedML = testedML + culturePenalty;
 return {testedML, culturePenalty, adjustedML, eml:adjustedML < 0 ? null : effectiveMasteryLevel(adjustedML + modifier)};
}

export function mercantileAppraisal({marketId, expertiseId, generalML, distance, modifier,
 task, subject, d100, estimateD, note, market, expertise}) {
 subject = normalizeMercantileText(subject);
 note = normalizeMercantileText(note);
 if (!market || typeof marketId !== 'string' || (expertiseId !== null && !expertise) ||
     !['goods','market','route'].includes(task) || !subject || subject.length > 140 || note.length > 300 || (estimateD!==null&&(task!=='goods'||!Number.isFinite(estimateD)||estimateD<0||estimateD>1e9)))
  throw Error('Doložte trh a oceňované zboží, zjišťovanou informaci nebo trasu.');
 const context = mercantileAppraisalContext({generalML, expertise, distance, modifier});
 if (context.eml === null) throw Error('ML po postihu za cizí kulturu kleslo pod nulu. Hod není možný.');
 const sl = successLevel(d100, context.eml);
 return {marketId, expertiseId, generalML, distance, modifier, task, subject, d100, estimateD, note,
  ...context, level:['CF','F','S','CS'][sl], sv:successValue({ml:context.adjustedML,sl})};
}

const fieldNames = ['calendarMercantileMarket','calendarMercantileExpertise','calendarMercantileAppraisal','calendarMercantileXPGrant'];
export function validateMercantileJournal(journal, characters) {
 const sources = new Map(), latestMarkets = new Map(), latestExpertises = new Map();
 const developmentRows=new Map(), reassignedDP=new Map();
 for (const row of journal) {
  const values = fieldNames.map(field => row[field]);
  if (!values.some(Boolean)) continue;
  const [market,expertise,appraisal,grant] = values;
  if (values.filter(Boolean).length!==1 || !row.id || sources.has(row.id) ||
      !row.characterId || !row.calendarCampaignId || !integerIn(row.campaignMinute, 0, 1e9))
   throw Error('Obchodní záznam vyžaduje kampaň, čas a platnou identitu.');
  const marketKey = data => JSON.stringify([row.calendarCampaignId,data.marketKey]);
  const expertiseKey = data => JSON.stringify([row.calendarCampaignId,row.characterId,data.expertiseKey]);
  const actorScope=JSON.stringify([row.calendarCampaignId,row.characterId]);
  let entries=developmentRows.get(actorScope);
  if(!entries)developmentRows.set(actorScope,entries=[]);
  let expected;
  if (market) {
   expected=mercantileMarket(market.name,market.mkt);
   latestMarkets.set(marketKey(expected),row.id);
  } else if (grant) {
   expected=mercantileXPGrant(grant.reference);
   if(entries.some(entry=>entry.calendarMercantileXPGrant?.key===expected.key))
    throw Error('Toto herní sezení už má příděl XP.');
   entries.push(row);
  } else if (expertise) {
   const previous=sources.get(latestExpertises.get(expertiseKey(expertise)));
   const development=expertise.development;
   if(development){
    if(previous?.campaignMinute>row.campaignMinute)throw Error('Rozvoj předchází předchozí doklad odbornosti.');
    expected=developMercantileExpertise({name:expertise.name,previous,sb:expertise.sb,generalML:development.generalML,
     sm:development.sm,method:development.method,dp:development.dp,xp:mercantileXPState(entries),minute:row.campaignMinute});
    if(development.method==='dp'){
     const spent=(reassignedDP.get(row.characterId)??0)+1;
     if(development.dp.spent!==spent)throw Error('Nesouhlasí počet DP přiřazených odbornosti.');
     reassignedDP.set(row.characterId,spent);
    }
    entries.push(row);
   }else{
    if(previous?.calendarMercantileExpertise.development)throw Error('Rozvinutou odbornost nelze přepsat ručním ML.');
    expected=mercantileExpertise(expertise.name,expertise.expertiseML,expertise.sb);
   }
   latestExpertises.set(expertiseKey(expected),row.id);
  } else {
   const m=sources.get(appraisal.marketId), e=sources.get(appraisal.expertiseId);
   if (!m?.calendarMercantileMarket || m.calendarCampaignId!==row.calendarCampaignId || m.campaignMinute>row.campaignMinute ||
       latestMarkets.get(marketKey(m.calendarMercantileMarket))!==m.id ||
       (appraisal.expertiseId!==null&&(!e?.calendarMercantileExpertise ||
        e.characterId!==row.characterId || e.calendarCampaignId!==row.calendarCampaignId || e.campaignMinute>row.campaignMinute ||
        latestExpertises.get(expertiseKey(e.calendarMercantileExpertise))!==e.id)))
    throw Error('Obchodní hod nemá odpovídající trh nebo odbornost v této kampani.');
   expected=mercantileAppraisal({...appraisal,market:m.calendarMercantileMarket,expertise:e?.calendarMercantileExpertise});
  }
  if (JSON.stringify(expected)!==JSON.stringify(values.find(Boolean)))
   throw Error('Záznam Mercantilism neodpovídá doloženým hodnotám.');
  sources.set(row.id,row);
 }
 for(const actor of characters??[]){
  if((actor.hmk?.advancement?.mercantileExpertiseDP??0)!==(reassignedDP.get(actor.id)??0))
   throw Error('Přidělené DP Mercantilism nesouhlasí s deníkem.');
 }
}

export function assertMercantileAppendOnly(before, after) {
 const saved=new Map(after.filter(row=>fieldNames.some(field=>row[field])).map(row=>[row.id,row]));
 for (const row of before) {
  if (fieldNames.some(field=>row[field])&&JSON.stringify(saved.get(row.id))!==JSON.stringify(row))
   throw Error('Potvrzený obchodní záznam nelze přepsat ani odstranit.');
 }
}

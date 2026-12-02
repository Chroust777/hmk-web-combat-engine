/** HMK 1.2 pp. 33, 61, 73, 80, 92, 414. Market facts and recorded appraisals. */
import {effectiveMasteryLevel, successLevel, successValue} from '../rules/tests.js';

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

const fieldNames = ['calendarMercantileMarket','calendarMercantileExpertise','calendarMercantileAppraisal'];
export function validateMercantileJournal(journal) {
 const sources = new Map(), latestMarkets = new Map(), latestExpertises = new Map();
 for (const row of journal) {
  const values = fieldNames.map(field => row[field]);
  if (!values.some(Boolean)) continue;
  const [market,expertise,appraisal] = values;
  if (values.filter(Boolean).length!==1 || !row.id || sources.has(row.id) ||
      !row.characterId || !row.calendarCampaignId || !integerIn(row.campaignMinute, 0, 1e9))
   throw Error('Obchodní záznam vyžaduje kampaň, čas a platnou identitu.');
  const marketKey = data => JSON.stringify([row.calendarCampaignId,data.marketKey]);
  const expertiseKey = data => JSON.stringify([row.calendarCampaignId,row.characterId,data.expertiseKey]);
  let expected;
  if (market) {
   expected=mercantileMarket(market.name,market.mkt);
   latestMarkets.set(marketKey(expected),row.id);
  } else if (expertise) {
   expected=mercantileExpertise(expertise.name,expertise.expertiseML,expertise.sb);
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
}

export function assertMercantileAppendOnly(before, after) {
 const saved=new Map(after.filter(row=>fieldNames.some(field=>row[field])).map(row=>[row.id,row]));
 for (const row of before) {
  if (fieldNames.some(field=>row[field])&&JSON.stringify(saved.get(row.id))!==JSON.stringify(row))
   throw Error('Potvrzený obchodní záznam nelze přepsat ani odstranit.');
 }
}

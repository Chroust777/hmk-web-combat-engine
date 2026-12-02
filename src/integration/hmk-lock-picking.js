/** HMK 1.2 pp. 7, 78: Lockcraft success test and retry history. */
import {effectiveMasteryLevel, SL, successLevel} from '../rules/tests.js';

const integerIn = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
const cleanLabel = label => String(label ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
const sourceKey = ({lockId, label}) => lockId ? 'inventory:' + lockId : 'scene:' + cleanLabel(label).toLocaleLowerCase('cs');

export function lockPickingStatus(attempts, {lockId, label, complexity, ml, modifier}) {
 const key = sourceKey({lockId, label});
 const related = attempts.filter(attempt => attempt.lockKey === key);
 if (!integerIn(complexity, 1, 9) || !integerIn(ml, 1, 1000) || !Number.isSafeInteger(modifier))
  throw Error('Vyberte složitost 1–9 a postavu s doloženým Lockcraft ML.');
 if (related.some(attempt => attempt.complexity !== complexity))
  throw Error('Složitost tohoto zámku se liší od dříve potvrzené hodnoty.');
 const complicationPenalty = -20 * related.filter(attempt => attempt.level === 'CF').length || 0;
 const adjustedML = ml - complexity * 10 + complicationPenalty;
 return {lockKey: key, complicationPenalty, adjustedML, eml: adjustedML > 0 ? effectiveMasteryLevel(adjustedML + modifier) : null};
}

export function resolveLockPickingRoll(attempts, params) {
 const status = lockPickingStatus(attempts, params);
 if (status.eml === null) throw Error('Upravené Lockcraft ML je 0 nebo méně. Pokus není možný.');
 const sl = successLevel(params.d100, status.eml);
 return {...status, level: ['CF', 'F', 'S', 'CS'][sl], opened: sl >= SL.S};
}

export function resolveLockPicking(attempts, {lockId = null, label, complexity, toolId, ml, modifier, d100, durationDice}) {
 label = cleanLabel(label);
 if (!label || label.length > 100 || (lockId !== null && (typeof lockId !== 'string' || !lockId)) ||
     typeof toolId !== 'string' || !toolId)
  throw Error('Doložte zámek a dostupné paklíče.');
 const result = resolveLockPickingRoll(attempts, {lockId, label, complexity, ml, modifier, d100});
 if (!Array.isArray(durationDice) || durationDice.length !== 3 || !durationDice.every(die => integerIn(die, 1, 6)))
  throw Error('Zadejte tři výsledky d6 pro dobu pokusu.');
 const baseRounds = durationDice.reduce((sum, roll) => sum + roll, 0);
 const rounds = result.level === 'CS' ? Math.round(baseRounds / 2) : baseRounds;
 return {lockId, label, complexity, toolId, ml, modifier, d100, durationDice: [...durationDice],
  ...result, rounds, seconds: rounds * 5};
}

export function validateLockPickingJournal(journal) {
 const histories = new Map(), products = new Map(), ids = new Set();
 for (const row of journal) {
  const product = row.calendarProjectProduct;
  if (product?.complexity) products.set(product.inventoryId, row);
  const attempt = row.calendarLockPicking;
  if (!attempt) continue;
  const {id, characterId, calendarCampaignId, campaignMinute} = row;
  if (!id || ids.has(id) || !characterId || !calendarCampaignId || !integerIn(campaignMinute, 0, 1e9))
   throw Error('Pokus Lockcraft nemá jednoznačnou postavu, kampaň nebo minutu.');
  if (attempt.lockId) {
   const source = products.get(attempt.lockId);
   if (source?.calendarCampaignId !== calendarCampaignId || source.campaignMinute > campaignMinute ||
       source.calendarProjectProduct.complexity !== attempt.complexity)
    throw Error('Pokus Lockcraft neodpovídá doloženému výrobku.');
  }
  const key = JSON.stringify([calendarCampaignId, characterId]);
  const history = histories.get(key) ?? [];
  if (JSON.stringify(resolveLockPicking(history, attempt)) !== JSON.stringify(attempt))
   throw Error('Uložený výsledek Lockcraft neodpovídá hodům a předchozím pokusům.');
  history.push(attempt);
  histories.set(key, history);
  ids.add(id);
 }
}

export function assertLockPickingAppendOnly(before, after) {
 const saved = new Map(after.filter(row => row.calendarLockPicking).map(row => [row.id, row]));
 for (const row of before) {
  if (row.calendarLockPicking && JSON.stringify(saved.get(row.id)) !== JSON.stringify(row))
   throw Error('Potvrzený pokus Lockcraft nelze změnit ani odstranit.');
 }
}

import assert from 'node:assert/strict';
import {calendarEventDestination} from '../src/integration/hmk-calendar-event-routing.js';

const healthKinds=[
 'treatment','concurrent-treatment','healing','infection','grim','frost-amputation',
 'bleeding','blood-loss','blood-shock','shock-followup','weather-shock','injury-morale','injury-mishap',
 'extended-shock','coma','catatonic-reaction','aural-recovery','psyche-choice','psyche-manifestation',
 'psyche-interval','psyche-recovery','possession-interval','possession-recovery',
 'asphyxia','disease','poison','sleep-deprivation','weather-course','weather-skin','weather-onset',
];

for(const kind of healthKinds){
 for(const route of [undefined,'combat','skills','calendar','inventory']){
  assert.equal(calendarEventDestination({kind,route}),'hazards',kind+' / '+route);
 }
}
for(const kind of ['morale-reaction','trek-encounter','malnutrition-course']){
 assert.equal(calendarEventDestination({kind,route:'combat'}),'calendar',kind);
}
for(const kind of ['skill-injury','skill-critical','swimming-aftermath']){
 assert.equal(calendarEventDestination({kind,route:'combat'}),'skills',kind);
}
console.log('PASS health routing, including legacy Combat route metadata and distinct calendar/skill events');

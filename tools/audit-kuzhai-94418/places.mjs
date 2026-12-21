import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const src = pathToFileURL(resolve(process.argv[2], 'src/integration')+'/');
const t = await import(new URL('hmk-creation-tables.js',src));
const e = await import(new URL('hmk-creation-eligibility.js',src));
const regions=t.REGION_D1000.map(([high,region],i)=>({region,low:(t.REGION_D1000[i-1]?.[0]??0)+1,high,
  places:e.eligibleRealms(region,{folk:'Kúzhai'}).map(realm=>({realm,societies:e.eligibleSocietiesForRealm(region,realm,'Kúzhai'),
   language:t.regionNativeLanguageChoices(region,{realm}),community:t.regionHepekeriaCommunityChoices(region,{realm}).concat(t.regionHarnCommunityChoices(region,{realm})),
   trierzi:t.regionTrierzonDialectChoices(region,{realm}),azeri:t.regionAzeriDialectChoices(region,{realm}),
   dialect:t.regionDialectDieRequired(region,{realm}),tribe:t.regionHarnTribeDieRequired(region,{realm})}))}));
console.log(JSON.stringify(regions,null,2));

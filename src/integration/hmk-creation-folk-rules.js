// HMK p.20: Sidhé inherit Sinái's creation rules except for explicit
// differences. Older saved sheets retain the rules under which they were rolled.
export function inheritedFolk(character){
 const h=character?.hmk;
 return h?.folk==='Sidhé'&&h.creation?.values?.elderRules==='p20'?'Sinái':h?.folk;
}

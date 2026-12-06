/** @typedef {import('./hitzbiraCatalogTypes').CatalogPracticeItem} CatalogPracticeItem */
/** @typedef {{item: CatalogPracticeItem, options: [string,string,string,string]}} CatalogChoiceRound */

/** @template T @param {readonly T[]} values @param {()=>number} rng */
function shuffled(values, rng) {
  const copy = [...values];
  for (let i=copy.length-1;i>0;i--) {
    const j=Math.min(i,Math.max(0,Math.floor(rng()*(i+1))));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

/** @param {CatalogPracticeItem} item */
function distractorGroup(item) {
  // For nouns use the same lemma, for auxiliaries the same system and mood.
  return JSON.stringify([item.kind,item.label,item.kind==='declension'?'':item.promptParts[0]]);
}

/**
 * Pure choice generator. Every choice is a recorded source form, not a guessed
 * suffix. Omit questions without three unique, nonaccepted distractors.
 * @param {readonly CatalogPracticeItem[]} pool
 * @param {number} count
 * @param {()=>number} rng
 * @param {(value:string)=>string} normalize
 * @param {(item:CatalogPracticeItem,value:string)=>boolean} accepts
 * @param {((item:CatalogPracticeItem)=>number)|undefined} [priority]
 * @returns {CatalogChoiceRound[]}
 */
export function buildChoiceRounds(pool,count,rng,normalize,accepts,priority) {
  const groups = new Map();
  for (const item of pool) {
    const key=distractorGroup(item);
    const group=groups.get(key)??[];
    group.push(item.answer);
    groups.set(key,group);
  }
  const rounds=[];
  const used=new Set();
  const candidates=shuffled(pool,rng);
  if(priority)candidates.sort((a,b)=>priority(b)-priority(a));
  for (const item of candidates) {
    if (rounds.length>=count) break;
    const prompt=JSON.stringify([item.kind,item.label,item.promptParts]);
    if (used.has(prompt)||!normalize(item.answer)) continue;
    const choices=new Map();
    for (const value of groups.get(distractorGroup(item))??[]) {
      const key=normalize(value);
      if (key&&!accepts(item,value)&&!choices.has(key)) choices.set(key,value);
    }
    if (choices.size<3) continue;
    const wrong=shuffled([...choices.values()],rng).slice(0,3);
    const options=/** @type {[string,string,string,string]} */(shuffled([item.answer,...wrong],rng));
    rounds.push({item,options});
    used.add(prompt);
  }
  return rounds;
}

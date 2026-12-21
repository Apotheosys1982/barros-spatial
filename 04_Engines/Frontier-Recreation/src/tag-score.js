const values = new Map([['rabbit',100], ['squirrel',150], ['bird',200]]);
const bestKey = 'worldshell.tag.best.v1';
const windowSeconds = 10;

// Only the record survives a fresh round. File URLs and private windows may
// deny storage, so a failed read or write leaves the live session intact.
function readBest() {
  try {
    const n = Number(globalThis.localStorage?.getItem(bestKey));
    return Number.isSafeInteger(n) && n >= 0 ? n : 0;
  } catch { return 0; }
}

export function createTagScore() {
  const collection = new Set();
  let points = 0, best = readBest(), combo = 0, remaining = 0;
  let tags = 0, sets = 0, last = null;

  function update(dt) {
    if (!Number.isFinite(dt) || dt <= 0 || !combo) return;
    remaining -= dt;
    // Account for rounding when a ten-second interval is delivered in frames.
    if (remaining < 1e-9) remaining = combo = 0;
  }

  function award({species,pounce=false}) {
    if (!values.has(species)) throw new RangeError('Unknown tag species');
    tags++;
    combo = Math.min(5,combo+1);
    remaining = windowSeconds;
    collection.add(species);
    const set = collection.size === values.size;
    if (set) {
      sets++;
      collection.clear();
    }
    const earned = (values.get(species) + (pounce ? 50 : 0))*combo + (set ? 500 : 0);
    points += earned;
    last = {species,points:earned,pounce:Boolean(pounce),combo,set};
    if (points > best) {
      best = Math.max(points,readBest());
      try { globalThis.localStorage?.setItem(bestKey,String(best)); }
      catch { /* Keep the record in memory for this round. */ }
    }
    return {...last};
  }

  function snapshot() {
    return {points,best,combo,remaining,tags,collection:[...collection],sets,last:last && {...last}};
  }
  return {award,update,snapshot};
}

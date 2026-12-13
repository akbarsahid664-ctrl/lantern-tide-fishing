// Seeded randomness for Lantern Tide: one stream per day, so a seed
// always grows the same lake, the same shadows and the same luck.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => Math.floor(lo + next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    // Weighted choice over [{weight, ...}] rows; returns the row.
    weighted(rows) {
      let total = 0;
      for (const row of rows) total += Math.max(0, row.weight);
      let roll = next() * total;
      for (const row of rows) {
        roll -= Math.max(0, row.weight);
        if (roll <= 0) return row;
      }
      return rows[rows.length - 1];
    },
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 7;
}

// The lake's fish, baits and morning missions for Sunrise Reel.
// Every species has its own colours, pattern, size range and habits:
// where it likes to feed (zone), how deep, and how hard it fights.

export const SPECIES = [
  {
    id: 'bluegill', name: 'Bluegill', body: '#3f7fbf', belly: '#bfe0f2',
    fin: '#2c5d8f', pattern: 'bands', minKg: 0.2, maxKg: 0.9,
    points: 40, coins: 9, fight: 0.55, rarity: 30,
    zones: ['shallows', 'reeds'], depth: [0.05, 0.45],
  },
  {
    id: 'perch', name: 'Sun Perch', body: '#e8a13a', belly: '#ffe3ae',
    fin: '#c46a1e', pattern: 'stripes', minKg: 0.3, maxKg: 1.3,
    points: 55, coins: 12, fight: 0.65, rarity: 26,
    zones: ['shallows', 'open'], depth: [0.1, 0.55],
  },
  {
    id: 'trout', name: 'Rainbow Trout', body: '#7fb069', belly: '#f6d8c3',
    fin: '#4e7d46', pattern: 'rainbow', minKg: 0.6, maxKg: 2.6,
    points: 110, coins: 24, fight: 0.95, rarity: 17,
    zones: ['open', 'deep'], depth: [0.25, 0.7],
  },
  {
    id: 'bass', name: 'Largemouth Bass', body: '#4d7c4d', belly: '#e7efc8',
    fin: '#33542f', pattern: 'lateral', minKg: 0.8, maxKg: 3.8,
    points: 140, coins: 30, fight: 1.1, rarity: 13,
    zones: ['reeds', 'open'], depth: [0.2, 0.65],
  },
  {
    id: 'koi', name: 'Pond Koi', body: '#f4f1e6', belly: '#ffffff',
    fin: '#e4572e', pattern: 'patches', minKg: 0.7, maxKg: 3.2,
    points: 170, coins: 38, fight: 0.85, rarity: 8,
    zones: ['shallows', 'reeds'], depth: [0.05, 0.4],
  },
  {
    id: 'catfish', name: 'Channel Catfish', body: '#5b6b8c', belly: '#c9d4e8',
    fin: '#3d4a66', pattern: 'whiskers', minKg: 1.5, maxKg: 6.5,
    points: 210, coins: 46, fight: 1.25, rarity: 7,
    zones: ['deep', 'open'], depth: [0.6, 1],
  },
  {
    id: 'pike', name: 'Northern Pike', body: '#6a994e', belly: '#eef3c0',
    fin: '#386641', pattern: 'spots', minKg: 1.8, maxKg: 7.5,
    points: 260, coins: 58, fight: 1.45, rarity: 5,
    zones: ['reeds', 'deep'], depth: [0.35, 0.85],
  },
  {
    id: 'goldkoi', name: 'Golden Koi', body: '#f6c453', belly: '#fff3c4',
    fin: '#e08a1e', pattern: 'glow', minKg: 1.0, maxKg: 4.4,
    points: 600, coins: 140, fight: 1.3, rarity: 1.6,
    zones: ['shallows', 'open', 'deep', 'reeds'], depth: [0, 1],
  },
];

export const BAITS = [
  {
    id: 'worm', name: 'Garden Worm', price: 0, biteSpeed: 1,
    rareBoost: 1, blurb: 'Honest and free',
  },
  {
    id: 'shrimp', name: 'River Shrimp', price: 60, biteSpeed: 1.45,
    rareBoost: 1.8, blurb: 'Bites come quicker',
  },
  {
    id: 'lure', name: 'Golden Lure', price: 150, biteSpeed: 1.9,
    rareBoost: 3.2, blurb: 'Big fish cannot resist',
  },
];

export const BAIT_PACK = { count: 5, price: 30 };

export const ZONES = [
  { id: 'shallows', name: 'Shallows', from: 0, to: 0.34 },
  { id: 'open', name: 'Open Water', from: 0.34, to: 0.68 },
  { id: 'deep', name: 'Deep Hole', from: 0.68, to: 1.01 },
];

export function zoneForPower(power) {
  const t = power / 100;
  if (t < 0.34) return 'shallows';
  if (t < 0.68) return 'open';
  return 'deep';
}

export function zoneName(id) {
  if (id === 'reeds') return 'Reed Edge';
  const z = ZONES.find((zone) => zone.id === id);
  return z ? z.name : id;
}

// Weighted pick: zone, depth, bait and time of morning all matter.
// depth01 is 0 at the surface and 1 at the lake bed.
export function pickSpecies(rng, zone, depth01, bait, day01) {
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = sp.rarity;
    if (sp.zones.includes(zone)) w *= 2.6;
    else w *= 0.35;
    const [lo, hi] = sp.depth;
    if (depth01 >= lo && depth01 <= hi) w *= 2.2;
    else w *= 0.3;
    if (sp.rarity <= 8) w *= bait.rareBoost;
    // Golden koi only cruise near the surface in the first light.
    if (sp.id === 'goldkoi') w *= day01 < 0.45 ? 1.6 : 0.45;
    // Catfish wake up as the morning warms.
    if (sp.id === 'catfish') w *= 0.6 + day01;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.35);
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export const MISSIONS = [
  { id: 'first3', text: 'Catch 3 fish', goal: 3, reward: 40, measure: 'count' },
  { id: 'sixkg', text: 'Land 6 kg of fish', goal: 6, reward: 70, measure: 'kg' },
  { id: 'fourspecies', text: 'Meet 4 different species', goal: 4, reward: 90, measure: 'species' },
  { id: 'bigone', text: 'Land a fish over 3 kg', goal: 3, reward: 120, measure: 'best' },
  { id: 'eight', text: 'Catch 8 fish before the bell', goal: 8, reward: 160, measure: 'count' },
];

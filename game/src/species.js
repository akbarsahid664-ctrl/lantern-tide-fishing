// The fish of Lantern Tide. Every species has its own silhouette (body,
// tail, fins, pattern), its own fight temper, and its own opinion about
// where, when and on what it bites. Spots, hours and bait all read this
// table, so a cast is a choice, not a coin flip.

export const SPOTS = [
  {
    id: 'willow', name: 'Willow Shallows', key: '1',
    blurb: 'Reeds and warm mud. Small fish, quick bites.',
    depth: 0.45, sky: ['#ffd9a0', '#ff9d76'], water: ['#2e7f86', '#123f4a'],
    hill: '#5d7a5e', far: '#8aa37e',
  },
  {
    id: 'stone', name: 'Stone Deep', key: '2',
    blurb: 'Cold rock shelves. Big shoulders down there.',
    depth: 0.85, sky: ['#f7c489', '#e2705f'], water: ['#256d7d', '#0b2c3d'],
    hill: '#4c6658', far: '#7d947f',
  },
  {
    id: 'lantern', name: 'Lantern Pier', key: '3',
    blurb: 'Lamp-light on black water. Night things gather.',
    depth: 0.65, sky: ['#f2a56b', '#7d4a63'], water: ['#1d5f73', '#08222f'],
    hill: '#3d554e', far: '#6d8577',
  },
];

export const HOURS = [
  { id: 'dawn', name: 'Dawn', sky: ['#ffe3ae', '#ffb27d'], sun: 0.18, glow: '#ffd98a' },
  { id: 'day', name: 'Midday', sky: ['#bfe6ef', '#7fc4d8'], sun: 0.5, glow: '#fff3c4' },
  { id: 'dusk', name: 'Dusk', sky: ['#ffb26b', '#c85a54'], sun: 0.82, glow: '#ffbe78' },
  { id: 'night', name: 'Night', sky: ['#1d2c52', '#0d1830'], sun: 0.86, glow: '#f4ecd2' },
];

// bait: which baits tempt it (multiplier), spot/hour: affinity weights,
// zone: preferred cast distance 0 near .. 1 far, depth: swim depth 0..1,
// temper: how it fights (surge = how hard it runs, rest = how often it
// gives you a window), shape: how fish-art.js draws it.
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', price: 3, kg: [0.05, 0.2], len: 34,
    colors: ['#b8d8c8', '#5f9c86'], belly: '#eef6e9', pattern: 'stripe', tail: 'fork',
    spot: { willow: 5, stone: 1, lantern: 2 }, hour: { dawn: 3, day: 3, dusk: 2, night: 0.4 },
    bait: { worm: 2, corn: 1.4, grub: 0.6, spinner: 0.2 }, zone: 0.2, depth: 0.3,
    temper: { strength: 0.25, surge: 0.2, rest: 0.8 }, note: 'A silver flicker in the reeds.' },
  { id: 'perch', name: 'Sunperch', price: 8, kg: [0.2, 0.9], len: 62,
    colors: ['#f2b24a', '#d97b2f'], belly: '#ffe9bd', form: 'deep', pattern: 'bars', tail: 'fan',
    spot: { willow: 4, stone: 2, lantern: 1.5 }, hour: { dawn: 3, day: 3.4, dusk: 2, night: 0.3 },
    bait: { worm: 1.8, corn: 2.2, grub: 0.5, spinner: 1.2 }, zone: 0.4, depth: 0.45,
    temper: { strength: 0.45, surge: 0.4, rest: 0.6 }, note: 'Wears the afternoon on its flank.' },
  { id: 'dace', name: 'Silver Dace', price: 7, kg: [0.15, 0.6], len: 56,
    colors: ['#d9e6ea', '#8fb2bd'], belly: '#ffffff', pattern: 'plain', tail: 'fork',
    spot: { willow: 3, stone: 3, lantern: 2 }, hour: { dawn: 3.4, day: 2, dusk: 3, night: 0.8 },
    bait: { worm: 1.6, corn: 1, grub: 1, spinner: 1.6 }, zone: 0.55, depth: 0.35,
    temper: { strength: 0.4, surge: 0.55, rest: 0.55 }, note: 'Fast as a thrown coin.' },
  { id: 'carp', name: 'Glass Carp', price: 16, kg: [0.8, 3.2], len: 96,
    colors: ['#c9a86a', '#8a6a3d'], belly: '#f3e2bc', form: 'round', pattern: 'scales', tail: 'fan',
    spot: { willow: 3.4, stone: 1.6, lantern: 1.2 }, hour: { dawn: 2.4, day: 2.6, dusk: 3, night: 1 },
    bait: { worm: 1.2, corn: 3, grub: 0.4, spinner: 0.3 }, zone: 0.45, depth: 0.8,
    temper: { strength: 0.75, surge: 0.5, rest: 0.5 }, note: 'Old, slow, and heavier than it looks.' },
  { id: 'mudcat', name: 'Mudcat', price: 14, kg: [0.6, 2.6], len: 88,
    colors: ['#6b6f5e', '#3f4438'], belly: '#c9c4a8', form: 'broad', pattern: 'spots', tail: 'round', whiskers: true,
    spot: { willow: 2.6, stone: 2.2, lantern: 2.4 }, hour: { dawn: 1.4, day: 0.8, dusk: 3, night: 3.4 },
    bait: { worm: 2.6, corn: 0.6, grub: 1.8, spinner: 0.4 }, zone: 0.5, depth: 0.92,
    temper: { strength: 0.8, surge: 0.45, rest: 0.45 }, note: 'Tastes the lake floor with its whiskers.' },
  { id: 'bass', name: 'Stone Bass', price: 22, kg: [0.7, 3.8], len: 92,
    colors: ['#7fae7a', '#40663f'], belly: '#e6efc8', pattern: 'stripe', tail: 'fan', jaw: true,
    spot: { willow: 1.2, stone: 4, lantern: 1.4 }, hour: { dawn: 3, day: 1.6, dusk: 3.4, night: 0.8 },
    bait: { worm: 0.8, corn: 0.3, grub: 0.8, spinner: 3 }, zone: 0.65, depth: 0.6,
    temper: { strength: 0.95, surge: 0.8, rest: 0.4 }, note: 'Hits a lure like it owes him money.' },
  { id: 'pike', name: 'Thorn Pike', price: 30, kg: [1.2, 5.5], len: 128,
    colors: ['#9dbb6d', '#55703c'], belly: '#eef0cf', form: 'spear', pattern: 'spots', tail: 'fork', jaw: true, long: true,
    spot: { willow: 1.8, stone: 3, lantern: 1 }, hour: { dawn: 3.2, day: 1.4, dusk: 3.2, night: 0.5 },
    bait: { worm: 0.5, corn: 0.2, grub: 0.6, spinner: 3.4 }, zone: 0.7, depth: 0.5,
    temper: { strength: 1.1, surge: 1, rest: 0.32 }, note: 'A green spear with opinions.' },
  { id: 'koi', name: 'Ember Koi', price: 42, kg: [0.9, 3.4], len: 98,
    colors: ['#f6e8d8', '#e8e0d0'], belly: '#fffaf0', pattern: 'patches', tail: 'veil', patch: '#e85d3d',
    spot: { willow: 1.6, stone: 0.8, lantern: 2.6 }, hour: { dawn: 1.6, day: 1.2, dusk: 3.4, night: 1.6 },
    bait: { worm: 1, corn: 2.4, grub: 1.2, spinner: 0.4 }, zone: 0.5, depth: 0.55,
    temper: { strength: 0.85, surge: 0.6, rest: 0.5 }, note: 'Someone\'s pond treasure, long escaped.' },
  { id: 'gourami', name: 'Bubble Gourami', price: 26, kg: [0.4, 1.6], len: 72,
    colors: ['#7fc4c9', '#3d7f96'], belly: '#dff3f2', pattern: 'bars', tail: 'veil', tall: true,
    spot: { willow: 2.2, stone: 0.7, lantern: 3 }, hour: { dawn: 1.2, day: 1.6, dusk: 2.6, night: 2.4 },
    bait: { worm: 1.4, corn: 1.6, grub: 2, spinner: 0.5 }, zone: 0.35, depth: 0.4,
    temper: { strength: 0.6, surge: 0.5, rest: 0.55 }, note: 'Blows a bubble nest under the lanterns.' },
  { id: 'eel', name: 'Moon Eel', price: 48, kg: [0.8, 3], len: 140,
    colors: ['#a8b8d8', '#5a6d9e'], belly: '#e8ecfa', form: 'eel', pattern: 'plain', tail: 'ribbon', long: true, glow: true,
    spot: { willow: 0.5, stone: 1.6, lantern: 3.6 }, hour: { dawn: 0.3, day: 0.1, dusk: 1.6, night: 4.4 },
    bait: { worm: 1.2, corn: 0.2, grub: 3.4, spinner: 0.6 }, zone: 0.75, depth: 0.85,
    temper: { strength: 1, surge: 0.85, rest: 0.3 }, note: 'Only the lantern light ever sees it whole.' },
  { id: 'tetra', name: 'Lantern Tetra', price: 18, kg: [0.05, 0.25], len: 40,
    colors: ['#ffd166', '#f08c3d'], belly: '#fff3d6', pattern: 'stripe', tail: 'fork', glow: true,
    spot: { willow: 0.8, stone: 0.6, lantern: 4.4 }, hour: { dawn: 0.6, day: 0.4, dusk: 3, night: 4 },
    bait: { worm: 1.2, corn: 0.8, grub: 2.6, spinner: 0.8 }, zone: 0.3, depth: 0.35,
    temper: { strength: 0.3, surge: 0.45, rest: 0.7 }, note: 'A living ember, worth more than its weight.' },
  { id: 'grandfather', name: 'Old Grandfather', price: 160, kg: [6, 14], len: 176,
    colors: ['#8d99a6', '#4c5866'], belly: '#d8dee2', form: 'sturgeon', pattern: 'plates', tail: 'shark', long: true, jaw: true,
    spot: { willow: 0.25, stone: 1.1, lantern: 0.7 }, hour: { dawn: 0.8, day: 0.4, dusk: 1.4, night: 1.8 },
    bait: { worm: 1.4, corn: 0.8, grub: 1.6, spinner: 1.8 }, zone: 0.92, depth: 0.95,
    temper: { strength: 1.5, surge: 1.2, rest: 0.22 }, note: 'The sturgeon the pier is named after. Probably.' },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 1, blurb: 'Honest. Everything nibbles.' },
  { id: 'corn', name: 'Sweet Corn', price: 2, blurb: 'Carp and perch cannot resist.' },
  { id: 'grub', name: 'Glow Grub', price: 4, blurb: 'Shines for night mouths.' },
  { id: 'spinner', name: 'Spinner Lure', price: 6, blurb: 'Flash that angers predators. Reusable.' },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', price: 0, cast: 1, give: 1, blurb: 'Grandfather\'s. It bends, mostly.' },
  { id: 'willow', name: 'Willow Flex', price: 60, cast: 1.18, give: 1.35, blurb: 'Forgives a heavy hand on the reel.' },
  { id: 'carbon', name: 'Carbon Tide', price: 150, cast: 1.38, give: 1.7, blurb: 'Casts to the far shelf, sings under load.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, snap: 100, blurb: 'Snaps if you bully it.' },
  { id: 'silk', name: 'Silk Line', price: 45, snap: 128, blurb: 'Holds through a longer surge.' },
  { id: 'braid', name: 'Moon Braid', price: 110, snap: 160, blurb: 'For fish with a family name.' },
];

// How likely each species is to be the one that finds this cast.
export function biteWeights(spotId, hourId, baitId, zone) {
  return SPECIES.map((fish) => {
    const zoneFit = Math.max(0.12, 1 - Math.abs(fish.zone - zone) * 1.5);
    const weight = (fish.spot[spotId] ?? 0.2)
      * (fish.hour[hourId] ?? 0.2)
      * (fish.bait[baitId] ?? 0.4)
      * zoneFit;
    return { fish, weight };
  });
}

export function speciesById(id) {
  return SPECIES.find((fish) => fish.id === id) ?? SPECIES[0];
}

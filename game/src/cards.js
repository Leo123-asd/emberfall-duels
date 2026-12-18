// Card definitions for Emberfall Duels.
// Four elements in a cycle: Ember > Thorn > Storm > Tide > Ember.
// A card whose element beats the card across from it gains +2 power in the clash.

export const ELEMENTS = {
  ember: { name: 'Ember', color: '#e25822', dark: '#8f2f10', glyph: '▲', beats: 'thorn' },
  thorn: { name: 'Thorn', color: '#4d9e57', dark: '#265c2e', glyph: '◆', beats: 'storm' },
  storm: { name: 'Storm', color: '#8e6cc8', dark: '#543d80', glyph: '✦', beats: 'tide' },
  tide:  { name: 'Tide',  color: '#2e7fc2', dark: '#174a75', glyph: '●', beats: 'ember' },
};

// Creature templates: [name, element, cost, power]
const CREATURES = [
  ['Cinder Imp', 'ember', 1, 2], ['Ash Hound', 'ember', 2, 4],
  ['Magma Golem', 'ember', 3, 6], ['Pyre Phoenix', 'ember', 5, 9],
  ['Sprout Sprite', 'thorn', 1, 2], ['Bramble Wolf', 'thorn', 2, 4],
  ['Elder Treant', 'thorn', 3, 6], ['Thornback Titan', 'thorn', 5, 9],
  ['Spark Moth', 'storm', 1, 2], ['Gale Falcon', 'storm', 2, 4],
  ['Thunder Roc', 'storm', 3, 6], ['Tempest Dragon', 'storm', 5, 9],
  ['Pond Newt', 'tide', 1, 2], ['Reef Serpent', 'tide', 2, 4],
  ['Tidal Leviathan', 'tide', 3, 6], ['Abyss Kraken', 'tide', 5, 9],
];

// Specials cast immediately instead of taking a battle slot.
export const SPECIALS = {
  aegis: { name: 'Aegis Ward', kind: 'special', cost: 2, text: 'Gain 6 shield', color: '#c9a227', glyph: '⬟' },
  mend:  { name: 'Mend',       kind: 'special', cost: 2, text: 'Heal 4 HP',     color: '#d96a8b', glyph: '✚' },
  surge: { name: 'Surge',      kind: 'special', cost: 0, text: '+2 energy now', color: '#3fb8af', glyph: '⚡' },
};

let nextId = 1;

/** Build one shuffled 24-card deck: 18 creatures + 6 specials. */
export function buildDeck(rng) {
  const deck = [];
  for (const [name, element, cost, power] of CREATURES) {
    deck.push({ id: nextId++, kind: 'creature', name, element, cost, power });
  }
  // Two extra cheap creatures so early rounds always have plays.
  deck.push({ id: nextId++, kind: 'creature', name: 'Cinder Imp', element: 'ember', cost: 1, power: 2 });
  deck.push({ id: nextId++, kind: 'creature', name: 'Pond Newt', element: 'tide', cost: 1, power: 2 });
  for (const key of ['aegis', 'aegis', 'mend', 'mend', 'surge', 'surge']) {
    deck.push({ id: nextId++, special: key, ...SPECIALS[key] });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Effective clash power of `card` facing `foe` (element advantage +2). */
export function clashPower(card, foe) {
  if (!card) return 0;
  let power = card.power;
  if (foe && ELEMENTS[card.element].beats === foe.element) power += 2;
  return power;
}

export function cardColor(card) {
  return card.kind === 'special' ? card.color : ELEMENTS[card.element].color;
}

export function cardGlyph(card) {
  return card.kind === 'special' ? card.glyph : ELEMENTS[card.element].glyph;
}

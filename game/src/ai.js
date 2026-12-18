// The Pyre Warden: proud and fallible. It counters your elements when it
// can, heals when hurt and shields against a big board — but about a third
// of its plays are merely decent, so a good read beats it.

import { ELEMENTS, clashPower } from './cards.js';
import { freeSlot, playCard } from './state.js';

/** Score a candidate play for the Warden given the player's board. */
function scorePlay(state, card) {
  const { player, warden } = state;
  if (card.kind === 'special') {
    if (card.special === 'mend') return warden.hp <= 14 ? 7 : 1;
    if (card.special === 'aegis') {
      const incoming = player.board.reduce((sum, c) => sum + (c ? c.power : 0), 0);
      return incoming >= 8 ? 6 : 2;
    }
    return 5; // surge: always fine, funds another creature
  }
  const slot = freeSlot(warden);
  const foe = player.board[slot];
  let score = card.power - card.cost * 0.6;
  if (foe && ELEMENTS[card.element].beats === foe.element) score += 3.5;
  if (foe && ELEMENTS[foe.element].beats === card.element) score -= 2.5;
  if (!foe) score += 1.5; // unopposed cards strike HP directly
  if (foe && clashPower(card, foe) > clashPower(foe, card)) score += 2;
  return score;
}

/** Play the Warden's whole turn, one card at a time. Returns its plays. */
export function wardenTurn(state, rng) {
  const plays = [];
  const { warden } = state;
  for (let guard = 0; guard < 12; guard++) {
    const options = warden.hand
      .map((card, index) => ({ card, index, score: scorePlay(state, card) }))
      .filter((o) => o.card.cost <= warden.energy)
      .filter((o) => o.card.kind === 'special' || freeSlot(warden) !== -1)
      .sort((a, b) => b.score - a.score);
    if (options.length === 0) break;
    // Pride: a third of the time it takes the second-best line.
    const pick = options.length > 1 && rng() < 0.34 ? options[1] : options[0];
    if (pick.score < 0.5 && warden.energy < 8) break; // saves energy for later
    if (playCard(state, warden, pick.index) !== null) break;
    plays.push(pick.card.name);
  }
  return plays;
}

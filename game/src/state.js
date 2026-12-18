// Match state and turn rules for Emberfall Duels.
// Both hands are face-up: every play is a read on cards you can see.

import { buildDeck, clashPower } from './cards.js';

export const MAX_HP = 30;
export const HAND_SIZE = 5;
export const SLOTS = 3;

function makeDuelist(name, deck) {
  return {
    name, deck, hand: [], board: [null, null, null],
    hp: MAX_HP, shield: 0, energy: 0, maxEnergy: 3,
  };
}

export function newMatch(rng) {
  const player = makeDuelist('You', buildDeck(rng));
  const warden = makeDuelist('Pyre Warden', buildDeck(rng));
  const state = {
    player, warden, round: 0, phase: 'title',
    log: [], winner: null, clashMarks: [],
  };
  drawUp(player); drawUp(warden);
  return state;
}

function drawUp(duelist) {
  while (duelist.hand.length < HAND_SIZE && duelist.deck.length > 0) {
    duelist.hand.push(duelist.deck.pop());
  }
}

/** Start a round: energy grows 3→8, player gets +1 for moving first. */
export function startRound(state) {
  state.round += 1;
  for (const d of [state.player, state.warden]) {
    d.maxEnergy = Math.min(8, 2 + state.round);
    d.energy = d.maxEnergy;
    d.board = [null, null, null];
  }
  state.player.energy += 1;
  state.clashMarks = [];
  state.phase = 'play';
  state.log = [`Round ${state.round} — play cards, then END TURN.`];
}

export function freeSlot(duelist) {
  return duelist.board.indexOf(null);
}

/** Play a card from hand. Returns an error string, or null on success. */
export function playCard(state, duelist, handIndex) {
  const card = duelist.hand[handIndex];
  if (!card) return 'No such card';
  if (card.cost > duelist.energy) return 'Not enough energy';
  if (card.kind === 'creature' && freeSlot(duelist) === -1) return 'All slots full';
  duelist.hand.splice(handIndex, 1);
  duelist.energy -= card.cost;
  if (card.kind === 'creature') {
    duelist.board[freeSlot(duelist)] = card;
  } else if (card.special === 'aegis') {
    duelist.shield += 6;
  } else if (card.special === 'mend') {
    duelist.hp = Math.min(MAX_HP, duelist.hp + 4);
  } else if (card.special === 'surge') {
    duelist.energy += 2;
  }
  return null;
}

/** Take a played creature back into hand, refunding its cost. */
export function recallCard(duelist, slot) {
  const card = duelist.board[slot];
  if (!card) return;
  duelist.board[slot] = null;
  duelist.energy += card.cost;
  duelist.hand.push(card);
}

function wound(duelist, amount) {
  const absorbed = Math.min(duelist.shield, amount);
  duelist.shield -= absorbed;
  duelist.hp -= amount - absorbed;
  return amount - absorbed;
}

/** Resolve the three slot clashes; returns human-readable results. */
export function resolveClash(state) {
  const results = [];
  state.clashMarks = [];
  for (let slot = 0; slot < SLOTS; slot++) {
    const mine = state.player.board[slot];
    const theirs = state.warden.board[slot];
    const myPower = clashPower(mine, theirs);
    const theirPower = clashPower(theirs, mine);
    let mark = { slot, myPower, theirPower, text: '' };
    if (myPower > theirPower) {
      const dealt = wound(state.warden, myPower - theirPower);
      mark.text = `-${dealt} HP`;
      results.push(`Slot ${slot + 1}: ${mine.name} wins ${myPower}–${theirPower}, Warden takes ${dealt}.`);
    } else if (theirPower > myPower) {
      const dealt = wound(state.player, theirPower - myPower);
      mark.text = `-${dealt} HP`;
      results.push(`Slot ${slot + 1}: ${theirs.name} wins ${theirPower}–${myPower}, you take ${dealt}.`);
    } else if (mine || theirs) {
      mark.text = 'draw';
      results.push(`Slot ${slot + 1}: ${myPower}–${theirPower}, honours even.`);
    }
    state.clashMarks.push(mark);
  }
  return results;
}

/** After the clash: check for a winner, refill hands, advance. */
export function finishRound(state) {
  if (state.warden.hp <= 0 && state.player.hp <= 0) state.winner = 'draw';
  else if (state.warden.hp <= 0) state.winner = 'player';
  else if (state.player.hp <= 0) state.winner = 'warden';
  if (state.winner) {
    state.phase = state.winner === 'player' ? 'won' : 'lost';
    return;
  }
  drawUp(state.player); drawUp(state.warden);
  if (state.player.hand.length === 0 && state.warden.hand.length === 0) {
    state.winner = state.player.hp >= state.warden.hp ? 'player' : 'warden';
    state.phase = state.winner === 'player' ? 'won' : 'lost';
    return;
  }
  startRound(state);
}

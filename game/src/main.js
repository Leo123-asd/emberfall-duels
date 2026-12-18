// Emberfall Duels — entry point: input, turn flow, screenshot poses.

import { newMatch, startRound, playCard, recallCard, resolveClash, finishRound } from './state.js';
import { wardenTurn } from './ai.js';
import { drawGame, drawTitle, drawEnd, layout, W, H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

// Seeded RNG so screenshot poses (and curious players) can reproduce a deal.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const rng = mulberry32(seed);

let state = newMatch(rng);
const ui = { hover: -1, message: '' };
let busy = false;

function render() {
  if (state.phase === 'title') drawTitle(ctx);
  else if (state.phase === 'won' || state.phase === 'lost') drawEnd(ctx, state);
  else drawGame(ctx, state, ui);
}

function beginMatch() {
  state = newMatch(rng);
  startRound(state);
  ui.message = '';
  sfx.click();
  render();
}

function tryPlay(index) {
  if (state.phase !== 'play' || busy) return;
  const card = state.player.hand[index];
  const error = playCard(state, state.player, index);
  if (error) {
    ui.message = error + '.';
    sfx.hurt();
  } else {
    ui.message = card.kind === 'special' ? `${card.name}: ${card.text}.` : `${card.name} takes the field.`;
    if (card.kind === 'special') sfx.special(); else sfx.play();
  }
  render();
}

function endTurn() {
  if (state.phase !== 'play' || busy) return;
  busy = true;
  const plays = wardenTurn(state, rng);
  ui.message = plays.length ? `Warden plays ${plays.join(', ')}.` : 'Warden holds its cards.';
  sfx.play();
  render();
  setTimeout(() => {
    const results = resolveClash(state);
    ui.message = results.at(-1) || 'No clash this round.';
    sfx.clash();
    render();
    setTimeout(() => {
      finishRound(state);
      busy = false;
      if (state.phase === 'won') sfx.win();
      if (state.phase === 'lost') sfx.lose();
      render();
    }, 1100);
  }, 900);
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
         point.y >= rect.y && point.y <= rect.y + rect.h;
}

canvas.addEventListener('mousemove', (event) => {
  const point = toCanvas(event);
  ui.hover = -1;
  if (state.phase === 'play') {
    state.player.hand.forEach((_, i) => {
      if (inside(point, layout.playerHand(i, state.player.hand.length))) ui.hover = i;
    });
  }
  canvas.style.cursor = ui.hover >= 0 ? 'pointer' : 'default';
  render();
});

canvas.addEventListener('click', (event) => {
  const point = toCanvas(event);
  if (state.phase === 'title' && inside(point, layout.playButton)) return beginMatch();
  if ((state.phase === 'won' || state.phase === 'lost') && inside(point, layout.againButton)) {
    return beginMatch();
  }
  if (state.phase !== 'play' || busy) return;
  if (inside(point, layout.endTurn)) return endTurn();
  for (let slot = 0; slot < 3; slot++) {
    if (state.player.board[slot] && inside(point, layout.playerSlot(slot))) {
      recallCard(state.player, slot);
      ui.message = 'Card recalled, energy refunded.';
      sfx.recall();
      return render();
    }
  }
  state.player.hand.forEach((_, i) => {
    if (inside(point, layout.playerHand(i, state.player.hand.length))) tryPlay(i);
  });
});

window.addEventListener('keydown', (event) => {
  if (state.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) return beginMatch();
  if ((state.phase === 'won' || state.phase === 'lost') && event.key === 'Enter') return beginMatch();
  if (event.key === 'Enter') return endTurn();
  const index = Number(event.key) - 1;
  if (index >= 0 && index < state.player.hand.length) tryPlay(index);
});

// Screenshot poses: ?shot=title|table|win|loss&seed=N renders a fixed scene.
function pose(name) {
  if (name === 'title') { state.phase = 'title'; return render(); }
  beginMatch();
  // Round 3 tableau: both sides have cards down and a clash just resolved.
  state.round = 3;
  state.player.hp = 22; state.warden.hp = 17;
  state.player.shield = 4;
  state.player.energy = 3; state.warden.energy = 2;
  const take = (duelist, kind) => {
    let i = duelist.hand.findIndex((c) => c.kind === kind);
    if (i >= 0) return duelist.hand.splice(i, 1)[0];
    i = duelist.deck.findIndex((c) => c.kind === kind);
    return duelist.deck.splice(i, 1)[0];
  };
  state.player.board = [take(state.player, 'creature'), take(state.player, 'creature'), null];
  state.warden.board = [take(state.warden, 'creature'), take(state.warden, 'creature'), take(state.warden, 'creature')];
  state.clashMarks = [
    { slot: 0, myPower: 8, theirPower: 4, text: '-4 HP' },
    { slot: 1, myPower: 3, theirPower: 6, text: '-3 HP' },
    { slot: 2, myPower: 0, theirPower: 5, text: '-5 HP' },
  ];
  ui.message = 'Slot 3: unopposed — Warden strikes for 5. Your move.';
  if (name === 'win') {
    state.warden.hp = 0; state.player.hp = 14; state.phase = 'won';
  } else if (name === 'loss') {
    state.player.hp = 0; state.warden.hp = 9; state.phase = 'lost';
  }
  render();
}

const shot = params.get('shot');
if (shot) pose(shot);
else render();

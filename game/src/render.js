// Canvas rendering: felt table, face-up hands, clash slots, title/end screens.

import { ELEMENTS, cardColor, cardGlyph, clashPower } from './cards.js';
import { MAX_HP } from './state.js';

export const W = 1280;
export const H = 720;

const CARD_W = 118;
const CARD_H = 132;

// Layout shared with input handling (main.js hit-tests these rectangles).
export const layout = {
  wardenHand: (i, n) => ({ x: 640 - (n * 128) / 2 + i * 128, y: 48, w: CARD_W, h: CARD_H }),
  playerHand: (i, n) => ({ x: 640 - (n * 128) / 2 + i * 128, y: 482, w: CARD_W, h: CARD_H }),
  wardenSlot: (i) => ({ x: 430 + i * 150, y: 190, w: CARD_W, h: 118 }),
  playerSlot: (i) => ({ x: 430 + i * 150, y: 330, w: CARD_W, h: 118 }),
  endTurn: { x: 1052, y: 300, w: 190, h: 62 },
  playButton: { x: 490, y: 470, w: 300, h: 72 },
  againButton: { x: 490, y: 500, w: 300, h: 72 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTable(ctx) {
  const grad = ctx.createRadialGradient(640, 360, 120, 640, 360, 760);
  grad.addColorStop(0, '#2e5d4b');
  grad.addColorStop(1, '#17382c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,215,140,0.25)';
  ctx.lineWidth = 3;
  roundRect(ctx, 26, 26, W - 52, H - 52, 36);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.ellipse(640, 363, 330, 128, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCard(ctx, card, rect, opts = {}) {
  const { x, y, w, h } = rect;
  const color = cardColor(card);
  ctx.save();
  if (opts.lift) ctx.translate(0, -14);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // Element band with glyph — suits told apart by colour and shape.
  roundRect(ctx, x, y, w, 38, 12);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillRect(x, y + 27, w, 11);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(cardGlyph(card), x + w / 2, y + 29);
  // Cost gem.
  ctx.beginPath();
  ctx.arc(x + 17, y + 17, 14, 0, Math.PI * 2);
  ctx.fillStyle = opts.unaffordable ? '#b03a2e' : '#2456a6';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(String(card.cost), x + 17, y + 23);
  // Name, wrapped to two lines.
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 15px Georgia, serif';
  const words = card.name.split(' ');
  const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : words;
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 60 + i * 17));
  if (card.kind === 'creature') {
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = color;
    ctx.fillText(ELEMENTS[card.element].name, x + w / 2, y + h - 42);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#2b2118';
    ctx.fillText(`⚔ ${card.power}`, x + w / 2, y + h - 10);
  } else {
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#5a4a35';
    const parts = card.text.split(' ');
    ctx.fillText(parts.slice(0, 2).join(' '), x + w / 2, y + h - 38);
    ctx.fillText(parts.slice(2).join(' '), x + w / 2, y + h - 18);
  }
  if (opts.unaffordable) {
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = 'rgba(40,30,20,0.45)';
    ctx.fill();
  }
  if (opts.highlight) {
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 14);
    ctx.strokeStyle = '#ffd479';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSlot(ctx, rect, card, foe, label) {
  const { x, y, w, h } = rect;
  roundRect(ctx, x, y, w, h, 12);
  ctx.strokeStyle = 'rgba(255,215,140,0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (card) {
    drawCard(ctx, card, { x, y: y - 7, w, h: CARD_H });
    const bonus = clashPower(card, foe) - card.power;
    if (bonus > 0) {
      ctx.beginPath();
      ctx.arc(x + w - 6, y - 2, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#c9a227';
      ctx.fill();
      ctx.fillStyle = '#2b2118';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`+${bonus}`, x + w - 6, y + 3);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 5);
  }
}

function drawDuelistPanel(ctx, duelist, x, y, isPlayer) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(isPlayer ? 'YOU' : 'PYRE WARDEN', x, y);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = duelist.hp <= 8 ? '#ff8a75' : '#fff';
  ctx.fillText(`♥ ${Math.max(0, duelist.hp)} / ${MAX_HP}`, x, y + 38);
  // HP bar.
  roundRect(ctx, x, y + 50, 210, 14, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  roundRect(ctx, x, y + 50, 210 * Math.max(0, duelist.hp) / MAX_HP, 14, 7);
  ctx.fillStyle = duelist.hp <= 8 ? '#e25822' : '#57b26a';
  ctx.fill();
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#bfe3ff';
  ctx.fillText(`⚡ Energy ${duelist.energy}`, x, y + 92);
  if (duelist.shield > 0) {
    ctx.fillStyle = '#ffd479';
    ctx.fillText(`⬟ Shield ${duelist.shield}`, x, y + 120);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Deck ${duelist.deck.length}`, x, y + (duelist.shield > 0 ? 146 : 120));
}

function drawButton(ctx, rect, label, color = '#c9a227') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 10);
}

function drawElementLegend(ctx) {
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Element cycle (+2 power):', 44, 286);
  const order = ['ember', 'thorn', 'storm', 'tide', 'ember'];
  order.forEach((key, i) => {
    const el = ELEMENTS[key];
    ctx.fillStyle = el.color;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`${el.glyph} ${el.name}`, 44, 314 + i * 24);
    if (i < 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('beats ↓', 150, 314 + i * 24);
    }
  });
}

export function drawGame(ctx, state, ui) {
  drawTable(ctx);
  const { player, warden } = state;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`EMBERFALL DUELS — Round ${state.round}`, 640, 38);

  drawDuelistPanel(ctx, warden, 44, 76, false);
  drawDuelistPanel(ctx, player, 44, 512, true);
  drawElementLegend(ctx);

  // Opponent's face-up hand.
  warden.hand.forEach((card, i) => {
    drawCard(ctx, card, layout.wardenHand(i, warden.hand.length),
      { unaffordable: card.cost > warden.energy });
  });
  // Battle slots.
  for (let slot = 0; slot < 3; slot++) {
    drawSlot(ctx, layout.wardenSlot(slot), warden.board[slot], player.board[slot], 'Warden slot');
    drawSlot(ctx, layout.playerSlot(slot), player.board[slot], warden.board[slot], 'Your slot');
  }
  // Clash results between the rows.
  ctx.font = 'bold 16px Georgia, serif';
  for (const mark of state.clashMarks) {
    if (!mark.text) continue;
    const label = `${mark.myPower} vs ${mark.theirPower}  ${mark.text}`;
    const cx = 489 + mark.slot * 150;
    roundRect(ctx, cx - 68, 306, 136, 26, 13);
    ctx.fillStyle = 'rgba(20,14,8,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#ffd479';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd479';
    ctx.fillText(label, cx, 324);
  }
  // Player hand.
  player.hand.forEach((card, i) => {
    drawCard(ctx, card, layout.playerHand(i, player.hand.length), {
      unaffordable: card.cost > player.energy,
      lift: ui.hover === i,
      highlight: ui.hover === i,
    });
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(String(i + 1), layout.playerHand(i, player.hand.length).x + CARD_W / 2, 634);
  });

  if (state.phase === 'play') drawButton(ctx, layout.endTurn, 'END TURN ⏎');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  const message = ui.message || state.log.at(-1) || '';
  ctx.fillText(message, 640, 468);
}

export function drawTitle(ctx) {
  drawTable(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd479';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('EMBERFALL', 640, 190);
  ctx.fillText('DUELS', 640, 278);
  ctx.fillStyle = '#fff';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('An open-information elemental card duel against the Pyre Warden.', 640, 336);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('Both hands face-up. Play creatures into three slots, cast specials,', 640, 380);
  ctx.fillText('then paired slots clash — winning element gains +2, margin wounds the loser.', 640, 410);
  ctx.fillText('30 HP each. First to fall loses. Click cards or press 1–5, Enter ends turn.', 640, 440);
  const order = ['ember', 'thorn', 'storm', 'tide'];
  order.forEach((key, i) => {
    const el = ELEMENTS[key];
    ctx.fillStyle = el.color;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(`${el.glyph} ${el.name}`, 370 + i * 180, 612);
  });
  drawButton(ctx, layout.playButton, '▶  PLAY');
}

export function drawEnd(ctx, state) {
  drawGame(ctx, state, { hover: -1, message: '' });
  ctx.fillStyle = 'rgba(10,18,14,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  const won = state.phase === 'won';
  ctx.fillStyle = won ? '#ffd479' : '#ff8a75';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText(won ? 'VICTORY!' : 'DEFEAT', 640, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '27px Georgia, serif';
  ctx.fillText(
    won ? 'The Pyre Warden bows. The ember crown is yours.'
        : 'The Warden keeps the ember crown… this time.',
    640, 360);
  ctx.font = '23px Georgia, serif';
  ctx.fillText(
    `Final score — You ♥ ${Math.max(0, state.player.hp)}  ·  Warden ♥ ${Math.max(0, state.warden.hp)}  ·  ${state.round} rounds`,
    640, 412);
  drawButton(ctx, layout.againButton, '↻  PLAY AGAIN');
}

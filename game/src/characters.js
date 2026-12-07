// The people of Gull Rock, drawn as readable silhouettes:
// Tobin the keeper (wide hat, white beard, blue coat), Wren the courier
// (red scarf, satchel), and the gull that nests on the rocks.

import { ellipse, glow } from './paint.js';

export function drawCharacters(ctx, game, t) {
  drawWren(ctx, game, t);
  drawTobin(ctx, game, t);
  drawGull(ctx, game, t);
}

function drawTobin(ctx, game, t) {
  const state = game.state;
  const x = 640;
  const groundY = 622;
  const breathe = Math.sin(t * 0.0012) * 2;

  // Long blue coat.
  ctx.fillStyle = '#2f4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 30, groundY);
  ctx.lineTo(x - 24, 520 + breathe);
  ctx.lineTo(x + 24, 520 + breathe);
  ctx.lineTo(x + 30, groundY);
  ctx.closePath();
  ctx.fill();
  // Coat shading and buttons.
  ctx.fillStyle = 'rgba(12,20,38,0.35)';
  ctx.fillRect(x + 8, 524, 18, 96);
  ctx.fillStyle = '#c9a24a';
  for (const by of [540, 560, 580]) {
    ctx.beginPath();
    ctx.arc(x, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms, one hand resting on his walking stick.
  ctx.strokeStyle = '#2f4a6b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22, 530);
  ctx.lineTo(x - 40, 575);
  ctx.moveTo(x + 22, 530);
  ctx.lineTo(x + 38, 570);
  ctx.stroke();
  // Walking stick.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 40, 560);
  ctx.lineTo(x + 44, groundY);
  ctx.stroke();

  // Head, white beard and wide-brim hat.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, 496 + breathe, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2ea';
  ctx.beginPath();
  ctx.moveTo(x - 18, 500);
  ctx.quadraticCurveTo(x - 14, 540, x, 542);
  ctx.quadraticCurveTo(x + 14, 540, x + 18, 500);
  ctx.quadraticCurveTo(x, 512, x - 18, 500);
  ctx.closePath();
  ctx.fill();
  // Bushy eyebrows and a kind eye.
  ctx.fillStyle = '#f2f2ea';
  ctx.fillRect(x - 14, 488, 12, 4);
  ctx.fillRect(x + 2, 488, 12, 4);
  ctx.fillStyle = '#1d1a24';
  ctx.beginPath();
  ctx.arc(x - 8, 497, 2, 0, Math.PI * 2);
  ctx.arc(x + 8, 497, 2, 0, Math.PI * 2);
  ctx.fill();
  // Hat.
  ctx.fillStyle = '#3a2f26';
  ellipse(ctx, x, 480 + breathe, 34, 7);
  ctx.fillRect(x - 18, 458 + breathe, 36, 24);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(x - 18, 476 + breathe, 36, 4);

  // He holds a small unlit pipe when he has nothing to say.
  if (!state.lampLit) {
    ctx.strokeStyle = '#4a2f1d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 40, 575);
    ctx.lineTo(x - 52, 566);
    ctx.stroke();
  }

  // A soft rim of dusk light on his shoulder.
  glow(ctx, x - 20, 520, 40, '#ffb35c', 0.12);
}

function drawWren(ctx, game, t) {
  const x = 300;
  const groundY = 606;
  const bob = Math.sin(t * 0.0016) * 1.5;

  // Wren stands by the boat, satchel on her shoulder, red scarf bright
  // against the dusk so the player always finds her. She stands high
  // enough on the shore that her head and scarf clear the dialogue panel.
  ctx.fillStyle = '#3d3a4a';
  ctx.beginPath();
  ctx.moveTo(x - 22, groundY);
  ctx.lineTo(x - 18, 522 + bob);
  ctx.lineTo(x + 18, 522 + bob);
  ctx.lineTo(x + 22, groundY);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#b03a30';
  ctx.beginPath();
  ctx.moveTo(x - 12, 522 + bob);
  ctx.quadraticCurveTo(x - 34, 532 + bob, x - 26, 550 + bob);
  ctx.quadraticCurveTo(x - 10, 540 + bob, x - 6, 526 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 12, 516 + bob, 24, 8);
  // Satchel.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x + 16, 544 + bob, 16, 20);
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, 544 + bob, 16, 20);
  // Head and hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, 500 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.arc(x, 494 + bob, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, 494 + bob, 6, 22);
  ctx.fillRect(x + 10, 494 + bob, 6, 22);
  // She faces the lighthouse, watching Tobin.
  ctx.fillStyle = '#1d1a24';
  ctx.beginPath();
  ctx.arc(x + 8, 500 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawGull(ctx, game, t) {
  const state = game.state;
  if (state.gullGone) return;
  const x = 520;
  const y = 528 + Math.sin(t * 0.0018) * 2;
  // Perched on a rock, head cocked — high enough to clear the dialogue panel.
  ctx.fillStyle = '#5a4a42';
  ellipse(ctx, x, 538, 26, 10);
  ctx.fillStyle = '#f2f2ea';
  ellipse(ctx, x, y, 20, 12);
  ctx.beginPath();
  ctx.arc(x + 14, y - 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 12);
  ctx.lineTo(x + 30, y - 9);
  ctx.lineTo(x + 20, y - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1a24';
  ctx.beginPath();
  ctx.arc(x + 16, y - 12, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Folded wing.
  ctx.fillStyle = '#cfcfc4';
  ctx.beginPath();
  ctx.ellipse(x - 4, y + 2, 12, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

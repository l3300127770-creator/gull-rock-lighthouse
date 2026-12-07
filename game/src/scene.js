// The painted scene of Gull Rock at dusk: sky, sea, rocks, lighthouse,
// porch, rowboat and props. Every shape is drawn with Canvas 2D, no assets.
// The lighthouse lamp room glows and the beam sweeps once the lamp is lit.

import { ellipse, glow, linearGradient, brushLine, vignette } from './paint.js';

const W = 1280;
const H = 720;

export function drawScene(ctx, game, t) {
  const state = game.state;
  drawSky(ctx, t);
  drawDistantShips(ctx, t);
  drawSea(ctx, t);
  drawRocks(ctx);
  drawLighthouse(ctx, game, t);
  drawPorch(ctx, game, t);
  drawRowboat(ctx, game, t);
  drawFog(ctx, t, state);
  vignette(ctx, W, H);
}

function drawSky(ctx, t) {
  const sky = linearGradient(ctx, 0, 0, 0, 420, [
    [0, '#171c3d'],
    [0.45, '#3a3560'],
    [0.75, '#8a5570'],
    [1, '#e08a52'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 420);

  // Early stars, fading in as dusk deepens.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  const stars = [
    [90, 60], [210, 110], [330, 45], [470, 90], [590, 40], [700, 80],
    [830, 50], [960, 100], [1120, 55], [1210, 120], [150, 170], [520, 150],
  ];
  for (const [x, y] of stars) {
    const tw = 0.45 + 0.4 * Math.sin(t * 0.0012 + x);
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Low sun, half sunk behind the sea.
  glow(ctx, 250, 398, 150, '#ffb35c', 0.75);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(250, 402, 42, Math.PI, 0);
  ctx.fill();

  // Painted clouds, drifting slowly.
  drawCloud(ctx, 180 + Math.sin(t * 0.00004) * 14, 130, 1, '#5a4a72');
  drawCloud(ctx, 700 + Math.sin(t * 0.00003 + 2) * 18, 90, 1.3, '#4c4368');
  drawCloud(ctx, 1080, 170, 0.9, '#6a5272');
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ellipse(ctx, x, y, 90 * s, 20 * s);
  ellipse(ctx, x - 55 * s, y + 8 * s, 55 * s, 15 * s);
  ellipse(ctx, x + 60 * s, y + 9 * s, 60 * s, 14 * s);
  ctx.globalAlpha = 1;
}

function drawDistantShips(ctx, t) {
  // Two tiny ships on the horizon, waiting for the light.
  ctx.fillStyle = '#241d33';
  const bob = Math.sin(t * 0.0009) * 2;
  drawShip(ctx, 430, 402 + bob);
  drawShip(ctx, 620, 404 - bob);
}

function drawShip(ctx, x, y) {
  // A small coaster on the horizon: dark hull, pale sail, waiting for light.
  ctx.fillStyle = '#241d33';
  ctx.fillRect(x - 4, y, 54, 8);
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 8);
  ctx.lineTo(x + 4, y + 16);
  ctx.lineTo(x + 42, y + 16);
  ctx.lineTo(x + 50, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + 20, y - 22, 4, 22);
  ctx.fillStyle = 'rgba(243,233,210,0.75)';
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 22);
  ctx.lineTo(x + 44, y - 2);
  ctx.lineTo(x + 24, y - 2);
  ctx.closePath();
  ctx.fill();
}

function drawSea(ctx, t) {
  const sea = linearGradient(ctx, 0, 400, 0, 560, [
    [0, '#c97a4e'],
    [0.25, '#4a4a68'],
    [1, '#1c2a44'],
  ]);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 400, W, 160);

  // Sun glitter on the water: soft, tapering bars.
  ctx.fillStyle = 'rgba(255,190,110,0.35)';
  for (let i = 0; i < 6; i++) {
    const y = 418 + i * 20;
    const w = 46 + i * 16 + Math.sin(t * 0.001 + i) * 6;
    ctx.fillRect(250 - w / 2, y, w, 2.5);
  }

  // Slow wave strokes.
  ctx.strokeStyle = 'rgba(180,210,235,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 430 + i * 14;
    const phase = t * 0.0006 + i * 1.3;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.008 + phase) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawRocks(ctx) {
  // Foreground shore the characters stand on.
  ctx.fillStyle = '#2c2430';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 530);
  ctx.lineTo(420, 545);
  ctx.lineTo(640, 528);
  ctx.lineTo(880, 548);
  ctx.lineTo(1100, 532);
  ctx.lineTo(1280, 552);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3a2f38';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(240, 578);
  ctx.lineTo(520, 596);
  ctx.lineTo(820, 580);
  ctx.lineTo(1080, 598);
  ctx.lineTo(1280, 584);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Rock highlights and cracks.
  brushLine(ctx, 120, 585, 300, 610, 4, 2, 'rgba(200,170,150,0.25)');
  brushLine(ctx, 700, 600, 900, 625, 4, 2, 'rgba(200,170,150,0.22)');
  brushLine(ctx, 1020, 590, 1180, 615, 4, 2, 'rgba(200,170,150,0.2)');
}

function drawLighthouse(ctx, game, t) {
  const state = game.state;
  const x = 985; // tower centre
  // Tower: whitewashed stone with red bands, tapering upward.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(x - 62, 560);
  ctx.lineTo(x - 34, 190);
  ctx.lineTo(x + 34, 190);
  ctx.lineTo(x + 62, 560);
  ctx.closePath();
  ctx.fill();

  // Red bands.
  ctx.fillStyle = '#a83c32';
  ctx.beginPath();
  ctx.moveTo(x - 52, 440);
  ctx.lineTo(x - 42, 330);
  ctx.lineTo(x + 42, 330);
  ctx.lineTo(x + 52, 440);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 40, 260);
  ctx.lineTo(x - 35, 205);
  ctx.lineTo(x + 35, 205);
  ctx.lineTo(x + 40, 260);
  ctx.closePath();
  ctx.fill();

  // Stone shading on the tower's shaded side.
  ctx.fillStyle = 'rgba(60,50,80,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 8, 190);
  ctx.lineTo(x + 34, 190);
  ctx.lineTo(x + 62, 560);
  ctx.lineTo(x + 20, 560);
  ctx.closePath();
  ctx.fill();

  // Gallery railing.
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x - 48, 176, 96, 16);
  ctx.fillRect(x - 48, 150, 6, 28);
  ctx.fillRect(x + 42, 150, 6, 28);
  ctx.fillRect(x - 20, 150, 5, 28);
  ctx.fillRect(x + 15, 150, 5, 28);

  // Lamp room: dark glass, brass cap, and the great lamp inside.
  ctx.fillStyle = '#1d1a24';
  ctx.fillRect(x - 36, 108, 72, 44);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(x - 40, 102, 80, 8);
  ctx.beginPath();
  ctx.moveTo(x - 30, 102);
  ctx.lineTo(x, 78);
  ctx.lineTo(x + 30, 102);
  ctx.closePath();
  ctx.fill();

  if (state.won) {
    // The great lamp burns: warm glass and a sweeping beam.
    glow(ctx, x, 130, 90, '#ffd98a', 0.9);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(x - 30, 112, 60, 36);
    const angle = (t * 0.00035) % (Math.PI * 2);
    const beamLen = 900;
    const bx = x + Math.cos(angle) * beamLen;
    const by = 130 + Math.sin(angle) * 90;
    const beam = ctx.createLinearGradient(x, 130, bx, by);
    beam.addColorStop(0, 'rgba(255,220,140,0.5)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, 118);
    ctx.lineTo(bx, by - 46);
    ctx.lineTo(bx, by + 46);
    ctx.lineTo(x, 142);
    ctx.closePath();
    ctx.fill();
    // Second beam, opposite side.
    const bx2 = x - Math.cos(angle) * beamLen;
    const by2 = 130 - Math.sin(angle) * 90;
    const beam2 = ctx.createLinearGradient(x, 130, bx2, by2);
    beam2.addColorStop(0, 'rgba(255,220,140,0.35)');
    beam2.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(x, 118);
    ctx.lineTo(bx2, by2 - 40);
    ctx.lineTo(bx2, by2 + 40);
    ctx.lineTo(x, 142);
    ctx.closePath();
    ctx.fill();
  } else {
    // Dark lamp room: one cold pane of glass.
    ctx.fillStyle = 'rgba(140,170,210,0.16)';
    ctx.fillRect(x - 30, 112, 60, 36);
  }

  // The door at the tower's foot.
  ctx.fillStyle = '#3d2f26';
  ctx.beginPath();
  ctx.moveTo(x - 26, 560);
  ctx.lineTo(x - 26, 470);
  ctx.quadraticCurveTo(x, 452, x + 26, 470);
  ctx.lineTo(x + 26, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(x + 14, 520, 4, 0, Math.PI * 2);
  ctx.fill();
  // A small sign nailed beside the door.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 78, 500, 44, 26);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP', x - 56, 511);
  ctx.fillText('ROOM', x - 56, 523);
}

function drawPorch(ctx, game, t) {
  const state = game.state;
  // Wooden porch planks at the tower's foot.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(700, 552, 240, 14);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(700, 552, 240, 5);
  brushLine(ctx, 720, 560, 920, 560, 2, 1, 'rgba(20,12,6,0.5)');

  // The old table where the brass lamp waits.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(760, 500, 110, 10);
  ctx.fillRect(772, 510, 8, 44);
  ctx.fillRect(850, 510, 8, 44);
  ctx.fillStyle = '#6e4e30';
  ctx.fillRect(760, 500, 110, 3);

  if (!state.lampTaken) {
    // Brass lamp, gently glinting, on the table.
    const flick = 0.55 + 0.2 * Math.sin(t * 0.004);
    glow(ctx, 815, 482, 34, '#ffcf7a', flick);
    ctx.fillStyle = '#c9a24a';
    ellipse(ctx, 815, 494, 16, 9);
    ctx.fillRect(811, 472, 8, 22);
    ctx.fillStyle = '#e8c96a';
    ellipse(ctx, 815, 470, 10, 5);
    ctx.fillStyle = '#8a6a25';
    ctx.fillRect(806, 496, 18, 4);
  }

  // Crate of spare wicks beside the porch, clear of the door sign.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(688, 520, 46, 38);
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 2;
  ctx.strokeRect(688, 520, 46, 38);
  brushLine(ctx, 688, 520, 734, 558, 3, 2, '#3d2a18');
}

function drawRowboat(ctx, game, t) {
  const state = game.state;
  const bob = Math.sin(t * 0.0008) * 1.5;
  ctx.save();
  ctx.translate(210, 596 + bob);

  // Hull, beached on the shore.
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.quadraticCurveTo(-70, 34, 0, 34);
  ctx.quadraticCurveTo(70, 34, 110, 0);
  ctx.lineTo(96, -8);
  ctx.lineTo(-96, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f5a36';
  ctx.fillRect(-96, -10, 192, 8);
  // Thwarts and oars.
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(-70, -8, 140, 5);
  ctx.fillRect(-30, -8, 140, 5);
  brushLine(ctx, -120, -16, -60, 8, 3, 4, '#6b4a2f');
  brushLine(ctx, 120, -16, 60, 8, 3, 4, '#6b4a2f');

  if (state.oilRevealed && !state.oilTaken) {
    // The oil flask under the tarp, now uncovered: bigger and glinting
    // so the player spots it at a glance.
    const glint = 0.6 + 0.3 * Math.sin(t * 0.005);
    glow(ctx, 30, -28, 34, '#7ac9a8', glint);
    ctx.fillStyle = '#3f7a5c';
    ctx.beginPath();
    ctx.moveTo(16, -12);
    ctx.lineTo(44, -12);
    ctx.lineTo(50, -32);
    ctx.lineTo(40, -42);
    ctx.lineTo(24, -42);
    ctx.lineTo(18, -32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(25, -28, 14, 12);
  } else if (!state.oilRevealed) {
    // A folded tarp hides whatever is under it.
    ctx.fillStyle = '#4a5a52';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.quadraticCurveTo(20, -34, 60, -10);
    ctx.lineTo(60, -8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFog(ctx, t, state) {
  // The fog creeps in slowly until the lamp is lit, then it thins.
  const base = state.won ? 0.05 : 0.10 + 0.05 * Math.sin(t * 0.0001);
  ctx.fillStyle = `rgba(190,200,220,${base})`;
  for (let i = 0; i < 4; i++) {
    const x = ((t * 0.02 + i * 340) % 1500) - 120;
    ellipse(ctx, x, 560 + i * 34, 260, 26);
  }
}

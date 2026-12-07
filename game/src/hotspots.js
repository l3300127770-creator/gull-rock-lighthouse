// Hotspots: the things in the scene that answer back. Each one has a
// shape, a label, a visibility rule and a soft pulsing sparkle so the
// player can see at a glance what is usable.

import { glow } from './paint.js';

export const HOTSPOTS = [
  {
    id: 'tobin',
    label: 'Old Tobin, the lighthouse keeper',
    kind: 'circle',
    x: 640, y: 520, r: 78,
    visible: () => true,
  },
  {
    id: 'lamp',
    label: 'Brass lamp',
    kind: 'circle',
    x: 815, y: 482, r: 44,
    visible: (state) => !state.lampTaken,
  },
  {
    id: 'boat',
    label: 'Rowboat',
    kind: 'circle',
    x: 210, y: 596, r: 96,
    visible: () => true,
  },
  {
    id: 'oil',
    label: 'Flask of lamp oil',
    kind: 'circle',
    x: 240, y: 566, r: 40,
    visible: (state) => state.oilRevealed && !state.oilTaken,
  },
  {
    id: 'door',
    label: 'Lamp room door',
    kind: 'rect',
    x: 959, y: 452, w: 52, h: 108,
    visible: () => true,
  },
  {
    id: 'gull',
    label: 'The gull',
    kind: 'circle',
    x: 520, y: 528, r: 40,
    visible: (state) => !state.gullGone,
  },
];

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => h.visible(state));
}

export function hotspotAt(state, x, y) {
  // Topmost first: the oil flask sits inside the boat's circle.
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
  }
  return null;
}

// Draws the pulsing sparkle above every visible hotspot and a bright ring
// around the one under the cursor, plus its label.
export function drawHotspotHints(ctx, game, t) {
  const state = game.state;
  for (const h of visibleHotspots(state)) {
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y - h.r - 6 : h.y - 10;
    const pulse = 0.45 + 0.3 * Math.sin(t * 0.003 + cx * 0.05);
    glow(ctx, cx, cy, 16, '#ffe9b0', pulse);
    ctx.fillStyle = 'rgba(255,233,176,0.95)';
    drawSparkle(ctx, cx, cy, 5 + Math.sin(t * 0.003 + cx) * 1.5);
  }

  if (game.hover) {
    const h = game.hover;
    ctx.strokeStyle = 'rgba(255,233,176,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    if (h.kind === 'circle') ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
    else ctx.rect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label tag above the hotspot.
    ctx.font = '15px Georgia, serif';
    const tw = ctx.measureText(h.label).width;
    const lx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const ly = h.kind === 'circle' ? h.y - h.r - 26 : h.y - 24;
    ctx.fillStyle = 'rgba(12,16,32,0.85)';
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2 - 10, ly - 18, tw + 20, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(h.label, lx, ly);
  }
}

function drawSparkle(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

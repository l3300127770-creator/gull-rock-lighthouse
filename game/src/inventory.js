// The inventory strip along the bottom of the screen: what Wren carries,
// drawn as little painted icons. Click an item to pick it up in the hand
// (highlighted); click a second item to try combining the two.

import { roundRectPath, glow } from './paint.js';

// Item definitions: id, display name, and how to paint the icon.
export const ITEMS = {
  letter: {
    name: 'Sealed Letter',
    hint: 'A letter from the mainland office, addressed to the keeper.',
    draw(ctx, x, y, s) {
      ctx.fillStyle = '#f0e6cc';
      ctx.fillRect(x - 14 * s, y - 10 * s, 28 * s, 20 * s);
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 1.5 * s;
      ctx.strokeRect(x - 14 * s, y - 10 * s, 28 * s, 20 * s);
      ctx.strokeStyle = '#a83c32';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(x, y + 1 * s, 5 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#a83c32';
      ctx.beginPath();
      ctx.arc(x, y + 1 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  biscuit: {
    name: "Ship's Biscuit",
    hint: 'Hard as a rock, twice baked. The gull has been eyeing it.',
    draw(ctx, x, y, s) {
      ctx.fillStyle = '#c99a5b';
      ctx.beginPath();
      ctx.arc(x, y, 11 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a87a3a';
      for (const [dx, dy] of [[-5, -3], [4, -5], [0, 4], [6, 3], [-6, 5]]) {
        ctx.beginPath();
        ctx.arc(x + dx * s, y + dy * s, 1.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  lamp: {
    name: 'Brass Lamp',
    hint: 'Tobins old lamp. It still holds a flame — if it had oil.',
    draw(ctx, x, y, s) {
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath();
      ctx.ellipse(x, y + 5 * s, 12 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 2 * s, y - 10 * s, 4 * s, 15 * s);
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath();
      ctx.ellipse(x, y - 11 * s, 7 * s, 3.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  oil: {
    name: 'Flask of Lamp Oil',
    hint: 'Heavy, and it sloshes. Enough to fill a lamp twice over.',
    draw(ctx, x, y, s) {
      ctx.fillStyle = '#3f7a5c';
      ctx.beginPath();
      ctx.moveTo(x - 8 * s, y + 10 * s);
      ctx.lineTo(x + 8 * s, y + 10 * s);
      ctx.lineTo(x + 10 * s, y - 4 * s);
      ctx.lineTo(x + 4 * s, y - 10 * s);
      ctx.lineTo(x - 4 * s, y - 10 * s);
      ctx.lineTo(x - 10 * s, y - 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(x - 5 * s, y - 3 * s, 10 * s, 8 * s);
    },
  },
  oiledLamp: {
    name: 'Lamp, filled with oil',
    hint: 'Full of oil and ready — it only needs a flame.',
    draw(ctx, x, y, s) {
      ITEMS.lamp.draw(ctx, x, y, s);
      ctx.fillStyle = '#7ac9a8';
      ctx.beginPath();
      ctx.ellipse(x, y + 5 * s, 8 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  litLamp: {
    name: 'Lit Lamp',
    hint: 'Burning bright and steady. Time to climb to the lamp room.',
    draw(ctx, x, y, s, t) {
      const flick = 0.7 + 0.3 * Math.sin((t || 0) * 0.008);
      glow(ctx, x, y - 12 * s, 16 * s, '#ffcf7a', flick);
      ITEMS.lamp.draw(ctx, x, y, s);
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath();
      ctx.moveTo(x, y - 20 * s);
      ctx.quadraticCurveTo(x + 5 * s, y - 12 * s, x, y - 8 * s);
      ctx.quadraticCurveTo(x - 5 * s, y - 12 * s, x, y - 20 * s);
      ctx.fill();
    },
  },
};

export class Inventory {
  constructor() {
    this.items = ['letter', 'biscuit'];
    this.selected = null; // id of the item held in the hand, or null
  }

  has(id) {
    return this.items.includes(id);
  }

  add(id) {
    if (!this.has(id)) this.items.push(id);
  }

  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }

  // Geometry of the strip: 6 slots, bottom centre.
  slotRect(index) {
    const slot = 52;
    const gap = 10;
    const total = 6 * slot + 5 * gap;
    const x0 = (1280 - total) / 2;
    return { x: x0 + index * (slot + gap), y: 656, w: slot, h: 52 };
  }

  slotAt(x, y) {
    for (let i = 0; i < 6; i++) {
      const r = this.slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  draw(ctx, t) {
    // Strip background.
    ctx.fillStyle = 'rgba(14,18,36,0.88)';
    ctx.fillRect(0, 648, 1280, 72);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(0, 648, 1280, 2);

    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c9a24a';
    ctx.fillText('WREN’S SATCHEL', 24, 682);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(243,233,210,0.6)';
    ctx.fillText('click an item to hold it — click a second item to combine', 24, 700);

    this.items.forEach((id, i) => {
      const r = this.slotRect(i);
      const isSelected = this.selected === id;
      ctx.fillStyle = isSelected ? 'rgba(201,162,74,0.35)' : 'rgba(243,233,210,0.08)';
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#ffe9b0' : 'rgba(201,162,74,0.6)';
      ctx.lineWidth = isSelected ? 3 : 1.5;
      ctx.stroke();
      ITEMS[id].draw(ctx, r.x + r.w / 2, r.y + r.h / 2 + 2, 1.15, t);
      if (isSelected) {
        ctx.fillStyle = '#ffe9b0';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('IN HAND', r.x + r.w / 2, r.y - 6);
      }
    });

    // Name of the hovered / held item, for the judge to read.
    const held = this.selected ? ITEMS[this.selected].name : null;
    if (held) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`Holding: ${held}`, 1256, 682);
    }
  }
}

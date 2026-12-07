// Mouse and keyboard input: hover tracking (the cursor says what answers
// back), click dispatch, and a few keyboard shortcuts.

import { hotspotAt } from './hotspots.js';
import { onHotspot, tryCombine } from './puzzle.js';
import { sfx } from './audio.js';

export function initInput(game, canvas) {
  const toCanvas = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    game.mouse = p;
    const h = hotspotAt(game.state, p.x, p.y);
    const slot = game.inventory.slotAt(p.x, p.y);
    game.hover = h;
    game.hoverSlot = slot;
    canvas.style.cursor = h || slot >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    game.hover = null;
    game.hoverSlot = -1;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (e) => {
    sfx.ensure();
    const p = toCanvas(e);
    handleClick(game, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      game.inventory.selected = null;
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      sfx.toggleMute();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (game.dialogue.active) game.dialogue.advance();
      return;
    }
    // Number keys 1-6 pick up an inventory item into the hand.
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 6) {
      const id = game.inventory.items[n - 1];
      if (id) {
        game.inventory.selected = game.inventory.selected === id ? null : id;
        sfx.click();
      }
    }
  });
}

function handleClick(game, x, y) {
  const { state, dialogue, inventory } = game;

  // The win screen's "play again" button answers before anything else,
  // so a finished player is never stuck stepping through old dialogue.
  if (state.won && isWinButton(game, x, y)) {
    game.reset();
    return;
  }
  if (state.won) return;

  // A click anywhere first steps through open dialogue.
  if (dialogue.active) {
    dialogue.advance();
    return;
  }

  // Inventory slots: select, deselect, or combine two items.
  const slot = inventory.slotAt(x, y);
  if (slot >= 0) {
    const id = inventory.items[slot];
    if (!id) return;
    if (inventory.selected && inventory.selected !== id) {
      const first = inventory.selected;
      inventory.selected = null;
      tryCombine(game, first, id);
    } else {
      inventory.selected = inventory.selected === id ? null : id;
      sfx.click();
    }
    return;
  }

  // Hotspots in the scene.
  const h = hotspotAt(state, x, y);
  if (h) {
    onHotspot(game, h);
    return;
  }

  // Clicking empty sea or sky deselects the held item.
  if (inventory.selected) {
    inventory.selected = null;
    sfx.click();
  }
}

export function isWinButton(game, x, y) {
  return x >= 540 && x <= 740 && y >= 560 && y <= 612;
}

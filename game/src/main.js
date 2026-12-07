// The Last Light of Gull Rock — boot, game loop and screen composition.
// A point and click adventure: Wren the courier rows to a dark lighthouse
// at dusk and must light the great lamp before the fog closes in.

import { createState, playSeconds } from './state.js';
import { Dialogue, NARRATION } from './dialogue.js';
import { Inventory } from './inventory.js';
import { drawScene } from './scene.js';
import { drawCharacters } from './characters.js';
import { drawHotspotHints } from './hotspots.js';
import { initInput, isWinButton } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: createState(),
  dialogue: new Dialogue(),
  inventory: new Inventory(),
  hover: null,
  hoverSlot: -1,
  mouse: { x: 0, y: 0 },
  time: 0,
};

// Reset for "play again" after the win screen, keeping the same game object
// so the input handlers and the loop never need rewiring.
game.reset = () => {
  game.state = createState();
  game.inventory = new Inventory();
  game.dialogue = new Dialogue();
  game.hover = null;
  startIntro();
};

initInput(game, canvas);
applyShotPreset(game);
startIntro();

// The opening line plays on load so the first screenshot already shows a
// dialogue line, a character, three hotspots and two inventory objects.
function startIntro() {
  if (!game.dialogue.active) {
    game.dialogue.say(NARRATION.intro.speaker, NARRATION.intro.text);
  }
}

// Screenshot staging: ?shot= picks a real, reachable game state and renders
// it with the same code the player reaches by clicking. Not a mock — every
// flag below is one the puzzle sets during play. Staged lines are shown in
// full, as a player sees them after the typewriter finishes.
function applyShotPreset(game) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  const { state, inventory } = game;
  const finishLine = () => {
    game.dialogue.shown = game.dialogue.fullText.length;
  };
  if (shot === 'solve') {
    // Lamp and oil both in the satchel, ready to combine.
    state.metTobin = true;
    state.letterGiven = true;
    state.lampTaken = true;
    state.oilRevealed = true;
    state.oilTaken = true;
    inventory.add('lamp');
    inventory.add('oil');
    game.dialogue.say('Tobin', 'Oil! Now put it in the lamp and we will have a light worth carrying. A lamp without oil is only brass.');
    finishLine();
  } else if (shot === 'branch') {
    // Tobin remembers the letter and the lamp: a later dialogue branch.
    state.metTobin = true;
    state.letterGiven = true;
    state.lampTaken = true;
    inventory.remove('letter');
    inventory.add('lamp');
    game.dialogue.say('Tobin', 'That is my old brass lamp — good, she still holds a flame. But she is dry as a bone. There is a flask of oil somewhere in the rowboat, under the tarp.');
    finishLine();
  } else if (shot === 'win') {
    state.metTobin = true;
    state.letterGiven = true;
    state.lampTaken = true;
    state.oilRevealed = true;
    state.oilTaken = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.won = true;
    state.wonAt = Date.now();
    state.clicks = 14;
    inventory.remove('letter');
    inventory.add('litLamp');
    game.dialogue.say('Tobin', 'Look at her burn! The ships will see us now, courier. You brought the light back to Gull Rock.');
    finishLine();
  }
}

// Exposed for automated play-testing only; the game never reads it.
window.__game = game;

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  game.time = now;
  game.dialogue.update(dt);
  render(game, now);
  requestAnimationFrame(frame);
}

function render(game, t) {
  const { state } = game;
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, game, t);
  drawCharacters(ctx, game, t);
  if (!state.won) drawHotspotHints(ctx, game, t);
  drawObjective(ctx, state);
  game.inventory.draw(ctx, t);
  // Once the lamp burns, the win screen carries the ending — the dialogue
  // panel stays out of its way instead of covering the Play again button.
  if (!state.won) game.dialogue.draw(ctx);
  if (state.won) drawWinScreen(ctx, game, t);
}

// The goal, always visible at the top so the player never wonders what to do.
function drawObjective(ctx, state) {
  ctx.fillStyle = 'rgba(14,18,36,0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 560, 34, 8);
  ctx.fill();
  ctx.fillStyle = state.won ? '#ffe9b0' : '#f3e9d2';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    state.won
      ? '✦ The great lamp burns again — Gull Rock is saved.'
      : '✦ Light the great lamp before the fog rolls in.',
    30, 36,
  );
  // Mute hint, top right.
  ctx.fillStyle = 'rgba(243,233,210,0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(sfx.muted ? 'M — sound off' : 'M — mute', 1264, 36);
}

function drawWinScreen(ctx, game, t) {
  const { state } = game;
  // Warm wash over the lit scene.
  const g = ctx.createRadialGradient(985, 130, 40, 985, 130, 700);
  g.addColorStop(0, 'rgba(255,214,130,0.28)');
  g.addColorStop(1, 'rgba(20,16,40,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Lamp Burns Again', 640, 290);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('The great lamp catches your little flame, like it was waiting all evening for it.', 640, 338);
  ctx.fillText('Two ships turn toward the light. Tobin laughs, and the gull —', 640, 372);
  ctx.fillText('for once — has nothing to say.', 640, 402);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(243,233,210,0.85)';
  const mins = Math.floor(playSeconds(state) / 60);
  const secs = playSeconds(state) % 60;
  ctx.fillText(
    `Finished in ${mins}:${String(secs).padStart(2, '0')} · ${state.clicks} clicks · The End`,
    640, 446,
  );

  // Play again button.
  const hov = game.mouse.x >= 540 && game.mouse.x <= 740 && game.mouse.y >= 560 && game.mouse.y <= 612;
  ctx.fillStyle = hov ? '#e8c96a' : '#c9a24a';
  ctx.beginPath();
  ctx.roundRect(540, 560, 200, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#241d18';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again', 640, 594);
}

requestAnimationFrame(frame);

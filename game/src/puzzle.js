// The puzzle: what happens when the player clicks a hotspot, uses an
// item on a hotspot, or combines two items. Every reaction answers at
// once, in dialogue, so the game never leaves the player waiting.

import { tobinGreeting } from './dialogue.js';
import { sfx } from './audio.js';

export function onHotspot(game, hotspot) {
  const { state, dialogue, inventory } = game;
  state.clicks++;

  // An item in hand is used on the hotspot instead of a plain look.
  if (inventory.selected) {
    useItemOn(game, inventory.selected, hotspot);
    return;
  }

  switch (hotspot.id) {
    case 'tobin': {
      state.metTobin = true;
      sfx.talk();
      dialogue.sayLines([
        tobinGreeting(state),
        ...(state.letterGiven
          ? []
          : [{
              speaker: 'Wren',
              text: 'I carry a letter for you, from the mainland office. It says the ships are due before midnight — and that your lamp is dark.',
            }]),
      ]);
      break;
    }
    case 'lamp': {
      state.lampTaken = true;
      inventory.add('lamp');
      sfx.pickup();
      dialogue.say('Wren', 'The brass lamp. Heavy, dented, loved. It smells faintly of old oil — but the tank is dry.');
      break;
    }
    case 'boat': {
      if (!state.oilRevealed) {
        state.oilRevealed = true;
        sfx.pickup();
        dialogue.sayLines([
          { speaker: 'Wren', text: 'Under the tarp — a flask of lamp oil, wedged behind the thwart. Someone hid it here from the rain.' },
          { speaker: 'Tobin', text: 'Ah, there she is! I thought the gulls had carried it off. Take it, courier — it is yours to use.' },
        ]);
      } else if (!state.oilTaken) {
        dialogue.say('Wren', 'The flask is still there, under the tarp. I should take it.');
      } else {
        dialogue.say('Wren', 'An old rowboat, patched twice and still afloat. It brought me here across a calm sea — I hope it takes me home the same way.');
      }
      break;
    }
    case 'oil': {
      state.oilTaken = true;
      inventory.add('oil');
      sfx.pickup();
      dialogue.say('Wren', 'The flask of oil. Heavy, and it sloshes. Now — oil into the lamp, and the lamp will have something to burn.');
      break;
    }
    case 'door': {
      if (state.lampLit) {
        winGame(game);
      } else {
        state.doorTried = true;
        sfx.knock();
        dialogue.sayLines([
          { speaker: 'Wren', text: 'The lamp room door. Locked, and stiff with salt — and beyond it, the great lamp, cold and dark.' },
          { speaker: 'Tobin', text: 'No key will open her, courier. Only light opens that door — carry a lit lamp up, and the room will answer.' },
        ]);
      }
      break;
    }
    case 'gull': {
      sfx.gull();
      dialogue.say('Wren', 'A gull, watching me like it owns the rock. It keeps glancing at my satchel — at the biscuit, I think.');
      break;
    }
    default:
      break;
  }
}

export function useItemOn(game, itemId, hotspot) {
  const { state, dialogue, inventory } = game;
  state.clicks++;

  if (itemId === 'letter' && hotspot.id === 'tobin') {
    state.letterGiven = true;
    inventory.remove('letter');
    sfx.pickup();
    dialogue.sayLines([
      { speaker: 'Tobin', text: 'A letter — for me? Let me see… "The ships are due before midnight. Light the lamp." Hah! As if I did not know.' },
      { speaker: 'Tobin', text: 'Thank you, courier. You came all this way in the dark for an old man. My brass lamp is on the porch table — fetch it, and we will make a light together.' },
    ]);
    inventory.selected = null;
    return;
  }

  if (itemId === 'biscuit' && hotspot.id === 'gull') {
    state.gullFed = true;
    state.gullGone = true;
    inventory.remove('biscuit');
    sfx.gull();
    dialogue.sayLines([
      { speaker: 'Wren', text: 'Here, thief — one biscuit, and no more. Mind the crumbs.' },
      { speaker: 'Tobin', text: 'Ha! You have made a friend for life. That bird will follow your boat all the way home now.' },
    ]);
    inventory.selected = null;
    return;
  }

  if (itemId === 'oiledLamp' && hotspot.id === 'tobin') {
    state.lampLit = true;
    inventory.remove('oiledLamp');
    inventory.add('litLamp');
    sfx.light();
    dialogue.sayLines([
      { speaker: 'Tobin', text: 'Hold her steady… there. One match, one breath — and look at her burn.' },
      { speaker: 'Tobin', text: 'A proper flame. Now take her up to the lamp room, courier, and light the great lamp before the fog closes in.' },
    ]);
    inventory.selected = null;
    return;
  }

  if (itemId === 'litLamp' && hotspot.id === 'door') {
    winGame(game);
    inventory.selected = null;
    return;
  }

  if (itemId === 'litLamp' && hotspot.id === 'tobin') {
    dialogue.say('Tobin', 'She burns bright, does she not? Do not stand about admiring her — the lamp room door is waiting.');
    inventory.selected = null;
    return;
  }

  // Wrong combinations still answer, in character, instead of silence.
  const wrong = {
    lamp: 'The lamp is dry — it needs oil before it can burn.',
    oil: 'Pouring oil on that would only make a mess.',
    letter: 'That is for Tobin, and Tobin alone.',
    biscuit: 'That would only make a mess — and the gull would laugh.',
    oiledLamp: 'It needs a flame first. Tobin carries the matches.',
    litLamp: 'Careful — it is burning.',
  };
  sfx.click();
  dialogue.say('Wren', wrong[itemId] || 'That does not work here.');
  inventory.selected = null;
}

// Combining two items in the satchel: lamp + oil makes an oiled lamp.
export function tryCombine(game, firstId, secondId) {
  const { state, dialogue, inventory } = game;
  const pair = [firstId, secondId].sort().join('+');
  if (pair === 'lamp+oil') {
    state.lampOiled = true;
    inventory.remove('lamp');
    inventory.remove('oil');
    inventory.add('oiledLamp');
    sfx.combine();
    dialogue.say('Wren', 'Oil into the lamp, slow and steady… There. Full, and not a drop spilled. Now it only needs a flame — and Tobin carries the matches.');
    return true;
  }
  sfx.click();
  dialogue.say('Wren', 'Those two do not belong together.');
  return false;
}

export function winGame(game) {
  const { state, dialogue } = game;
  if (state.won) return;
  state.won = true;
  state.wonAt = Date.now();
  sfx.win();
  dialogue.sayLines([
    { speaker: 'Wren', text: 'The door swings open — and the great lamp catches my little flame like it was waiting all evening for it.' },
    { speaker: 'Tobin', text: 'Look at her burn! The ships will see us now, courier. You brought the light back to Gull Rock.' },
  ]);
}

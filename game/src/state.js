// Game state: every flag the story, the NPC memory and the puzzle need.
// A fresh state is created once at boot; applyShotPreset() in main.js sets
// these same flags to stage screenshots, so no second code path exists.

export function createState() {
  return {
    // story progress
    metTobin: false,      // player has spoken to Tobin once
    letterGiven: false,   // the sealed letter was handed to Tobin
    lampTaken: false,     // brass lamp picked up from the porch table
    oilRevealed: false,   // player looked in the rowboat and found the oil
    oilTaken: false,      // oil flask picked up
    lampOiled: false,     // lamp + oil combined in the inventory
    lampLit: false,       // Tobin struck a match and lit the lamp
    doorTried: false,     // player tried the lighthouse door before lighting
    gullFed: false,       // the gull got the ship's biscuit
    gullGone: false,      // the gull flew off after being fed
    won: false,           // the great lamp burns again
    // session stats
    clicks: 0,
    startedAt: Date.now(),
    wonAt: 0,
  };
}

export function playSeconds(state) {
  const end = state.won ? state.wonAt : Date.now();
  return Math.max(0, Math.round((end - state.startedAt) / 1000));
}

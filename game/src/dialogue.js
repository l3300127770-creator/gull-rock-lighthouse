// Dialogue: a bottom storybook panel with a typewriter line. Tobin
// remembers what the player did — his lines branch on the story flags,
// so talking to him again after an event is never the same line twice.

export class Dialogue {
  constructor() {
    this.speaker = '';
    this.fullText = '';
    this.shown = 0;       // characters revealed so far
    this.active = false;
    this.lines = [];      // queued lines after the current one
    this.onDone = null;   // called once when the last line finishes
  }

  // Show one line, or a chain of lines the player clicks through.
  say(speaker, text, onDone) {
    this.sayLines([{ speaker, text }], onDone);
  }

  sayLines(lines, onDone) {
    if (lines.length === 0) return;
    this.lines = lines.slice(1);
    this.onDone = onDone || null;
    this.loadLine(lines[0]);
    this.active = true;
  }

  loadLine(line) {
    this.speaker = line.speaker;
    this.fullText = line.text;
    this.shown = 0;
  }

  update(dt) {
    if (!this.active) return;
    this.shown = Math.min(this.fullText.length, this.shown + dt * 0.055);
  }

  get typing() {
    return this.active && this.shown < this.fullText.length;
  }

  get text() {
    return this.fullText.slice(0, Math.floor(this.shown));
  }

  // Click on the dialogue: finish the line, then move to the next line,
  // then dismiss the panel when the chain is done.
  advance() {
    if (!this.active) return false;
    if (this.typing) {
      this.shown = this.fullText.length;
      return true;
    }
    if (this.lines.length > 0) {
      this.loadLine(this.lines.shift());
      return true;
    }
    this.active = false;
    const cb = this.onDone;
    this.onDone = null;
    if (cb) cb();
    return true;
  }

  draw(ctx) {
    if (!this.active) return;
    const x = 260;
    const y = 548;
    const w = 760;
    const h = 100;

    ctx.fillStyle = 'rgba(14,18,36,0.88)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201,162,74,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 8);
    ctx.stroke();

    // Speaker name tab.
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.roundRect(x + 16, y - 14, 150, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#241d18';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.speaker.toUpperCase(), x + 91, y + 4);

    // The line, wrapped.
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'left';
    const lines = wrapText(ctx, this.text, w - 48);
    lines.forEach((line, i) => {
      ctx.fillText(line, x + 24, y + 38 + i * 26);
    });

    // "click to continue" hint once the line is fully shown.
    if (!this.typing) {
      ctx.fillStyle = 'rgba(255,233,176,0.75)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', x + w - 16, y + h - 12);
    }
  }
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- Tobin's memory: his greeting changes with everything you have done. ---

export function tobinGreeting(state) {
  if (state.lampLit) {
    return {
      speaker: 'Tobin',
      text: 'A proper flame, courier. Take it up to the lamp room — the door is stiff, but the light will do the rest.',
    };
  }
  if (state.lampOiled) {
    return {
      speaker: 'Tobin',
      text: 'You oiled her yourself — good hands. Now let an old man strike the match. Hand me the lamp and I will light her for you.',
    };
  }
  if (state.oilTaken) {
    return {
      speaker: 'Tobin',
      text: 'Oil! Now put it in the lamp and we will have a light worth carrying. A lamp without oil is only brass.',
    };
  }
  if (state.lampTaken) {
    return {
      speaker: 'Tobin',
      text: 'That is my old brass lamp — good, she still holds a flame. But she is dry as a bone. There is a flask of oil somewhere in the rowboat, under the tarp.',
    };
  }
  if (state.letterGiven) {
    return {
      speaker: 'Tobin',
      text: 'Still here, courier? The letter is read, the mainland knows we are dark. What we need now is light — my brass lamp sits on the porch table, if you would fetch it.',
    };
  }
  return {
    speaker: 'Tobin',
    text: 'Evening, courier. The great lamp has gone dark, and the fog is coming in with the tide. If no light burns tonight, the ships will not see the rock.',
  };
}

export const NARRATION = {
  intro: {
    speaker: 'Wren',
    text: 'Gull Rock, at dusk. The lighthouse stands dark, and somewhere out at sea, two ships are waiting for a light that is not there.',
  },
};

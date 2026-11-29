// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the sky's
// darkest colour. Everything is flat canvas shapes and canvas text: the sleeping moon,
// the ring of eight dials, the stars, and the breathing circle. The palette is blended
// from bright to dim by the room's dusk, so the scene darkens smoothly as dials settle.
import { BREATH, DIALS, FIELD, FONT, MOON, PALETTE, RING } from './config.js';
import { duskOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_NIGHT = 'night';

const TWO_PI = Math.PI * 2;

/** Blend two #rrggbb colours by `t` (0 keeps `from`, 1 takes `to`). */
function blend(from, to, t) {
  const fa = Number.parseInt(from.slice(1), 16);
  const fb = Number.parseInt(to.slice(1), 16);
  const r = Math.round(((fa >> 16) & 255) + (((fb >> 16) & 255) - ((fa >> 16) & 255)) * t);
  const g = Math.round(((fa >> 8) & 255) + (((fb >> 8) & 255) - ((fa >> 8) & 255)) * t);
  const b = Math.round((fa & 255) + ((fb & 255) - (fa & 255)) * t);
  return `rgb(${r},${g},${b})`;
}

/** The palette at this dusk: every colour blended from its bright self to its dim self. */
function paletteAt(dusk) {
  const bright = PALETTE.bright;
  const dim = PALETTE.dim;
  const out = {};
  for (const key of Object.keys(bright)) out[key] = blend(bright[key], dim[key], dusk);
  return out;
}

/** Where the dial of `slot` sits on the ring, and the direction that points outward. */
function slotPose(slot) {
  const angle = -Math.PI / 2 + (slot * TWO_PI) / DIALS;
  const middle = (RING.inner + RING.outer) / 2;
  return {
    x: RING.centreX + Math.cos(angle) * middle,
    y: RING.centreY + Math.sin(angle) * middle,
    outward: angle,
  };
}

/** One of the eight glyphs, drawn pointing up from its own centre. */
function drawGlyph(context, slot, size, colour) {
  context.save();
  context.strokeStyle = colour;
  context.fillStyle = colour;
  context.lineWidth = Math.max(2, size * 0.09);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  const s = size;
  if (slot === 0) {
    // Crescent moon.
    context.beginPath();
    context.arc(0, 0, s * 0.42, Math.PI * 0.35, Math.PI * 1.65);
    context.arc(s * 0.18, -s * 0.08, s * 0.34, Math.PI * 1.55, Math.PI * 0.45, true);
    context.closePath();
    context.fill();
  } else if (slot === 1) {
    // Four-point star.
    context.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const radius = point % 2 === 0 ? s * 0.48 : s * 0.16;
      const angle = -Math.PI / 2 + (point * Math.PI) / 4;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (point === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    context.fill();
  } else if (slot === 2) {
    // Cloud.
    context.beginPath();
    context.arc(-s * 0.22, s * 0.08, s * 0.2, 0, TWO_PI);
    context.arc(0, -s * 0.1, s * 0.26, 0, TWO_PI);
    context.arc(s * 0.24, s * 0.08, s * 0.2, 0, TWO_PI);
    context.fill();
    context.fillRect(-s * 0.42, s * 0.02, s * 0.86, s * 0.2);
  } else if (slot === 3) {
    // Droplet.
    context.beginPath();
    context.moveTo(0, -s * 0.46);
    context.quadraticCurveTo(s * 0.38, s * 0.05, s * 0.3, s * 0.22);
    context.quadraticCurveTo(s * 0.2, s * 0.42, 0, s * 0.42);
    context.quadraticCurveTo(-s * 0.2, s * 0.42, -s * 0.3, s * 0.22);
    context.quadraticCurveTo(-s * 0.38, s * 0.05, 0, -s * 0.46);
    context.fill();
  } else if (slot === 4) {
    // Leaf.
    context.beginPath();
    context.moveTo(0, -s * 0.46);
    context.quadraticCurveTo(s * 0.4, -s * 0.1, 0, s * 0.44);
    context.quadraticCurveTo(-s * 0.4, -s * 0.1, 0, -s * 0.46);
    context.fill();
    context.beginPath();
    context.moveTo(0, -s * 0.34);
    context.lineTo(0, s * 0.36);
    context.stroke();
  } else if (slot === 5) {
    // Wave.
    context.beginPath();
    context.moveTo(-s * 0.44, s * 0.1);
    context.quadraticCurveTo(-s * 0.22, -s * 0.24, 0, s * 0.1);
    context.quadraticCurveTo(s * 0.22, s * 0.44, s * 0.44, s * 0.1);
    context.stroke();
    context.beginPath();
    context.moveTo(-s * 0.44, s * 0.32);
    context.quadraticCurveTo(-s * 0.22, -s * 0.02, 0, s * 0.32);
    context.quadraticCurveTo(s * 0.22, s * 0.66, s * 0.44, s * 0.32);
    context.stroke();
  } else if (slot === 6) {
    // Feather.
    context.beginPath();
    context.moveTo(0, -s * 0.46);
    context.quadraticCurveTo(s * 0.36, -s * 0.2, s * 0.2, s * 0.2);
    context.quadraticCurveTo(s * 0.08, s * 0.44, 0, s * 0.46);
    context.quadraticCurveTo(-s * 0.1, s * 0.2, -s * 0.16, -s * 0.1);
    context.quadraticCurveTo(-s * 0.2, -s * 0.32, 0, -s * 0.46);
    context.fill();
    context.beginPath();
    context.moveTo(0, -s * 0.4);
    context.lineTo(0, s * 0.42);
    context.stroke();
  } else {
    // Ringed dot.
    context.beginPath();
    context.arc(0, 0, s * 0.42, 0, TWO_PI);
    context.stroke();
    context.beginPath();
    context.arc(0, 0, s * 0.14, 0, TWO_PI);
    context.fill();
  }
  context.restore();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, colour, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = colour;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawSky(state, palette, time) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, palette.skyTop);
    gradient.addColorStop(1, palette.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const dusk = duskOf(state.settled);
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.5 + star.twinkle);
      context.globalAlpha = (0.35 + 0.65 * (1 - dusk) * 0.5 + 0.3 * dusk) * twinkle;
      context.fillStyle = palette.stars;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, TWO_PI);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawMoon(palette, dusk) {
    // A soft halo, then the sleeping moon: closed eyes and a small calm mouth.
    const halo = context.createRadialGradient(MOON.x, MOON.y, MOON.radius * 0.4, MOON.x, MOON.y, MOON.radius * 1.9);
    halo.addColorStop(0, palette.moon);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    context.globalAlpha = 0.16 * (1 - dusk * 0.6);
    context.fillStyle = halo;
    context.fillRect(MOON.x - MOON.radius * 2, MOON.y - MOON.radius * 2, MOON.radius * 4, MOON.radius * 4);
    context.globalAlpha = 1;
    context.fillStyle = palette.moon;
    context.beginPath();
    context.arc(MOON.x, MOON.y, MOON.radius, 0, TWO_PI);
    context.fill();
    context.fillStyle = palette.moonShade;
    context.beginPath();
    context.arc(MOON.x + MOON.radius * 0.34, MOON.y - MOON.radius * 0.3, MOON.radius * 0.2, 0, TWO_PI);
    context.arc(MOON.x - MOON.radius * 0.42, MOON.y + MOON.radius * 0.42, MOON.radius * 0.14, 0, TWO_PI);
    context.fill();
    // Closed eyes: two gentle downward arcs.
    context.strokeStyle = palette.moonShade;
    context.lineWidth = 5;
    context.lineCap = 'round';
    for (const eyeX of [MOON.x - MOON.radius * 0.38, MOON.x + MOON.radius * 0.38]) {
      context.beginPath();
      context.arc(eyeX, MOON.y - MOON.radius * 0.05, MOON.radius * 0.2, Math.PI * 0.15, Math.PI * 0.85);
      context.stroke();
    }
    context.beginPath();
    context.arc(MOON.x, MOON.y + MOON.radius * 0.42, MOON.radius * 0.16, Math.PI * 0.15, Math.PI * 0.85);
    context.stroke();
  }

  function drawRing(state, palette, isHome) {
    context.strokeStyle = palette.ring;
    context.lineWidth = 10;
    context.beginPath();
    context.arc(RING.centreX, RING.centreY, (RING.inner + RING.outer) / 2, 0, TWO_PI);
    context.stroke();
    for (let slot = 0; slot < DIALS; slot += 1) {
      const dial = state.dials[slot];
      const pose = slotPose(slot);
      // The home mark: a small gold tick just outside the dial, where the glyph belongs.
      context.save();
      context.translate(pose.x, pose.y);
      context.rotate(pose.outward);
      context.fillStyle = dial.settled ? palette.gold : palette.muted;
      context.beginPath();
      context.moveTo(0, -RING.dial - 16);
      context.lineTo(-7, -RING.dial - 4);
      context.lineTo(7, -RING.dial - 4);
      context.closePath();
      context.fill();
      // The dial itself, its glyph turned by the dial's angle.
      const lit = slot === state.active && state.phase === 'play';
      context.fillStyle = dial.settled ? palette.dialSettled : lit ? palette.dialLit : palette.dial;
      context.beginPath();
      context.arc(0, 0, RING.dial, 0, TWO_PI);
      context.fill();
      if (lit) {
        context.strokeStyle = isHome ? palette.gold : palette.text;
        context.lineWidth = isHome ? 5 : 3;
        context.beginPath();
        context.arc(0, 0, RING.dial + 6, 0, TWO_PI);
        context.stroke();
      }
      context.rotate(dial.angle * Math.PI / 180);
      drawGlyph(context, slot, RING.dial * 1.15, dial.settled ? palette.gold : palette.text);
      context.restore();
    }
  }

  function drawBreathCircle(state, palette, time) {
    const cycle = BREATH.inSeconds + BREATH.outSeconds;
    const into = state.breathTime % cycle;
    const breathingIn = into < BREATH.inSeconds;
    const progress = breathingIn ? into / BREATH.inSeconds : 1 - (into - BREATH.inSeconds) / BREATH.outSeconds;
    // Ease the swell so it never jumps: a slow sine over the breath.
    const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
    const radius = MOON.radius + 30 + eased * 150;
    context.strokeStyle = palette.gold;
    context.globalAlpha = 0.25 + 0.55 * eased;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(MOON.x, MOON.y, radius, 0, TWO_PI);
    context.stroke();
    context.globalAlpha = 1;
    context.textBaseline = 'alphabetic';
    text(breathingIn ? 'Breathe in…' : 'Breathe out…', FIELD.width / 2, 640, 44, palette.text, 'center');
    text(`Slow breath ${Math.min(state.breathsDone + 1, BREATH.breaths)} of ${BREATH.breaths}`, FIELD.width / 2, 684, 22, palette.muted, 'center');
    void time;
  }

  function drawPanel(title, lines, prompt, palette) {
    const width = 640;
    const height = 150 + lines.length * 34 + 64;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = palette.panel;
    context.globalAlpha = 0.92;
    context.fillRect(x, y, width, height);
    context.globalAlpha = 1;
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 74, 52, palette.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 132 + index * 34, 22, palette.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 24, palette.gold, 'center');
  }

  const TITLE_LINES = [
    'One slow puzzle to switch off with.',
    'Turn the lit dial with ← → or drag it, until its glyph points home,',
    'then press Space or click to settle it. Each settled dial dims the room',
    'and quiets the hum, until only breathing is left.',
  ];
  const NIGHT_LINES = [
    'The room is dark, the hum is quiet, and the puzzle is done.',
    'Sleep well.',
  ];

  /** Paint one frame: sky, moon and ring, then the HUD or a panel for the screen. */
  function draw(state, screen, info, time) {
    const dusk = duskOf(state.settled);
    const palette = paletteAt(dusk);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = palette.skyBottom;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state, palette, time);
    drawMoon(palette, dusk);
    drawRing(state, palette, info.isHome);
    context.textBaseline = 'alphabetic';
    if (screen === SCREEN_TITLE) {
      drawPanel('Lullock', TITLE_LINES, 'Press Space or click to begin', palette);
      return;
    }
    if (screen === SCREEN_BREATH) {
      drawBreathCircle(state, palette, time);
      return;
    }
    if (screen === SCREEN_NIGHT) {
      drawPanel('Good night', NIGHT_LINES, 'Press Space to begin again', palette);
      return;
    }
    // Play: a quiet line of progress, and the hint that matters right now.
    text(`${state.settled} of ${DIALS} dials settled — the room grows darker and quieter`, FIELD.width / 2, 52, 22, palette.muted, 'center');
    if (info.isHome) {
      text('It is home — press Space or click to settle it', FIELD.width / 2, 640, 26, palette.gold, 'center');
    } else {
      text('← → or drag turns the lit dial · click a dial to light it · M mutes the hum', FIELD.width / 2, 640, 20, palette.muted, 'center');
    }
    if (info.muted) text('Muted', FIELD.width - 24, 52, 20, palette.muted, 'right');
  }

  /** A pointer's client position as a point on the 1280x720 field, or null outside it. */
  function fieldPoint(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * ratio;
    const y = (clientY - rect.top) * ratio;
    const fieldX = (x - view.x) / view.scale;
    const fieldY = (y - view.y) / view.scale;
    if (fieldX < 0 || fieldX > FIELD.width || fieldY < 0 || fieldY > FIELD.height) return null;
    return { x: fieldX, y: fieldY };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, slotPose, fieldPoint };
}

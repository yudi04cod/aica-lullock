// The puzzle itself: eight dials ring a sleeping moon. Each dial starts turned away from
// home; the player turns the lit dial until its glyph points outward, then settles it.
// Every settled dial darkens the room one step (dusk) and the hum follows. When the last
// dial settles the session moves into its breathing cue, then to good night.

import { BREATH, DIALS, RING, SETTLE_TOLERANCE, TURN_SPEED } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_NIGHT = 2;

/** How far from home, in degrees, a fresh dial starts: never already home, never upside down. */
const START_OFFSETS = [30, 45, 60, 75, 90, 105, 120, 135, 150];

/** Wrap an angle to the range -180..180. */
export function wrapAngle(degrees) {
  let value = degrees % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return value;
}

/** The room's dusk from the settled count: 0 at the start, 1 when every dial is home. */
export function duskOf(settled) {
  return settled / DIALS;
}

export function createWorld(random) {
  const state = {
    phase: 'play',
    dials: [],
    active: 0,
    settled: 0,
    breathTime: 0,
    breathsDone: 0,
    stars: [],
  };

  function shuffleDialStarts() {
    const offsets = [...START_OFFSETS];
    for (let index = offsets.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [offsets[index], offsets[swap]] = [offsets[swap], offsets[index]];
    }
    return offsets.slice(0, DIALS);
  }

  function reset() {
    const offsets = shuffleDialStarts();
    state.dials = offsets.map((offset, index) => ({
      slot: index,
      // Home is the glyph pointing outward; the dial starts turned either way.
      angle: random() < 0.5 ? offset : -offset,
      settled: false,
    }));
    state.active = 0;
    state.settled = 0;
    state.phase = 'play';
    state.breathTime = 0;
    state.breathsDone = 0;
    state.stars = [];
    for (let index = 0; index < 90; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = RING.outer + 24 + random() * 150;
      state.stars.push({
        x: RING.centreX + Math.cos(angle) * radius,
        y: RING.centreY + Math.sin(angle) * radius * 0.72,
        radius: 0.8 + random() * 1.6,
        twinkle: random() * Math.PI * 2,
      });
    }
  }

  /** The dial the player is turning now, or null once every dial is settled. */
  function activeDial() {
    return state.active < DIALS ? state.dials[state.active] : null;
  }

  /** True when the lit dial is close enough to home to settle. */
  function activeIsHome() {
    const dial = activeDial();
    return dial !== null && Math.abs(wrapAngle(dial.angle)) <= SETTLE_TOLERANCE;
  }

  /** Turn the lit dial by `degrees` (positive turns it clockwise); settled dials do not move. */
  function turnActive(degrees) {
    const dial = activeDial();
    if (dial === null || dial.settled) return;
    dial.angle = wrapAngle(dial.angle + degrees);
  }

  /** Settle the lit dial when it is home; returns true when a dial settled. */
  function settleActive() {
    const dial = activeDial();
    if (dial === null || !activeIsHome()) return false;
    dial.settled = true;
    dial.angle = 0;
    state.settled += 1;
    if (state.settled >= DIALS) {
      state.phase = 'breath';
      state.active = DIALS;
    } else {
      state.active = state.dials.findIndex((candidate) => !candidate.settled);
    }
    return true;
  }

  /** Light a dial by its slot, when it is not settled yet. */
  function lightDial(slot) {
    const dial = state.dials[slot];
    if (dial && !dial.settled) state.active = slot;
  }

  /** Advance the world one fixed step; returns EVENT_* flags for the loop to announce. */
  function step(dt, direction) {
    if (state.phase === 'play') {
      turnActive(direction * TURN_SPEED * dt);
      return 0;
    }
    if (state.phase === 'breath') {
      state.breathTime += dt;
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      const done = Math.floor(state.breathTime / cycle);
      if (done !== state.breathsDone) {
        state.breathsDone = done;
        if (done >= BREATH.breaths) {
          state.phase = 'night';
          return EVENT_NIGHT;
        }
      }
    }
    return 0;
  }

  /** Seconds into the current breath, and whether this breath is an in-breath. */
  function breathPhase() {
    const cycle = BREATH.inSeconds + BREATH.outSeconds;
    const into = state.breathTime % cycle;
    return { into, breathingIn: into < BREATH.inSeconds };
  }

  reset();
  return { state, reset, activeDial, activeIsHome, turnActive, settleActive, lightDial, step, breathPhase };
}

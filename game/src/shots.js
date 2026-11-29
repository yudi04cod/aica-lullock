// The screenshot scenes behind ?shot=start|dimmed|breath. Each one plays the real rules
// forward from a fresh world, steered by a simple autopilot (turn the lit dial toward
// home, settle it when it is there), so the frame is what a short session really looks
// like and the same seed always gives the same frame.
import { DIALS, SETTLE_TOLERANCE, STEP, TURN_SPEED } from './config.js';
import { wrapAngle } from './world.js';
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Seconds the title scene idles before its frame is taken. */
const START_SECONDS = 4;
/** Dials settled in the dimmed scene: most of the room is dark by then. */
const DIMMED_SETTLED = 6;
/** Seconds into the breathing cue for its frame: mid-way through the first slow breath in. */
const BREATH_SECONDS = 3.5;
const MAX_SECONDS = 600;

/** Turn the lit dial toward home at full turning speed, settling it when it arrives. */
function autopilotStep(world) {
  const dial = world.activeDial();
  if (dial === null) return;
  const error = wrapAngle(dial.angle);
  if (Math.abs(error) <= SETTLE_TOLERANCE) {
    world.settleActive();
    return;
  }
  const direction = error > 0 ? -1 : 1;
  world.turnActive(direction * TURN_SPEED * STEP);
}

/** Advance the world until `settled` dials are home, or the step cap is reached. */
function settleCount(world, settled) {
  for (let index = 0; index < MAX_SECONDS / STEP && world.state.settled < settled; index += 1) {
    autopilotStep(world);
  }
}

/**
 * Set `world` to the named scene (start, dimmed or breath; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'dimmed') {
    settleCount(world, DIMMED_SETTLED);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath') {
    settleCount(world, DIALS);
    for (let index = 0; index < BREATH_SECONDS / STEP; index += 1) {
      world.step(STEP, 0);
    }
    return { screen: SCREEN_BREATH };
  }
  for (let index = 0; index < START_SECONDS / STEP; index += 1) {
    world.step(STEP, 0);
  }
  return { screen: SCREEN_TITLE };
}

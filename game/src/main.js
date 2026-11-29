// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves between four screens: title, play, breathing cue and good
// night. Settling a dial dims the room and quiets the hum; nothing here scores, times
// or fails the player.
//
// ?seed=N fixes the dials' starting turns. ?shot=start|dimmed|breath (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { DIALS, DRAG_TURN, RING, STEP } from './config.js';
import { createRandom } from './random.js';
import { EVENT_NIGHT, createWorld, duskOf } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createSound } from './sound.js';
import { createRenderer, SCREEN_BREATH, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, { isHome: false, muted: false }, 4);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let clock = 0;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    world.reset();
    screen = SCREEN_PLAY;
    sound.unlock();
    sound.setDusk(0);
    announce('Playing. Turn the lit dial until its glyph points home, then settle it.');
  }

  function beginAgain() {
    world.reset();
    screen = SCREEN_PLAY;
    sound.setDusk(0);
    announce('Playing again. Turn the lit dial until its glyph points home, then settle it.');
  }

  function finishSession() {
    screen = SCREEN_NIGHT;
    announce('Good night. The puzzle is done. Press Space to begin again.');
  }

  /** Which dial, if any, sits under a point on the field. */
  function dialAt(point) {
    if (point === null) return -1;
    for (let slot = 0; slot < DIALS; slot += 1) {
      const pose = renderer.slotPose(slot);
      const dx = point.x - pose.x;
      const dy = point.y - pose.y;
      if (dx * dx + dy * dy <= (RING.dial + 10) * (RING.dial + 10)) return slot;
    }
    return -1;
  }

  let pressMoved = false;
  const input = createInput(canvas, {
    press(clientX, clientY) {
      sound.unlock();
      pressMoved = false;
      void clientX;
      void clientY;
    },
    drag(dx) {
      if (screen !== SCREEN_PLAY) return;
      pressMoved = true;
      world.turnActive(dx * DRAG_TURN);
    },
    release(clientX, clientY) {
      if (screen !== SCREEN_PLAY) return;
      const slot = dialAt(renderer.fieldPoint(clientX, clientY));
      if (pressMoved) return;
      if (slot === world.state.active) {
        if (world.settleActive()) settleDone();
      } else if (slot >= 0) {
        world.lightDial(slot);
      }
    },
  });

  function settleDone() {
    sound.chime();
    sound.setDusk(duskOf(world.state.settled));
    if (world.state.phase === 'breath') {
      screen = SCREEN_BREATH;
      announce('All eight dials are home. Three slow breaths now.');
    } else {
      announce(`${world.state.settled} of ${DIALS} dials settled. The room grows darker and quieter.`);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound muted.' : 'Sound on.');
    }
    if (!(actions & ACTION_CONFIRM)) return;
    sound.unlock();
    if (screen === SCREEN_TITLE) beginSession();
    else if (screen === SCREEN_NIGHT) beginAgain();
    else if (screen === SCREEN_PLAY && world.settleActive()) settleDone();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen !== SCREEN_TITLE) {
      // Play and the breathing cue both advance on fixed steps; the title scene stays still.
      while (accumulator >= STEP) {
        const events = world.step(STEP, screen === SCREEN_PLAY ? input.direction() : 0);
        if (events & EVENT_NIGHT) finishSession();
        accumulator -= STEP;
      }
    }
    accumulator = 0;
    clock += 1 / 60;
    renderer.draw(world.state, screen, { isHome: world.activeIsHome(), muted: sound.isMuted() }, clock);
  }

  // Leaving the tab pauses nothing (there is nothing to lose), but the hum follows the tab.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.setDusk(duskOf(world.state.settled));
  });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

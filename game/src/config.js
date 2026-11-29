// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
//
// Lullock is one slow session: eight small dials ring a sleeping moon. Turn the lit dial
// until its glyph points outward to its home mark, then settle it. Every settled dial
// dims the room a little and quiets the hum a little. When the eighth dial settles the
// session closes on a short breathing cue. No score, no timer, no fail state.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The eight dials and the ring they sit on. */
export const DIALS = 8;
export const RING = { centreX: 640, centreY: 350, inner: 168, outer: 296, dial: 52 };
export const MOON = { x: 640, y: 350, radius: 118 };

/** How fast a dial turns while a key is held, in degrees a second: slow on purpose. */
export const TURN_SPEED = 26;
/** How close to home, in degrees, a dial must be before it can settle. */
export const SETTLE_TOLERANCE = 8;
/** Degrees a drag of one pixel turns the lit dial. */
export const DRAG_TURN = 0.22;

/** One breath in the closing cue: seconds breathing in, then seconds breathing out. */
export const BREATH = { inSeconds: 5, outSeconds: 5, breaths: 3 };

/** The room at the start of the session (dusk 0) and at its darkest (dusk 1). */
export const PALETTE = {
  bright: {
    skyTop: '#3a4668',
    skyBottom: '#232c49',
    stars: '#e8e4d2',
    moon: '#f2e7c6',
    moonShade: '#d9c99a',
    ring: '#4c5a7d',
    dial: '#5d6d94',
    dialSettled: '#7d8aa8',
    dialLit: '#8fa0c4',
    gold: '#e9c979',
    text: '#efe9d6',
    muted: '#aab1c6',
    panel: '#2b3350',
  },
  dim: {
    skyTop: '#0a0e1d',
    skyBottom: '#05070f',
    stars: '#c9c4ae',
    moon: '#8d835f',
    moonShade: '#6b6247',
    ring: '#1c2338',
    dial: '#232b42',
    dialSettled: '#2f3a55',
    dialLit: '#3a4666',
    gold: '#8a7440',
    text: '#8f8871',
    muted: '#5d6278',
    panel: '#10142a',
  },
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

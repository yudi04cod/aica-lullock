// Sound, all of it synthesized in the browser: a soft low hum that fades as the room
// dims, and a short warm chime each time a dial settles. Nothing is loaded from a file,
// and nothing plays until the player first presses a key or clicks, so a quiet page
// load stays quiet. M toggles it off and on again.

/** The hum's loudness at the start of the session; it falls to a tenth of this by night. */
const HUM_START = 0.05;
const HUM_END = 0.005;
const CHIME_NOTES = [523.25, 659.25, 783.99];

export function createSound() {
  let context = null;
  let master = null;
  let humGain = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (started) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 1;
      master.connect(context.destination);

      // The hum: two low sines a fifth apart, breathing very slowly through a shared gain.
      humGain = context.createGain();
      humGain.gain.value = HUM_START;
      humGain.connect(master);
      for (const [frequency, level] of [[110, 0.5], [164.81, 0.28]]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        const voiceGain = context.createGain();
        voiceGain.gain.value = level;
        voice.connect(voiceGain);
        voiceGain.connect(humGain);
        voice.start();
      }
      // A slow swell on the hum, one rise and fall every sixteen seconds.
      const swell = context.createOscillator();
      swell.frequency.value = 1 / 16;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.25;
      swell.connect(swellGain);
      swellGain.connect(humGain.gain);
      swell.start();
      started = true;
      return true;
    } catch {
      return false;
    }
  }

  return {
    /** Start the hum after a player gesture; safe to call before any gesture. */
    unlock() {
      if (ensure() && context.state === 'suspended') context.resume().catch(() => {});
    },
    /** Follow the room's dusk: 0 at the start of the session, 1 at its darkest. */
    setDusk(dusk) {
      if (!started) return;
      const level = HUM_START + (HUM_END - HUM_START) * dusk;
      humGain.gain.setTargetAtTime(level, context.currentTime, 1.5);
    },
    /** A soft three-note chime when a dial settles. */
    chime() {
      if (!started) return;
      const now = context.currentTime;
      for (let index = 0; index < CHIME_NOTES.length; index += 1) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = CHIME_NOTES[index];
        const voiceGain = context.createGain();
        const start = now + index * 0.09;
        voiceGain.gain.setValueAtTime(0, start);
        voiceGain.gain.linearRampToValueAtTime(0.12, start + 0.03);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
        voice.connect(voiceGain);
        voiceGain.connect(master);
        voice.start(start);
        voice.stop(start + 1.5);
      }
    },
    /** Mute or unmute everything; returns the new muted state. */
    toggleMute() {
      muted = !muted;
      if (started) master.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.1);
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}

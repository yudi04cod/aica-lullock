// Keyboard and pointer input. Held keys turn the lit dial; one-shot presses (begin,
// settle, again) are queued as bit flags and taken once by the loop, so a press between
// two frames is never lost and never counted twice. Clicking a dial lights it; dragging
// sideways turns it; clicking the lit dial when it is home settles it.

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const MUTE = new Set(['KeyM']);

export function createInput(target, onPointer) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastX = 0;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
  });

  target.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    onPointer.press(event.clientX, event.clientY);
  });
  window.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    if (dx !== 0) onPointer.drag(dx);
  });
  window.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    onPointer.release(event.clientX, event.clientY);
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}

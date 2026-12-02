// Night Bus 03:00 — keyboard and mouse input. Arrow keys / A D steer between
// the three lanes, Space honks, a mouse click on a lane drives the bus there.

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    honk: false,          // true for exactly one frame when pressed
    honkHeld: false,
    clickLane: -1,        // lane index a click asked for, -1 when none
    anyKey: false,        // any key this frame (title screen start)
    restart: false,       // R pressed this frame
    mute: false,          // M pressed this frame
    _pressed: new Set(),
  };

  const laneFromX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 960;
    if (x < 380) return 0;
    if (x < 580) return 1;
    return 2;
  };

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.anyKey = true;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
    if (e.code === 'Space') { e.preventDefault(); input.honk = true; input.honkHeld = true; }
    if (e.code === 'KeyR') input.restart = true;
    if (e.code === 'KeyM') input.mute = true;
    if (e.code === 'Enter') input.anyKey = true;
    input._pressed.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
    if (e.code === 'Space') input.honkHeld = false;
    input._pressed.delete(e.code);
  });
  canvas.addEventListener('mousedown', (e) => {
    input.clickLane = laneFromX(e.clientX);
    input.anyKey = true;
  });
  // Keep the page from scrolling when the game has the keys.
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  });

  // One-frame flags clear themselves after the update reads them.
  input.endFrame = () => {
    input.honk = false;
    input.clickLane = -1;
    input.anyKey = false;
    input.restart = false;
    input.mute = false;
  };
  return input;
}

// Forwards input events to the parent 3D scene (MonitorScreen.ts in the main site).
// The parent re-dispatches them so the camera, mouse state and keyboard sounds
// keep working while the cursor is inside the monitor iframe.

// Only the portfolio itself may receive these (they include every key typed in the OS).
// The dev server runs on another port than the 3D site, so it allows any origin.
const PARENT_ORIGIN = import.meta.env.DEV ? '*' : window.location.origin

export function startParentBridge() {
  if (window.parent === window) return

  const post = (data: Record<string, unknown>) => window.parent.postMessage(data, PARENT_ORIGIN)

  window.addEventListener('mousemove', (e) =>
    post({ type: 'mousemove', clientX: e.clientX, clientY: e.clientY }),
  )
  window.addEventListener('mousedown', () => post({ type: 'mousedown' }))
  window.addEventListener('mouseup', () => post({ type: 'mouseup' }))
  window.addEventListener('keydown', (e) => post({ type: 'keydown', key: e.key }))
  window.addEventListener('keyup', (e) => post({ type: 'keyup', key: e.key }))
}

// Power events for the 3D scene: it plays the matching sounds, moves the camera
// out of the monitor while the computer is off, and back in when it's switched on
export type PowerEvent = 'shutdown' | 'restart' | 'off' | 'on' | 'post'

export function notifyParent(event: PowerEvent) {
  if (window.parent === window) return
  window.parent.postMessage({ type: 'os', event }, PARENT_ORIGIN)
}

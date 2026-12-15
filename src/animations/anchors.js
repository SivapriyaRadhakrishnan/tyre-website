/**
 * 3D → screen anchor bus.
 *
 * Named points attached to the tyre (see TyreAnchors in components/TyreCanvas.jsx) are
 * projected to viewport pixels every frame, right after the camera moves. DOM overlays such
 * as callout lines subscribe and update in the same frame, so labels stay glued to the tyre
 * at any screen size and during camera moves.
 */

/** id -> { x, y, visible } in viewport (client) pixels. */
export const anchorPositions = new Map()

const listeners = new Set()

export function onAnchorsUpdate(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function emitAnchors() {
  for (const fn of listeners) fn(anchorPositions)
}

/**
 * Anchor points in the tyre's local (non-spinning) frame. Radius 1, axle along Z,
 * wheel face toward +Z. With yaw = π/2 the tread facing the camera is local −X.
 */
export const anchorPoints = {
  center: [0, 0, 0],
  top: [0, 1, 0],

  // Performance: points on the tread face (front-facing view)
  grip: [-0.94, 0.34, -0.13],
  control: [-0.94, -0.34, -0.13],
  durability: [-0.94, 0.34, 0.14],
  weather: [-0.94, -0.34, 0.14],

  // Technology: close-up points
  tread: [-0.87, 0.48, -0.02],
  compound: [-0.97, -0.2, 0.2],
  sidewall: [-0.38, 0.74, 0.31],
  structure: [-0.46, -0.46, 0.29],
}

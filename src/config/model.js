/**
 * 3D tyre model configuration.
 *
 * To use a production model:
 *   1. Put the file in /public/models/ (e.g. /public/models/tyre.glb), ideally Draco- or
 *      Meshopt-compressed with KTX2/WebP textures (target < 3 MB).
 *   2. Set `url` below, or set VITE_TYRE_MODEL_URL in a .env file.
 *   3. Set `axis` to the axle direction of the model as exported, so it can be aligned to
 *      the storyboard's convention (axle along Z, wheel face toward +Z).
 *   4. If the model has a non-rotating part (brake caliper), list its node names in
 *      `staticNodes` so it does not spin with the wheel.
 *
 * The model is auto-centred and scaled to radius 1, so the storyboard keyframes keep working.
 */
export const modelConfig = {
  url: import.meta.env.VITE_TYRE_MODEL_URL || null, // e.g. '/models/tyre.glb'
  axis: 'z', // 'x' | 'y' | 'z': the model's axle axis as authored
  flip: false, // set true if the wheel face points to −axis
  draco: false, // true if Draco compressed (decoder loaded from /draco/ — copy from three/examples/jsm/libs/draco)
  staticNodes: [], // e.g. ['Caliper']
}

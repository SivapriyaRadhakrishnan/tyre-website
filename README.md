# Tyre website — cinematic 3D homepage

React 19 + Vite, Three.js via React Three Fiber / drei, GSAP ScrollTrigger.

```bash
npm install
npm run dev      # development
npm run build    # production build → dist/
npm run preview  # serve the build
```

## How the continuous tyre animation works

```
scroll ──► scrollController.js ──► story.target (fractional keyframe index)
                                        │
TyreCanvas.jsx  (one fixed, persistent <Canvas>)
  └─ SceneDirector useFrame:
       damp story.current → sampleStory() → tyre rig, camera (+ lens shift), lights, fx
       └─ project tyre anchor points → anchors.js bus → <Callouts> DOM lines (same frame)
```

- **`src/animations/animationConfig.js`**: the storyboard. One ordered keyframe list
  (tyre position/yaw/scale, camera position/target/fov, lens shift, lights, effects), each
  pinned to a section by id. `tablet` / `mobile` overrides per keyframe. Edit this file to
  re-choreograph the film.
- **`src/animations/scrollController.js`**: measures keyframe scroll positions from the DOM,
  maps scroll → keyframe index, and samples interpolated state. Pure function of scroll, so
  fast/reverse scrolling and mid-page reloads never jump.
- **`src/components/TyreCanvas.jsx`**: the single canvas + scene director. Lazy-loaded
  (separate chunk) so the page shell paints first.
- **`src/components/TyreModel.jsx`**: the one tyre. Loads a GLB when configured, otherwise
  renders the procedural stand-in.
- **`src/components/Callouts.jsx`**: SVG leader lines / labels glued to 3D anchor points
  (`src/animations/anchors.js`). On tablet/mobile they become numbered markers + a list.

Performance and Technology are tall sticky "stages" (`.stage__sticky`) whose scroll progress
drives both the tyre keyframes and the callout drawing.

## Assets still needed

| Asset | Where | Notes |
| --- | --- | --- |
| **Production tyre GLB** | `public/models/tyre.glb`, then set `url` in `src/config/model.js` (or `VITE_TYRE_MODEL_URL`) | The current tyre is a procedural stand-in for layout and animation work. Target < 3 MB: Draco/Meshopt geometry, KTX2/WebP textures (base colour, normal, ORM), separate wheel/tyre meshes, caliper as its own node (`staticNodes`). |
| Logo files | `src/components/Logo.jsx` | Current logo is a placeholder from the design reference. |
| Category photography | `src/data/categories.js` → `image: { avif, webp, fallback, alt }` | Vector tread graphics shown until supplied. |
| Product images + real data | `src/data/products.js` | Placeholder products. |
| Partner logos | `src/data/partners.js` → `logo` | Placeholder wordmarks. |
| Company copy & figures | `src/data/about.js` | **Placeholder stats: confirm before publishing.** |
| Contact details & socials | `src/config/site.js` | Enquire Now = `mailto:`, Contact Us = `tel:`. |

## Routing

`src/routes.jsx` registers `/products`, `/products/:slug`, `/technology`, `/about`, `/contact`
with a placeholder page. The production host must rewrite unknown paths to `/index.html`.

## Performance notes

- DPR capped per breakpoint and lowered automatically by drei `PerformanceMonitor`.
- Mobile: no reflective floor, fewer smoke sprites, lower geometry density.
- No React re-renders on scroll; all per-frame work is imperative.
- `prefers-reduced-motion`: no idle motion or smoothing; text reveals without movement.
- Only featured products are bundled; the full catalogue should be fetched on `/products`.

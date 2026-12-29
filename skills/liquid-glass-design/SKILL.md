---
name: liquid-glass-design
description: Build physically convincing Apple-style liquid glass interfaces using coordinated CSS and JavaScript, powered by the Snell Glass optical engine. Focus on physical thickness, curved bevels, sidewalls, Snell's-law refraction, environmental reflections, geometry-aware lighting, responsive press, lift, drag, elastic expansion, split and merge interactions, and rigorous screenshot-based visual QA. Use for translucent, refractive, frosted or glass-like UI, especially when ordinary glassmorphism looks flat, milky or artificial.
---

# Liquid Glass Design

## Shared material, component-specific behavior

Before choosing a preset, trace the interaction from entry to dismissal. Follow [Surface and state review](references/surface-review.md) for every independently floating surface, including those revealed several interactions deep. Derive silhouette, transmission, reflection, layout and feedback from the supplied target at its actual display scale. Treat failed examples separately. Reference observations take priority over the recipes, numeric values and platform presets below.

Keep related surfaces consistent in lighting and backdrop response. Derive thickness and diffusion separately for each shape. Keep ordinary content inside glass crisp and flat. Check the complete composition in context.

Choose feedback by role using [Component motion](references/component-motion.md). A highlight, glyph change or contrast shift can be sufficient. Include growth, elastic drag or rebound only when supported by the component's behavior or reference. Keep hit regions stable.

For native buttons use the optional [glass-motion.js](engine/glass-motion.js) with the optical engine and stylesheet. See the [working example](references/motion-example.html). Reuse the dedicated track, hold and selection controllers for their own gestures. Verify a quick tap, a held press, an interrupted transition and reduced motion.

### Clear and colored action pills

For a clear secondary action beside a vivid primary action, follow [Paired glass actions](references/component-motion.md#paired-glass-actions) and use the [interactive reference](references/motion-example.html). Start with the actual scene under both controls. A strong tint should preserve changes in the light transmitted from that scene. Match the height, bevel, optical depth, and shadow softness to the reference before tuning the press animation. Reproduce the user's viewport and compare the result at rest and under pressure. A silhouette with a rim alone fails this check.

## Floating assistant over a photograph

For a bridge-style assistant, use a supplied reference covering input, thinking, merge, answer and idle states; ask for a clean backdrop when absent. Apply this recipe only to that visual family. The user's reference takes priority.

Load engine/snell-lens-webgl.js then engine/assistant.js as classic scripts. Use one full-stage canvas and a transparent HTML control layer. With a decoded clean photo or video and a sized stage, initialize as follows.

```js
const frame = state => assistantFrame(stage.clientWidth, stage.clientHeight, state)
const lens = SnellLensWebGL.create({container:stage, background:photo, ...frame({})})
// On animation frames and resize, pass the entire current state.
function paint(state) {
  const box = frame(state)
  lens?.update(box)
  return box // position the control layer at box.x, box.y with translate(-50%,-50%)
}
```

- Use a photographic dusk scene with a strong vertical landmark behind the left third of the open lens and small lights crossing its bottom edge. Request or flag a missing clean plate. Never bake the recorded UI into the background.
- Keep the center fixed. Animate open from 0 to 1 over roughly 400 ms with ease-out. Fade in content near full width. Inset by 7% of panel width. Place the prompt around 35% height and translucent suggestion buttons around 65%. On narrow screens override the desktop anchor with x=.5 and size the panel for readable type and touch targets.
- On submit fade controls out before closing. Raise thinking to 1, rotate six lights, then animate merge to 1 before reopening with the answer. On dismiss briefly pulse flash near half width. Use the real response lifecycle. Respect reduced motion with immediate transitions and no flash.
- Compare at equal stage size. Look for a nearly black upper band, sharper detail through the clear base than outside, a moving colored wave confined to idle, and a legible answer. Check the midpoint for clipping and center drift. Adjust the photo crop and exposure before increasing rim light.

### Assistant motion and scene checks

Use `assistantMotion(mode, elapsedMs, openingAtStart, reducedMotion)` in each frame. Pass its result to `assistantFrame`. Modes are idle, prompt, thinking, reply and closing. Reset the clock on each change. Hide controls over the first 75 ms of a dismissal. After a reply is ready, allow the six lights to converge for 420 ms and hold the center light for about 520 ms. The example begins merging at 1550 ms and switches to reply at 2490 ms. For asynchronous work, hold the orbit until data arrives. Suppress ribbonMix in thinking and reply. Switch closing to idle at 530 ms. Skip waits with reduced motion.

Apply the returned reveal fraction as a horizontal gradient mask over the reply, moving its opaque stop from −24% to 100% with a 24% fade. Keep the final glyphs sharp. Compare the ribbon width at several phases, look for a bright tapered center during collapse, and check that light fades into the sides.

For this bridge composition, place the near tower at the left third of the open lens and track a row of lights across the lower bevel. For shifting focus, blend background blur across near and far regions using a depth mask or a scene-specific approximation. Keep refracted sampling sharper. Check canvas and control bounds in CSS pixels at 1× and 2× after resize and mid-morph. The engine sizes its generated canvas to 100% of the host. Give a supplied canvas the same CSS width and height.

Build convincing three-dimensional optical glass interfaces from first principles using a coordinated **CSS + JavaScript architecture**.

The objective is NOT to apply a translucent background and call it glass.

The objective is to reproduce the visual behavior of a physical optical material inside an interactive interface.

The implementation uses **CSS + JavaScript across 3 optical rendering tiers** (pick the right tier *before* writing code):

- **Tier 3 — WebGL1 SDF Hero Lens (`engine/snell-lens-webgl.js` / `SnellGlass.createWebGLLens()`):** **Primary path** for morphing hero lenses, floating assistant orbs, curved thick capsules over photos/canvases/live video, chromatic Snell refraction, asymmetric obsidian smoke absorption, and internal volumetric light (plasma horizon ribbon, merging thinking dots, collapse flash). Test on the target browser.
- **Tier 2 — Position-Matched Clone Refraction (`SnellGlass.createCloneRefraction()`):** **Chromium/Blink-safe DOM fallback** when real SVG Snell refraction is required over a controlled static DOM backdrop. Applies `filter: url(#…)` to a clipped viewport wrapping a sanitized clone (never `backdrop-filter: url(#…)`).
- **Tier 1 — CSS + SVG (`engine/snell-glass.css` + `attachSnellRim()`):** Standard static macOS chrome (menus, toolbars, cards, sheets, track controls) using layered geometry, airy `0.5px` CSS hairlines, DPR-native specular rims, and SVG displacement where supported.

> **Browser reality check (Blink/Chromium):** `CSS.supports("backdrop-filter", "url(#x)")` returns `true` in Chrome/Edge/Electron even though Blink **silently skips SVG displacement on backdrop pixels**. Always call `SnellGlass.detectRefractionSupport()` rather than trusting `CSS.supports()`, and route refractive hero/morphing pills to Tier 3 WebGL or Tier 2 clone refraction.

Both layers are required when the component needs actual optical refraction and interactive behavior. Do not replace the optical engine with CSS-only approximations, and do not expect JavaScript filters to construct the entire visual material.

A successful implementation must communicate:

- Physical thickness.
- Curved and polished geometry.
- Light transmission.
- Geometry-aware refraction.
- Internal reflections.
- Directional surface reflections.
- Environmental interaction.
- Tactile and fluid interaction states.

A component should look like an actual glass object placed inside a digital environment, not a flat interface with a glassmorphism filter.

## Default for controls that switch between sections or modes

For a group of peer options with one persistent selection, use one liquid-glass indicator behind the active option. This applies to segmented controls, tab strips, view and mode pickers, and grouped navigation. Animate the shared indicator as one surface that stretches toward the destination and settles into its bounds. Keep labels and the track stationary. Choose the resting tint, transmission, and label color for the local theme. The smoked pill on a pale track is one palette example.

Follow [Shared Selection](references/shared-selection.md) for implementation, optical layering, and motion checks. For contact-driven segmented controls, use the optional [selection-motion.js](engine/selection-motion.js) controller: one quiet resting indicator lifts into a glass capsule under the pointer, slides between options, and commits the nearest option on release.

# When to Use

Use this skill whenever:

- Creating a liquid glass component or interface.
- Replacing ordinary glassmorphism.
- Creating glass buttons, cards, panels, modals, drawers, docks, menus, controls or overlays.
- Implementing curved glass lenses, polished glass edges or thick translucent surfaces.
- Adding refraction, Fresnel effects, caustics or internal reflections.
- Implementing fluid transitions, gestures or morphing glass shapes.
- Debugging flat, milky, plastic-looking or artificial glass.

# Core Architecture

## 1. CSS: Material and Geometry Layer

CSS is responsible for constructing the visible glass object.

It must define:

- The glass silhouette and corner geometry.
- Front-face transmission and tint.
- Curved bevels and visible sidewalls.
- Inner optical boundaries.
- Directional reflections and highlights.
- Contact shadows and environmental bounce.
- Layer separation between the glass and semantic content.
- Hover, focus, pressed, selected and disabled appearances.

Use CSS custom properties for reusable material parameters.

Example parameter categories:

- `--glass-thickness`
- `--glass-radius`
- `--glass-tint`
- `--glass-opacity`
- `--glass-bevel`
- `--glass-reflection`
- `--glass-edge-intensity`
- `--glass-refraction`

These are design parameters, not universal fixed values. Derive their values from component geometry, environment and material profile.

CSS must consume the optical properties exposed by the JavaScript engine when refraction is enabled.

Do not duplicate optical calculations in CSS.

## 2. JavaScript: Snell Glass Optical Engine

Use the existing `snell-glass.js` as the optical and interaction engine.

Do not recreate its functionality independently in every component.

The engine provides reusable primitives for:

### Optical geometry

- Rounded-box distance calculations.
- Corner-radius calculations.
- Convex squircle profiles.
- Snell's-law refraction and deflection.
- Geometry-derived lens displacement maps.

### SVG optical rendering

- SVG filter and displacement-map construction.
- Per-surface optical filter attachment.
- Refractive rim construction.
- Resize-aware optical map rebuilding.

### Motion and interaction

- Rubber-band motion.
- Stretch deformation.
- Cubic-bezier easing.
- Tweening.
- Canvas-based slider and switch controls.
- Tap, hold and drag gesture handling.
- Hold-action handling.
- Dual-spring indicator motion.

Use the actual public API exposed by the current `snell-glass.js` implementation. Inspect its exports and function signatures before integrating it.

Do not invent new engine methods or assume an API exists.

### Track-control options and rim scheduling

- `tapBloom: false` disables tap-release liquid expansion; the thumb only slides.
- `slideMs` / `slideEase` control travel tween duration and easing; duration scales with distance travelled.
- A switch released after the hold threshold without dragging still toggles; generic `bindTapHoldDrag` hold semantics are unchanged.
- `control.resize(width, height)` rebuilds the canvas at a new size, preserving value and theme (focus is lost).
- `rim.schedule()` defers a rim rebuild to the debounced timer; prefer it when many surfaces change at once (for example theme flips) so the browser paints between rebuilds.
- Inner corner radius derives from each surface's own `--lg-radius` in `.lg-row` and `.lg-indicator`, so per-surface radius overrides stay concentric.
- Rim maps measure `offsetWidth`/`offsetHeight`, so transformed or momentarily scaled surfaces build correct-size maps.
- Specular rim maps (`buildSnellLensMaps` / `attachSnellRim`) render at `dpr` resolution (auto-detected up to `2` in `attachSnellRim`) with a ~1 px dipole Fresnel peak and monotonic inner bevel decay — zero dark border pixels and pure neutral white by default (`chromaticRim: true` opts into subtle rim tinting; real dispersion comes from the RGB SVG `feDisplacementMap` refraction channels). Extra options: `weight` (`"airy"` default tuned to native `0.5px` CSS / `1px` Retina hairlines, or `"standard"` for heavier v9-style rims), `dpr`, `lighting` (`"diagonal"` default at `45°` for cards/menus/sheets, or `"vertical"` at `90°` with `rimFloor: 0` and tighter `3.6–6px` bevel decay for compact toolbar pills & circles), `dipolePower` (default `2.4` diagonal / `2.8` vertical), `rimFloor`, `bevelDecay`, `rimAlphaScale`, `innerBevelScale`, `lightEdgeContrast`. `attachSnellRim` auto-selects `lighting: "vertical"` for `profile: "pill"` or `.lg-surface--toolbar` / `.lg-surface--pill` / `.lg-surface--circle`.
- `attachSnellRim` marks the surface `.is-snell-attached` (and CSS also matches `:has(> .lg-snell-rim)`) so the static CSS fallback `.lg-rim` hides automatically instead of double-stacking into a thick outline.
- **First-open layout & `warm()`:** `attachSnellRim` keeps the CSS `blur(...)` fallback active until the first valid `>= 8px` optical map is written, and bypasses the `100ms` resize debounce on the first `0 -> laid-out` transition (preventing sharp pass-through flashes when reopening hidden surfaces). Still prefer attaching only to laid-out surfaces, or call `rim.warm()` immediately after revealing a `display: none` element; check `rim.isReady()` if gating reveal state.
- **Corner damping & light-mode outer edge:** `buildSnellLensMaps` applies diagonal corner damping (`cornerDamping`, default `true`, numeric `0..0.85` strength) and caps `capScale` at `0.22` (prism) / `0.32` (rim) so edges show clear convex perimeter bending without folding into corner hooks. On light scenes (`darkScene: false`), unlit sides stay quiet (`0.05` floor) with a hairline cool-neutral outer refractive definition (`lightEdgeContrast`, default `1`) instead of chalky all-around white borders.
- **Resting thumb opacity:** `createSnellTrackControl` defaults `restThumbOpacity` to `0.96` so resting switch/slider pills don't pick up 14% track color bleed, and fills the entire contact shadow SDF smoothly (zero hollow bottom crescent). Expanded liquid drag lenses remain fully transparent and refractive.
- `createSnellTrackControl` renders expanded drag droplets with **strictly monotonic inverse-sampling displacement** (zero sign reversals or bow-tie folds), **4-tap rotated-grid premultiplied AA track sampling**, **true transparent Porter-Duff compositing** (no opaque matte `glassBase` blocking background layers), pure **neutral white Fresnel specular rims** (no baked warm/cool tint), and subtle real RGB track dispersion (`opts.dispersion`, default `0.06` switch / `0.05` slider, clamped `0..0.25`). `cavityStrength` now defaults to `0` across **both light and dark** controls (pass an explicit `0..1` value only to opt into tinted cavity darkening). Switches use wider floating proportions (`62×32` compact / `76×38` regular) and a smoother `smoothstep(0.18, 0.82, posNorm)` color crossfade. Pass `compact: true` for dense row layouts (Control Center switches/sliders), and use `control.setTheme(isDark)` to swap track defaults in place.
- `attachSnellRim` composes each per-surface SVG displacement filter **together** with CSS `blur(var(--lg-frost)) saturate(var(--lg-sat)) brightness(var(--lg-bright))` (never wiping out frost/saturation), renders a 3-zone curved bevel (~1 px outer Fresnel peak + 6–12 px meniscus lip + secondary inner bounce, zero dark `tirDark` pixels), and exposes `rim.setOptions(nextOpts)` to update `darkScene`, `lightAngleDeg`, `rimAlphaScale`, or `innerBevelScale` without recreating SVG filter nodes.
- Default JS `lightAngleDeg` is `45` for `"diagonal"` lighting (top-left key light matching CSS `linear-gradient(135deg, ...)`) and `90` for `"vertical"` lighting (top/bottom dipole peaks matching CSS `linear-gradient(180deg, ...)`, with completely quiet horizontal flanks on compact toolbar pills & circles).
- **v11 zero-wireframe dark glass, morph mode & `feImage` spec bounds:** `buildSnellLensMaps` defaults `rimFloor`, `bevelFloor`, and `bounceFloor` to `0` on `darkScene: true` (zero faint outline around shadow flanks) and makes `innerBounce` opt-in (`false` on pills, dark smoked surfaces, and morphing surfaces so no second inner oval seam appears). Pass `morphMode: "raf"` (or `"canvas"`) to `attachSnellRim` to render a native-DPR `<canvas class="lg-morph-rim">` with zero PNG `toDataURL` encoding and zero 100ms debounce, call `rim.syncSize()` inside custom morph loops, and rely on automatic `lockProfile: true` so aspect-ratio morphs never jump between `rim` and `prism` mid-flight. SVG `<filter>` / `<feImage>` nodes use exact `filterUnits="userSpaceOnUse"` pixel bounds updated on every rebuild so displacement maps never stretch to `136% × 150%`.
- **v11 scene-realism gate & smoked obsidian presets:** Never substitute flat cartoon SVG vector art for a requested photographic, dusk, bokeh, or live-scene backdrop — supply a real photograph, rich procedural WebGL/canvas scene, or video, or explicitly note the placeholder. For dark floating pills and assistant bars, use `.lg-surface--smoked` / `.lg-surface--orb` (asymmetric vertical Beer-Lambert smoke absorption: obsidian top band for sharp white copy, optically clear lower rim for refracted highlights) and `.lg-inner-pill` (whisper-thin hairline suggestion capsules inside dark glass, never opaque dusty flat boxes).
- Built-in surface presets in `snell-glass.css`: `.lg-surface--backlit` (clearer dark beams), `.lg-surface--light-scene` (base ink `#0d1522`, low-milk `16%` tint, `3px` frost, deeper exterior lift shadows), `.lg-surface--menu` (airy floating context menus/popovers; dark `46%` tint / `14px` frost, light variant `64%` neutral tint / `16px` frost + `#111827` ink with whisper-soft shadows; pair with `.lg-menu--native` for compact macOS `#0a84ff` system-blue hover/focus rows anchored right next to their trigger), `.lg-surface--toolbar`, `.lg-surface--pill`, and `.lg-surface--circle` (airy `90°` vertical Fresnel dipole, `0.5px` CSS hairline edges, quiet flanks, soft exterior lift shadow so pills stay crisp on `#fcfcfc` canvases without heavy sticker weight; pair with `.lg-toolbar-group`, `.lg-toolbar-btn`, `.lg-toolbar-divider`), `.lg-surface--elevated` (modals/sheets over dense text), `.lg-scrim` / `.lg-scrim--light` (airy `22%` / `18%` backdrop dimming veil instead of blackout overlays), `.lg-inner-chip` (flat non-glass nested pill/format button inside glass sheets to prevent glass-on-glass stacking), and `.lg-surface--clear`, plus `.lg-traffic-lights` / `.lg-tl` (native macOS Tahoe jewel beads with **side-only `0°`/`180°` dark meniscus rings** and hairline hover glyphs), `.lg-attachment-chip` / `.lg-attachment-remove` (square thumbnail preview with inset close badge), `.lg-modal-close` (circular blue hover close button), and opt-in `.lg-hold-action` (uses `--lg-hold` from `bindHoldAction` for a left-to-right progress sweep via `--lg-hold-fill`; works on both plain and `.lg-surface` buttons). Always keep `.lg-indicator` and hover pills concentric: `border-radius: max(6px, calc(var(--lg-radius) - var(--lg-pad)))`.
- Dual-spring defaults are `leadStiffness` 720, `trailStiffness` 320, `damping` 38 (about 200ms settle); the leading edge is chosen by movement direction, and frame time is clamped to 100ms so low frame rates do not slow the spring into slow motion. Pass stiffer values (for example 900/420/48) for hover tracking.

## 3. CSS and JavaScript Integration Contract

The two layers must work together.

The integration should follow this model:

1. CSS creates the glass surface and its visual layers.
2. JavaScript measures the actual surface geometry.
3. `snell-glass.js` derives optical displacement maps from that geometry.
4. The engine attaches the appropriate SVG filters to the surface.
5. The engine exposes per-surface CSS properties for optical filter references.
6. CSS consumes those properties to render the refractive face or rim.
7. JavaScript manages interaction state and motion.
8. CSS responds to the resulting state without applying effects to semantic content.

For example, when `attachSnellRim` exposes properties such as:

- `--lg-refract-filter`
- `--lg-refract-rgb-filter`

CSS should consume the relevant property on the appropriate optical layer.

Do not hardcode shared SVG filter IDs across components.

Every independently attached optical surface must have isolated filter and displacement-map identifiers. Attaching another glass component must not overwrite the first component's optical resources.

Preserve existing CSS custom properties and restore modified properties when an attachment is destroyed.

Do not remove DOM elements that the engine did not create.

# Non-Negotiable Material Rules

1. Never use backdrop blur as the entire glass implementation.
2. Never represent physical thickness using only a border or box-shadow.
3. Never use a uniform white outline as the primary glass edge.
4. Never apply the same optical profile to every component.
5. Never blur semantic content.
6. Never use arbitrary gradients as a substitute for geometry-aware reflections.
7. Never add chromatic aberration or excessive glow merely to make an object look sophisticated.
8. Never consider an implementation finished without inspecting its rendered appearance.
9. Never implement a separate CSS approximation of an optical feature already handled by the Snell engine.
10. Never assume that attaching an SVG filter automatically creates a convincing glass material. CSS must construct the surrounding physical geometry.
11. Never apply displacement filters to text, icons, inputs or other semantic content.
12. Never leave observers, event listeners, timers or animation frames running after component cleanup.
13. Never paint dark `tirDark` pixels into specular rim maps or stack dark `inset` shadows (`rgb(0 0 0 / ...)`) inside light or clear glass edges — separate glass from light scenes strictly with soft exterior drop shadows, a ~1 px dipole Fresnel white specular rim, and a monotonic bright inner bevel glow.
14. Never double-stack `.lg-rim` and `.lg-snell-rim` simultaneously on the same surface — `.lg-rim` is the zero-JS fallback only.
15. Never animate `transform` directly on the `backdrop-filter` host (`.lg-surface`) for hover, press, or reveal transitions — Chromium defers `backdrop-filter` rasterization while a filter host transforms, causing ~0.5s reopen lag. Animate `.lg-content` (inner wrapper) or non-filtering properties instead.
16. Never wrap Control Center tiles inside one giant outer slab — float every capsule and circle tile detached directly over the scene so the backdrop shows cleanly between them.
17. Never let brightness/theme state drift across windows or popovers — keep one single-sourced state across Controls, Settings, and backdrop dimming layers.
18. Never anchor toast/notification banners over open Control Center headers, active menus, or status-bar popovers.
19. Never build daylight demo backdrops out of soft blurry gradient blobs — use crisp high-contrast architectural geometry (grids, angled lines, skyline/sky horizons) so the curved glass rims visibly bend sharp edges.
20. Match macOS Tahoe / Gemini macOS reference chrome on OS-style interfaces: use `.lg-traffic-lights` refractive jewel beads with **lower-half caustic glow** (bottom brighter than top by `+10–15 L`), **side-only (`0°`/`180°`) deep-saturated dark meniscus rings** (`#b40a0a`, `#901a0a`, `#0a540a` masked via inline SVG so `45°/90°/135°/225°/270°/315°` stay completely open and bright — **never** a uniform 360° dark `inset` border or `border`), subtle **hue-matched outer caustic bleed**, `~1.64×` pitch (`14px` dots, `9px` gap), and delicate hairline synchronized hover glyphs; keep glass chrome airy (`weight: "airy"`, `0.5px` CSS hairline edges, single subtle inset sheen, feather-soft drop shadows, `.lg-scrim` `22%` veil on modals — never `>80%` blackout scrims); avoid glass-on-glass stacking inside sheets (use flat `.lg-inner-chip` pills for format toggles/controls inside modals); use white circular icon badges with colored glyphs inside dark active Control Center toggles; anchor `.lg-menu--native` popovers to their trigger with `#0a84ff` hover pills (never bottom-center overlapping the composer); and render composer file attachments as `.lg-attachment-chip` square thumbnails with inset close badges.

A translucent rectangle is not automatically glass.

A frosted rectangle is not automatically liquid glass.

A shiny button is not automatically a physically convincing glass button.

# Universal Derivation Workflow

## Step 1: Understand the Component

Determine:

- Component dimensions and aspect ratio.
- Corner radius and silhouette.
- Whether it is a small control, lens, floating panel or large surface.
- Background type and visual complexity.
- Light or dark environment.
- Whether the background is static, scrolling, animated or video.
- Whether the surface is interactive.
- Required accessibility and browser support.

Do not select optical values before understanding the geometry and environment.

## Step 2: Inspect the Existing Implementation

Before writing code:

1. Inspect the component's existing HTML or framework structure.
2. Inspect its existing CSS and identify the material layers.
3. Inspect `snell-glass.js` and identify the available public API.
4. Determine how the engine is loaded and initialized.
5. Identify existing CSS custom properties and class conventions.
6. Check how component lifecycle cleanup is currently handled.

Do not replace an existing working engine with a newly invented implementation.

Do not assume that a function exists merely because it appears in this skill.

If the project already has a Snell Glass engine, extend and reuse it.

If the project does not have the engine, create or integrate it before attempting engine-dependent effects.

## Step 3: Construct the Physical Material

Use a layered architecture:

- L0: Background environment.
- L1: Optical substrate and refraction.
- L2: Surface reflections, bevels, rims and internal optical boundaries.
- L3: Crisp semantic content.

The glass geometry must be distinguishable from the content placed inside it.

For substantial glass objects, construct these visual regions:

1. Front face.
2. Curved bevel.
3. Sidewall.
4. Inner optical boundary.
5. Rear surface or internal reflection.
6. Environmental reflection and transmission.

Not every small control needs six separately rendered layers. However, every substantial glass object must visibly communicate physical depth.

Use CSS for the physical appearance of these layers and the Snell engine for geometry-dependent optical behavior.

## Step 4: Derive the Optical Profile

Read `references/optical-laws.md`.

Choose the material profile according to:

- Geometry.
- Thickness.
- Background luminance.
- Environmental color.
- Surface area.
- Required diffusion.
- Interaction state.

Use geometry-scaled refraction rather than fixed distortion values.

A small circular lens, a thin navigation bar and a large modal must not share identical distortion profiles.

Use the Snell engine's optical calculations rather than substituting arbitrary displacement values.

Do not use a single global displacement map for components with different dimensions or corner geometries.

## Step 5: Build the Optical Layers

Implement:

- Transmission and background visibility.
- Geometry-aware refraction.
- Curved edge highlights.
- Directional Fresnel reflections.
- Internal reflections.
- Contact shadows.
- Environmental bounce.
- Optional chromatic dispersion where physically justified.

Choose the appropriate rendering technology:

- CSS for layering, highlights, shadows, masks and simple surfaces.
- SVG for displacement maps, filters, masks and optical boundaries.
- JavaScript for geometry, pointer tracking and interaction.
- Canvas/WebGL for complex, animated or video-based refraction.

Use the Snell engine for SVG optical maps and filters when applicable.

Do not add effects indiscriminately.

## Step 6: Integrate CSS with the Snell Engine

Follow this integration sequence:

1. Create the glass surface in the DOM.
2. Apply the CSS material structure.
3. Initialize the relevant Snell engine attachment.
4. Allow the engine to measure the surface and build its optical maps.
5. Connect the engine's per-instance filter references to the CSS optical layer.
6. Initialize interaction handlers only when the component requires them.
7. Store cleanup functions and invoke them when the component is removed.

Keep the semantic content outside the displaced optical layer.

Use separate elements for the optical surface and foreground content.

Avoid attaching multiple gesture handlers to the same element unless the engine explicitly supports their arbitration.

Do not initialize expensive optical rendering for components that do not need refraction.

## Step 7: Implement Interaction Physics

Read `references/physics-and-states.md`.

Implement the required interaction states:

- Rest.
- Hover.
- Focus-visible.
- Press.
- Hold/pending.
- Active/selected.
- Disabled.

Use the correct interaction model for the component.

A static card does not need a gesture engine. A draggable lens does.

Use the Snell engine's existing interaction primitives where applicable.

Do not create duplicate pointer-handling systems when an existing engine primitive already covers the interaction.

Ensure that pointer capture, cancellation, click suppression, keyboard input and cleanup are handled correctly.

Respect reduced-motion preferences.

## Step 8: Protect Content Legibility

Semantic content must remain sharp.

Use adaptive foreground contrast, micro-scrims or nested high-contrast plates where necessary.

Never apply displacement or blur to text, icons, inputs or interactive controls.

Maintain WCAG AA contrast for normal text.

Preserve keyboard navigation and visible focus indicators. Pointer activation must not paint a keyboard focus ring, including after programmatic focus or keyboard-to-pointer transitions. Install `GlassMotion.installFocusModality(document)` from glass-motion.js once for the app and scope focus-visible styles to `:root:not([data-lg-input="pointer"])`. Do not remove DOM focus or suppress native selection semantics. Verify both keyboard and pointer paths.

Support reduced transparency where practical.

## Step 9: Performance and Lifecycle

Keep rendering efficient.

- Rebuild optical maps only when relevant geometry changes.
- Avoid unnecessary ResizeObserver callbacks.
- Debounce expensive resize operations where appropriate.
- Reuse stable DOM elements.
- Avoid rebuilding SVG filters on every pointer movement.
- Keep pointer updates and animation work performant.
- Cancel pending animation frames during cleanup.
- Remove listeners and observers when components are destroyed.
- Restore CSS properties changed by the engine.
- Avoid creating duplicate SVG definitions or IDs.
- Respect reduced-motion and reduced-transparency preferences.

Prefer per-component resource ownership over shared mutable global SVG state.

## Step 10: Render, Inspect and Iterate

Visual inspection is mandatory.

1. Run the implementation.
2. Render the actual component in a browser.
3. Capture a screenshot.
4. Inspect the glass material at normal viewing size.
5. Inspect its edges and thickness at a larger scale.
6. Test on both light and dark backgrounds.
7. Walk every reachable visual state using the [surface review](references/surface-review.md). Capture revealed surfaces, hover and keyboard paths, and relevant transition frames. Compare against the target and the previous accepted version in each supported theme. Record unverified states.
8. Check semantic content sharpness.
9. Fix the most visually significant problem.
10. Render again.

Do not claim visual verification if no screenshot or rendered output was inspected.

If browser rendering is unavailable, state that visual verification remains incomplete.

# Visual Material Quality Contract

A successful implementation must pass these tests:

### Geometry

- Does the front face look like a curved surface?
- Is the bevel visibly different from the face?
- Is the sidewall distinguishable?
- Does the edge communicate thickness?
- Does the silhouette remain consistent?

### Optics

- Does the environment influence the reflections?
- Does the background transmit through the material?
- Does refraction follow the component geometry?
- Are highlights directional rather than randomly distributed?
- Are internal boundaries visible where appropriate?
- Does each component use an appropriate optical profile?

### CSS and JavaScript Integration

- Does CSS construct the physical material independently of semantic content?
- Does the Snell engine generate the optical behavior?
- Are filter references connected to the correct CSS layer?
- Are SVG identifiers isolated per surface?
- Does resizing update the optical geometry?
- Does destroying a component clean up only resources it owns?
- Do multiple glass components coexist without interfering with each other?

### Material

- Does it look like glass rather than plastic?
- Does it avoid the appearance of a frosted white card?
- Is the material visually convincing without depending on a white border?
- Does it retain depth on both bright and dark backgrounds?

### Interface

- Is semantic content sharp?
- Are interactive states consistent?
- Is keyboard interaction supported?
- Are accessibility preferences respected?
- Is rendering performance acceptable?
- Are all listeners, observers and animation frames cleaned up?

If the component resembles ordinary glassmorphism, the implementation has failed.

Fix the material construction before adding more decorative effects.

# Visual Reference Targets (macOS)

These are observational visual targets, not bundled screenshots or requirements to copy platform branding. Inspect the user's supplied reference at the actual display size. Try the self-contained [optical and motion demo](references/motion-example.html) for a procedural scene with crisp edges, varied colors, and clear/colored buttons.

- Translucent light context menu — smooth neutral interior blur for crisp `#111827` text with clearly bent vertical edges along the perimeter.
- Detached dark Control Center tiles — individual capsules and circles float directly over the wallpaper (no outer slab), with white circular badges carrying blue active icons and crisp curved top/bottom refraction on `Display` / `Sound`.
- Pearlescent light Search capsule with hairline neutral rim definition and convex droplet traffic lights (inner shaded ring + glossy top highlight).
- Ultra-clear daylight glass toolbar and Search pill (`14%` tint, minimal blur) sharply bending sky clouds and building rooflines at the curved rims without milky wash.
- Native macOS Tahoe traffic-light glass beads — brighter lower caustic glow (`+10–15 L`), **side-only (`0°`/`180°`)** deep-saturated flank meniscus ring (top/bottom/diagonals completely open), subtle hue-matched outer caustic tint, hairline hover glyphs, and `1.64×` center-to-center pitch.
- Dark-mode circular button and grouped toolbar pill using a `90°` vertical Fresnel dipole — crisp top/bottom edges (`L ≈ 95–112`), gentle ~6–10 px inward decay, and completely quiet horizontal flanks (`L ≈ 60`).
- Compact light-mode floating toolbar pill over a near-white canvas — clean exterior lift shadow and hairline edge definition keeping the capsule distinct without a heavy border or dark inset ring.

# Reference Modules

Read only the relevant modules:

- `engine/snell-lens-webgl.js`: Tier-3 WebGL1 / GLSL ES 1.00 SDF hero-lens & morphing orb engine (load alongside `snell-glass.js`).
- `references/optical-laws.md`: Material construction, thickness, refraction, edge optics, lighting and rendering.
- `references/physics-and-states.md`: Interaction states, gestures, spring physics, morphing and cleanup.
- `references/composition-and-qa.md`: Composition, component derivation, accessibility, performance and visual testing.

# Implementation Principles

- Treat CSS and `snell-glass.js` as cooperating parts of one rendering system.
- Prefer reusable optical primitives over duplicated component-specific effects.
- Keep optical rendering separate from semantic content.
- Use CSS custom properties for material parameters.
- Derive optical parameters from measured geometry.
- Reuse the existing Snell engine rather than duplicating its calculations.
- Keep SVG filter resources isolated per component.
- Avoid unnecessary filters and nested blur.
- Respect reduced motion and reduced transparency.
- Keep pointer and animation work performant.
- Clean up all event listeners, observers, timers and animation frames.
- Preserve semantic HTML and keyboard accessibility.
- Verify the actual rendered output rather than judging code alone (for morphing lenses/orbs, capture rest, mid-morph, expanded, thinking/active, and collapse-flash frames, and verify safe corner padding so text never clips against rounded curves).

The final output should be a functional interface whose glass material is visually convincing.

**CSS constructs the glass. JavaScript calculates and animates its optical behavior. The Snell engine connects the two.**
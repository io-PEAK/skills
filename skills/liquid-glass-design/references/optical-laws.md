# Optical Laws and Physical Glass Construction

This module defines the material system used by Liquid Glass Design.

Its purpose is to create the appearance of actual optical glass, including thickness, curved surfaces, refraction, internal reflections and environmental lighting.

Do not confuse a collection of CSS effects with a material model.

# 1. The Physical Model

A glass object has several visually distinct optical regions:

1. Front face.
2. Curved bevel.
3. Sidewall.
4. Internal boundary.
5. Rear surface.
6. Environmental reflections.

These regions behave differently.

The front face transmits and refracts the environment.

The bevel changes surface orientation and therefore changes reflected light.

The sidewall communicates thickness through edge reflections and internal transmission.

The internal boundary produces secondary reflections and optical depth.

The rear surface may create additional reflections and distortion.

A convincing glass implementation should reproduce these differences.

## Thickness Is Not a Border

Never rely on a single border, outline or shadow to communicate thickness.

A thick glass surface needs a visible transition between its front face and its outer edge.

For a DOM-based approximation, use separate visual layers:

```html
<div class="glass-object">
  <div class="glass-object__substrate"></div>
  <div class="glass-object__bevel"></div>
  <div class="glass-object__sidewall"></div>
  <div class="glass-object__inner-rim"></div>
  <div class="glass-object__content">Content</div>
</div>
```

The exact number of layers depends on the component.

A small glass button may use fewer layers. A thick glass lens may need all of them.

# 2. The Four-Layer DOM Architecture

## L0 — Background World

The environment behind the glass.

It can contain:

- Images.
- Gradients.
- Video.
- Canvas.
- Page content.
- Animated visual elements.

The background is the source of transmitted and refracted visual information.

## L1 — Optical Substrate

Responsible for:

- Background transmission.
- Refraction.
- Diffusion.
- Saturation.
- Brightness.
- Internal optical distortion.

This layer must not contain readable semantic content.

If using a cloned background, mark the clone:

```html
aria-hidden="true" inert
```

Do not create focusable or interactive duplicate elements.

## L2 — Surface Optics

Responsible for:

- Curved bevels.
- Directional Fresnel reflections.
- Sidewall highlights.
- Inner optical boundaries.
- Specular reflections.
- Internal bounce light.
- Contact and ambient shadows.

This layer communicates the physical material.

## L3 — Semantic Content

Contains:

- Text.
- Icons.
- Inputs.
- Buttons.
- Data.
- Interactive controls.

Keep this layer crisp and unfiltered.

# 3. Material Profiles

Do not apply the same material to every component.

Define reusable profiles.

## Clear Optical Glass

Use for:

- Lenses.
- Small floating controls.
- Clear overlays.
- Decorative glass objects.

Characteristics:

- High background visibility.
- Minimal diffusion.
- Pronounced edge reflections.
- Geometry-aware refraction.
- Low surface tint.

Starting range:

```css
--lg-frost: 0px;
--lg-surface-alpha: 0.02;
--lg-saturation: 175%;
--lg-brightness: 1.06;
```

## Frosted Glass

Use for:

- Dense reading panels.
- Navigation surfaces.
- Background-heavy overlays.

Characteristics:

- Controlled diffusion.
- Visible transmitted color.
- Directional edge lighting.
- Enough contrast for content.

Starting range:

```css
--lg-frost: 8px;
--lg-surface-alpha: 0.06;
--lg-saturation: 155%;
--lg-brightness: 1.08;
```

Higher diffusion is appropriate only when the environment and content density justify it.

## Thick Optical Glass

Use for:

- Glass buttons with substantial depth.
- Glass lenses.
- Large decorative objects.
- Physically prominent floating components.

Characteristics:

- Visible front face.
- Rounded bevel.
- Distinct sidewall.
- Internal optical boundary.
- Layered reflections.
- Geometry-aware distortion.

Thickness should be communicated primarily through geometry and lighting, not opacity.

## Dark Smoked Glass (Asymmetric Vertical Obsidian Absorption)

Use for:

- Dark floating controls and assistant bars (`.lg-surface--smoked`).
- Floating assistant orbs and morphing hero capsules (`.lg-surface--orb` / `snell-lens-webgl.js`).
- High-contrast backlit objects over photographs, dusk skies, bokeh, or live video.

Characteristics:

- **Asymmetric vertical Beer-Lambert absorption** (NOT a flat gray alpha wash): deep obsidian top band (`~68–76%` dark tint) secures razor-sharp white typography, transitioning smoothly downward to an optically clear lower curved meniscus (`~10–18%` tint) where refracted scene highlights shine through cleanly.
- **Zero wireframe outline:** shadow flanks dissolve completely (`rimFloor: 0`, `bevelFloor: 0`, `bounceFloor: 0` on `darkScene: true`). No uniform `1px` gray border and no secondary `innerBounce` oval seam.
- **Whisper-thin nested capsules:** inside dark smoked bars, use `.lg-inner-pill` (6% fill + `0.5px` highlight hairline), never opaque dusty flat boxes.
- Low frost (`~3–4px` on `.lg-surface--smoked` / `--orb`) keeps refracted background geometry visibly bent along curved rims rather than blurred into flat fog.

Starting tokens (`.lg-surface--smoked` / `.lg-surface--orb`):

```css
--lg-frost: 4px;
--lg-sat: 165%;
--lg-bright: 1.08;
--lg-smoke-top: rgb(6 8 14 / 72%);
--lg-smoke-bottom: rgb(10 14 22 / 14%);
```

WebGL Tier-3 equivalent (`snell-lens-webgl.js`): `smokeColor: [0.02, 0.024, 0.04]`, `smokeTopAlpha: 0.72`, `smokeBottomAlpha: 0.14`, `rimFloor: 0.0`, `ior: 1.52`, `dispersion: 0.085`, `edgeWrap: 0.0` (monotonic fold-free convex curve; increase toward `1.0` only when stronger peripheral bead wrapping is desired).

# 4. Geometry-Aware Construction

Measure the actual element dimensions.

```js
const rect = element.getBoundingClientRect();

const width = rect.width;
const height = rect.height;

const minDimension = Math.min(width, height);
const maxDimension = Math.max(width, height);

const aspectRatio = maxDimension / minDimension;
```

Use geometry to select an optical profile.

## Compact Balanced Objects

Examples:

- Circular buttons.
- Small lenses.
- Rounded toggles.

Use a convex dome profile.

The curvature should be visible without distorting the entire object into a bubble.

## Thin Objects

Examples:

- Navigation bars.
- Progress tracks.
- Sliders.
- Thin handles.

Use a restrained prism profile.

Avoid applying circular lens distortion across the entire strip.

## Large Objects

Examples:

- Cards.
- Panels.
- Modals.
- Drawers.

Use a perimeter meniscus.

The interior should remain relatively calm. Distortion should concentrate near the edges and follow the geometry.

## Cross-Axis Objects

Examples:

- A circular handle over a horizontal track.
- A lens moving vertically across a horizontal surface.

Allow independent X and Y distortion.

Do not assume both axes require equal displacement.

# 5. Physical Bevel and Sidewall Construction

The bevel is one of the most important visual indicators of thickness.

A bevel is a curved transition between the front face and the sidewall.

It should not look like a simple stroke.

A practical CSS starting point:

```css
.glass-object {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  border-radius: var(--lg-radius, 24px);

  background: linear-gradient(
    145deg,
    rgb(255 255 255 / 0.14),
    transparent 36%,
    rgb(255 255 255 / 0.06)
  );

  box-shadow:
    0 18px 45px rgb(0 0 0 / 0.16),
    0 3px 10px rgb(0 0 0 / 0.08);
}

.glass-object__substrate {
  position: absolute;
  inset: 0;
  z-index: 0;

  border-radius: inherit;

  background: rgb(255 255 255 / 0.025);

  backdrop-filter: blur(var(--lg-frost, 2px))
    saturate(var(--lg-saturation, 175%)) brightness(var(--lg-brightness, 1.06));

  -webkit-backdrop-filter: blur(var(--lg-frost, 2px))
    saturate(var(--lg-saturation, 175%)) brightness(var(--lg-brightness, 1.06));
}

.glass-object__bevel {
  position: absolute;
  inset: 0;
  z-index: 1;

  border-radius: inherit;
  pointer-events: none;

  background: linear-gradient(
    135deg,
    rgb(255 255 255 / 0.94),
    rgb(255 255 255 / 0.18) 36%,
    rgb(255 255 255 / 0.14) 64%,
    rgb(255 255 255 / 0.88)
  );

  padding: 1px;

  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);

  mask-composite: exclude;
}

.glass-object__sidewall {
  position: absolute;
  inset: 2px;
  z-index: 2;

  border-radius: calc(var(--lg-radius, 24px) - 2px);
  pointer-events: none;

  box-shadow:
    inset 0 1px 4px rgb(255 255 255 / 0.16),
    inset 0 -1px 3px rgb(255 255 255 / 0.10);
}

.glass-object__inner-rim {
  position: absolute;
  inset: 4px;
  z-index: 3;

  border-radius: calc(var(--lg-radius, 24px) - 4px);
  pointer-events: none;

  box-shadow:
    inset 0 1px 1px rgb(255 255 255 / 0.24),
    inset 0 -1px 1px rgb(255 255 255 / 0.12);
}

.glass-object__content {
  position: relative;
  z-index: 4;
}
```

This is a structural starting point, not a universal final material.

For convincing thick glass, add actual curved geometry or a more advanced optical treatment where the component requires it.

Do not mistake this layered CSS approximation for a physically accurate optical simulation.

# 6. Fresnel and Directional Reflection

Reflection intensity changes with surface orientation and viewing angle.

Use a directional highlight rather than a uniform border.

A practical approximation:

```css
.glass-object::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;

  border-radius: inherit;
  pointer-events: none;

  background: linear-gradient(
    var(--lg-light-angle, 35deg),
    rgb(255 255 255 / 0.55),
    transparent 18%,
    transparent 70%,
    rgb(255 255 255 / 0.08)
  );

  opacity: var(--lg-reflection-opacity, 0.7);
}
```

This is a stylized reflection approximation.

For more accurate results:

- Use an SVG mask.
- Derive the reflection from the surface silhouette.
- Use a normal map.
- Calculate the reflection direction from a global light vector.
- Vary intensity across the bevel and sidewall.

Use lower-alpha translucent specular gaps between opposite dipole peaks — never paint dark/black edge pixels (`tirDark`) or dark `inset` shadows inside the glass perimeter.

Avoid making every edge equally bright.

## Diagonal (`45°`) vs. Vertical (`90°`) Dipole Lighting

| Control Class | Lighting Axis | Peak Placement | Flank Behavior | Decay Width |
| --- | --- | --- | --- | --- |
| Cards, panels, menus, elevated sheets | `lighting: "diagonal"` (`lightAngleDeg: 45`, CSS `135deg`) | Top-left & bottom-right corners (`weight: "airy"` default `0.5px` CSS hairline) | Quiet (`0.05` floor) + ~`10%` light-mode outer contrast | `6–12 px` (`clamp(bevel * 0.55, 6, 12)`) |
| Compact toolbar pills & circles (`.lg-surface--toolbar`, `--pill`, `--circle`) | `lighting: "vertical"` (`lightAngleDeg: 90`, CSS `180deg`) | Top (`270°`) & bottom (`90°`) horizontal rims (`rimPeakGain: 0.34` airy dark) | **Completely quiet** (`rimFloor: 0`; ~`14%` hairline outer contrast on white canvases) | `3.6–6 px` (`clamp(bevel * 0.42, 3.6, 6)`) |

## Colored Refractive Beads (macOS Tahoe Traffic Lights)

Small colored translucent window controls behave like **refractive glass beads**, not opaque top-lit plastic marbles:

1. **Inverted vertical luminance:** Ambient light transmits downward through the curved bead, making the **lower half brighter than the upper half** (`+9 to +13 L` across red, amber, and green).
2. **Side-only (`0°`/`180°`) dark saturated flank meniscus:** Grazing rays darken the **left and right horizontal flanks exclusively** (`#b40a0a` red, `#901a0a` amber, `#0a540a` green, masked via a horizontal linear-gradient SVG stroke that reaches `0` opacity by `14%`/`86%`). Top (`270°`), bottom (`90°`), and diagonal (`45°/135°/225°/315°`) edges stay completely bright and clear — never apply a uniform 360° dark `inset` shadow or `border`.
3. **Hue-matched outer caustic bleed:** Replace flat neutral gray drop shadows with a subtle tinted caustic glow matching each bead.
4. **Airy native pitch:** Space beads at **`~1.64×` diameter** (e.g., `14 px` diameter with `9 px` gap → `23 px` pitch) so each ring breathes cleanly, revealing deep-ink glyphs together on group hover (`×`, `−`, diagonal-corner zoom square).

# 7. Environmental Reflection and Bounce

The glass must respond to the background.

Examples:

- A blue background should contribute subtle blue edge bounce.
- A bright light source behind dark glass may produce localized internal bloom.
- A dark environment should produce darker transmitted regions.
- A bright environment must rely on soft **exterior** ambient + contact drop shadows, a crisp ~1 px dipole Fresnel white specular rim, and subtle backdrop-bending refraction — never dark inner borders or dark corner smudges.

Use localized environmental reflections.

Do not cover the entire glass surface with a generic white glow.

A useful implementation can sample or approximate dominant background colors, but avoid expensive pixel sampling on every animation frame.

# 8. Refraction

Refraction must follow the shape of the object.

## SVG Displacement

SVG filters can approximate optical distortion.

Example:

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="lg-refract" color-interpolation-filters="sRGB">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.015"
      numOctaves="1"
      seed="4"
      result="noise"
    />

    <feDisplacementMap
      in="SourceGraphic"
      in2="noise"
      scale="8"
      xChannelSelector="R"
      yChannelSelector="G"
    />
  </filter>
</svg>
```

This is a basic displacement example, not a complete lens simulation.

For production:

- Use a geometry-derived displacement map.
- Avoid uniform noise as the only refraction model.
- Keep displacement within the visible lens boundary.
- Ensure the source image extends beyond the lens edge.
- Avoid clipping filter regions.
- Test Safari, Chromium and Firefox independently.

Important SVG rules:

- Use `color-interpolation-filters="sRGB"` when appropriate.
- Do not use `display: none` on SVG filter definitions.
- Ensure filter regions have enough expansion.
- Avoid accidental stacking-context clipping.
- Verify the direction of displacement.

## SDF-Based Refraction

For curved surfaces, derive a signed-distance field from the component silhouette.

Use the SDF gradient as an approximate surface normal.

Concentrate displacement near the boundary.

Keep the center of large panels comparatively flat.

For thin components, avoid circular displacement profiles that pinch the entire element.

## Position-Matched Background Clones

A background clone can approximate refraction for static environments.

Requirements:

- Synchronize its position with the original environment.
- Keep its scale and dimensions consistent.
- Update it on resize and scroll.
- Avoid cloning interactive elements as active controls.
- Mark clones `aria-hidden="true"` and `inert`.
- Avoid duplicating IDs.
- Account for transformed ancestors and stacking contexts.

Do not assume a background clone will correctly reproduce arbitrary web pages.

It can fail with video, canvas, fixed content, nested scrolling and dynamic elements.

# 9. Chromatic Dispersion

Real glass can separate wavelengths near curved boundaries.

Use subtle dispersion only where the geometry and thickness justify it.

Possible implementations:

- Three-channel SVG displacement.
- Separate RGB UV offsets in WebGL.
- Small cyan/amber fringes around selected highlights.

Avoid strong rainbow outlines.

Chromatic dispersion should be a secondary optical detail, not the primary visual identity.

- Never bake fake orange/cyan color washes into specular rim highlights over neutral gray tracks — real dispersion comes strictly from shifting sample coordinates across R/G/B channels (`opts.dispersion` in `createSnellTrackControl`, or the RGB `feDisplacementMap` filter on panels), so monochrome surfaces stay neutral while high-contrast color boundaries show crisp subtle fringes.
- Expanded track-control droplets must use **strictly monotonic inverse-sampling displacement** (avoid opposing `wrapPull` offsets that cause `d(sampleDist)/d(distIn) < 0` bow-tie folds) and **premultiplied Porter-Duff compositing** over the track and backdrop (never opaque matte `glassBase` fills or default dark cavity rings).

# 10. Internal Reflections

Internal reflections are important for thick glass.

Represent them as secondary optical boundaries or localized reflections.

They should:

- Follow the inner silhouette.
- Be weaker than the primary surface reflection.
- Vary with thickness and lighting.
- Avoid appearing as arbitrary nested borders.

For complex glass objects, use SVG or WebGL to construct these boundaries.

# 11. Caustics and Internal Bloom

Caustics occur when light is concentrated by curved transparent surfaces.

They are not generic glow effects.

Use them selectively:

- Near bright environmental light sources.
- Around curved lens boundaries.
- At contact regions where light is concentrated.

Do not apply uniform radial gradients to every glass object.

# 12. Light and Dark Scene Calibration

## Bright Environments

White highlights disappear or turn into chalky sticker outlines against bright daylight backgrounds.

Use:

- Soft exterior ambient + contact drop shadows (never dark `inset` shadows).
- Quiet unlit sides (~`0.05` white floor) with pure white diagonal dipole peaks (~`1 px`), paired with a whisper-thin cool-neutral outer refractive hairline (`edgePeak` only, never bleeding inward into a dark trough).
- Base ink `color: #0d1522` on `.lg-surface--light-scene` (menus `#111827`) so child windows never invent ad-hoc contrast colors.
- Airy default weight (`weight: "airy"`, `edgeSigma` down to `0.46–0.66 px` matching native `1px` Retina / `0.5px` CSS rims, `innerBevelScale: 0.42` to avoid thick slab bands). Clear toolbars use `~10–12%` tint (`~18%` on light pills), menus use `.lg-surface--menu` (`46%` dark / `14px` frost, `64%` light / `16px` frost with wide feather shadows), elevated sheets use `.lg-surface--elevated` (`58%` dark / `62%` light), and modal backdrop veils use `.lg-scrim` (`22%` dark / `18%` light) rather than heavy blackout overlays.

Avoid heavy gray overlays, chalky all-around white borders, and soft blurry daylight blobs.

## Dark Environments

Use:

- Dark transmitted regions.
- Bright directional reflections.
- Selective internal illumination.
- Controlled saturation.

Avoid uniform white alpha fills.

# 13. Performance Rules

- Avoid animating blur radius.
- Animate `opacity` and `transform` **only on the inner content wrapper (`.lg-content`) or non-filtering child elements** — never animate `transform` directly on the `backdrop-filter` host (`.lg-surface`) during reveal, pop, hover, or press transitions, as Chromium defers `backdrop-filter` rasterization while a filter host transforms (causing reopen lag).
- Keep the CSS `blur(...)` fallback active until `attachSnellRim` builds valid `>= 8px` maps (or call `rim.warm()` immediately after revealing a `display: none` element).
- Avoid unnecessary large backdrop filters.
- Avoid excessive simultaneous SVG filters.
- Avoid continuously updating expensive geometry.
- Use ResizeObserver for size changes.
- Use requestAnimationFrame for pointer tracking.
- Stop animations when the component is not visible.
- Clean up observers and animation frames.
- Prefer one shared rendering surface for many complex lenses when appropriate.

# 14. Rendering Tiers (Routing Matrix)

Choose the rendering tier **up front** with `SnellGlass.detectRefractionSupport()`. Do **not** rely on `CSS.supports("backdrop-filter", "url(#x)")` — Chromium/Blink parses `url(#…)` as valid CSS syntax yet **silently skips SVG displacement on backdrop pixels**.

## Tier 3 — WebGL1 SDF Hero Lens (`engine/snell-lens-webgl.js`) — **Primary for Hero & Morphing Glass**

Use via `SnellGlass.createWebGLLens(opts)` (or `SnellLensWebGL.create(opts)`) whenever the design calls for:

- Continuously morphing rounded capsules, pills, or floating assistant orbs (continuous superellipse-pill SDF — zero profile jump, zero stretched PNG rim).
- Real chromatic Snell refraction (`refract()` + per-channel R/G/B IOR dispersion) over photos, canvases, or live video.
- Asymmetric vertical obsidian Beer-Lambert smoke absorption (`uSmokeTopAlpha -> uSmokeBottomAlpha`).
- Internal volumetric optical effects (rainbow plasma horizon ribbon, 6→1 merging glowing thinking dots, collapse flash).
- Cross-browser visual parity across **Chromium/Blink, Safari, and Firefox**.

All uniforms are gated cleanly so internal light effects cost zero when disabled. The shader compiles as strict WebGL1 / GLSL ES 1.00 with `safePow()` NaN protection and monotonic fold-free default slope (`edgeWrap: 0.0`).

## Tier 2 — Position-Matched Clone Refraction (`SnellGlass.createCloneRefraction()`)

Use when real SVG displacement refraction is required over a **static or controlled DOM background** in Chromium/Blink (or cross-browser without WebGL):

- Deep-clones `opts.source` into a clipped `.lg-clone-viewport` (`aria-hidden="true"`, `inert`, interactive tags stripped of `id`/`name`/`for`/focus).
- Applies `filter: url(#…)` (NOT `backdrop-filter`) to `.lg-clone-viewport` so the filter region matches the glass surface box `1:1` while `.lg-clone-inner` translates by `(-offsetX, -offsetY)`.
- Suppresses `.lg-substrate` `backdrop-filter` via `.is-clone-refraction` (no double blur).
- Call `clone.sync()` inside scroll, resize, or custom morph `rAF` loops.

## Tier 1 — CSS and SVG (`engine/snell-glass.css` + `attachSnellRim()`)

Use for standard **static** macOS chrome (menus, toolbars, cards, sheets, buttons, traffic lights, and track controls via `createSnellTrackControl`):

- Uses `filterUnits="userSpaceOnUse"` + explicit `<feImage x="0" y="0" width="w" height="h">` bounds updated on every rebuild (prevents `136% × 150%` map stretching).
- Uses `morphMode: "raf"` when a Tier-1 surface animates size (renders native-DPR `<canvas class="lg-morph-rim">` instead of debounced PNG `toDataURL`).
- Renders crisp optical backdrop refraction on Safari/WebKit & Firefox where `hasSvgBackdropRefraction === true`, and graceful translucent blur + specular optics on Blink.

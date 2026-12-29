# Spatial Composition, Component Derivation and Visual QA

This module defines how glass components fit into an interface and how to verify their quality.

The objective is to preserve material consistency without forcing every component into the same visual template.

# Visual Targets

Compare screenshots against the user-supplied reference, or verify the following optical targets on a controlled original scene. The [interactive demo](motion-example.html) has a fully procedural product backdrop; no platform screenshots or third-party photographs are distributed.

- Light context menu clarity, smooth neutral interior blur, bent vertical edges.
- Detached dark Control Center capsules/circles (no outer wrapper slab) and white circular active icon badges.
- Pearlescent light capsule rim contrast and convex droplet traffic lights.
- Clear daylight glass bending sky/building edges without milky wash.

# 1. Composition Principles

## Detached Sibling Parity

Use when several independent glass elements appear together.

Each object should have:

- Its own silhouette.
- Its own optical boundary.
- Consistent lighting.
- Appropriate spacing.

Do not accidentally merge independent objects through excessive blur or glow.

## Overhanging Focus

Use when a selected object should visually rise above surrounding components.

Examples:

- Floating toolbars.
- Selected navigation items.
- Active lenses.
- Floating action controls.

The overhanging object should have a clear depth relationship with the background.

## Borderless Hue-Separated Grid

Use for collections of glass elements.

Prefer environmental separation and controlled spacing over repeating thick white borders around every tile.

## Nested High-Contrast Plate

Use when semantic content requires more contrast than the outer glass can provide.

Examples:

- Text inputs.
- Dense labels.
- Charts.
- Data tables.

The inner plate must remain visually distinct from the outer glass.

Avoid stacking multiple heavy blur layers.

# 2. Component Derivation

Do not build a fixed catalog of templates.

Derive the optical structure from component geometry and purpose.

## Buttons

Priorities:

- Compact curved surface.
- Clearly visible edge.
- Distinct pressed state.
- Crisp label.
- Appropriate contact shadow.

Avoid making every button look like a glowing pill.

## Cards

Priorities:

- Calm center.
- Visible perimeter.
- Environmental reflections.
- Adequate content contrast.
- Geometry-appropriate thickness.

Do not use heavy distortion across the entire card.

## Modals and Drawers

Priorities:

- Clear separation from the page.
- Controlled diffusion.
- Strong outer silhouette.
- Stable content plane.
- Appropriate background dimming.

Avoid nesting multiple heavy backdrop filters.

## Tooltips and Popovers

Priorities:

- Small optical footprint.
- Crisp content.
- Clear silhouette.
- Short transitions.
- Correct stacking order.

Avoid exaggerated thickness that makes small components visually heavy.

## Navigation Bars and Docks

Priorities:

- Thin prism geometry.
- Restrained distortion.
- Consistent light direction.
- Clear active selection.
- Appropriate hover and press feedback.

Do not apply a circular dome distortion across the entire bar.

## Sliders and Progress Indicators

Priorities:

- Clear track and handle separation.
- Visible active state.
- Distinct transmissive and opaque regions.
- Correct movement direction.

The handle may use a more pronounced lens profile than the track, rendered as a transparent Porter-Duff droplet with monotonic pull, 4-tap premultiplied AA track sampling, and pure neutral white Fresnel highlights (no dark cavity donut or baked warm/cyan edge glow).

## Switches

Priorities:

- Distinct track and thumb materials.
- Smooth position transition.
- Clear active and inactive states.
- Keyboard parity.

## Charts and Data Tiles

Priorities:

- Crisp data.
- Controlled surface diffusion.
- Clear hierarchy.
- High contrast.
- Minimal distortion.

Never distort chart labels or numeric values.

# 3. Stacking Context and DOM Safety

Optical filters can create stacking contexts.

Be careful with:

- position: fixed.
- transform.
- filter.
- backdrop-filter.
- isolation.
- overflow.
- contain.
- z-index.

A filtered ancestor can change how fixed descendants behave.

Do not assume a fixed drawer will remain viewport-fixed when nested inside a transformed or filtered ancestor.

Keep overlays at an appropriate document level.

Use portals when required by the application architecture.

# 4. Performance Audit

Check:

- Number of simultaneously visible blurred surfaces.
- Large backdrop-filter regions.
- SVG filter complexity.
- Repeated displacement maps.
- Animated filter properties.
- Excessive box shadows.
- Continuous pointer tracking.
- Unnecessary React rerenders.
- Unreleased event listeners.

Guidelines:

- Avoid animating blur radius.
- Animate `opacity` and `transform` **on the inner content wrapper (`.lg-content`) or child elements — never on the `backdrop-filter` host (`.lg-surface`)**, because Chromium defers backdrop rasterization while the filter host transforms (causing ~0.5s reopen lag).
- Do not attach `attachSnellRim` to hidden `display: none` nodes without handling initial layout; v7 keeps fallback blur until valid maps exist and exposes `rim.warm()` / `rim.isReady()` for explicit reveal warmup.
- Reuse shared filters.
- Avoid expensive per-frame geometry recalculation.
- Use requestAnimationFrame for visual updates.
- Stop work when the element is offscreen.
- Keep semantic content outside optical filters.

Do not impose a universal blur-count limit without considering viewport size and device performance.

# 5. Accessibility Audit

## Contrast

Maintain WCAG AA contrast for normal text.

Use:

- Adaptive ink.
- Inner contrast plates.
- Local scrims.
- Stronger content separation.

Do not sacrifice legibility for transparency.

## Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Avoid applying global overrides blindly if the application has essential motion. Prefer component-level overrides.

## Reduced Transparency

```css
@media (prefers-reduced-transparency: reduce) {
  .lg-surface {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;

    background: rgb(245 247 250 / 0.96);
  }
}
```

Provide an appropriate dark-mode equivalent.

## High Contrast

```css
@media (prefers-contrast: more) {
  .lg-surface {
    border: 1px solid currentColor;
    box-shadow: none;
  }
}
```

## Forced Colors

```css
@media (forced-colors: active) {
  .lg-surface {
    background: Canvas;
    color: CanvasText;
    border: 1px solid ButtonText;
    box-shadow: none;
    backdrop-filter: none;
  }

  .lg-interactive:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 3px;
  }
}
```

Do not use transparency as the only way to distinguish controls.

# 6. Visual Failure Diagnostics

| Symptom                          | Likely cause                           | Correction                                 |
| -------------------------------- | -------------------------------------- | ------------------------------------------ |
| Milky fog                        | Excessive surface alpha                | Reduce tint and diffusion                  |
| Flat translucent card            | Missing physical geometry              | Construct bevel and sidewall               |
| Sticker-like outline             | Uniform border                         | Use directional edge optics                |
| Plastic appearance               | Generic gradients and highlights       | Add geometry-aware reflections             |
| No visible thickness             | Missing sidewall or inner boundary     | Separate face and edge                     |
| Distorted thin bar               | Dome profile used on strip             | Use restrained prism profile               |
| Warped large card                | Uniform displacement                   | Concentrate distortion near perimeter      |
| White glass disappears           | Weak exterior shadow / missing rim     | Add soft exterior drop shadow + ~1px dipole white Fresnel rim (no dark inset ring) |
| Dark edge / corner smudge        | `tirDark` pixels, dark `inset` shadow, or non-zero `cavityStrength` | Remove `tirDark` and dark `inset` box-shadows; keep `cavityStrength` default `0` across light and dark controls; verify `min(L_bevel) >= L_interior` |
| Thick milky double border        | `.lg-rim` stacked under `.lg-snell-rim` or wide rim sigma | Keep `.is-snell-attached` suppression on `.lg-rim`; use ~1px DPR-scaled `edgeSigma` |
| Chalky white light-mode outline  | High light-scene `rimAlpha` floor (`0.22`) or pure white rim on bright sky | Lower unlit floor to `0.05` and enable `lightEdgeContrast` cool-neutral outer `edgePeak` hairline |
| Corner backdrop fold / white hook | Unclamped diagonal deflection where `bevel > radius` or oversized `capScale` | Keep `cornerDamping: true` and capped `capScale` (`0.22` prism / `0.32` rim) in `buildSnellLensMaps` |
| Bow-tie track pinch / doubled droplet rim | Non-monotonic inverse mapping (`wrapPull` fighting Snell rim term) | Use monotonic quadratic pull (`maxPull <= 0.42 * bevel`) with `d(sampleDist)/d(distIn) > 0` everywhere |
| Opaque charcoal droplet or painted orange/blue glow | Matte `glassBase` fill over track or baked `warm`/`cool` rim tint | Use premultiplied Porter-Duff compositing, neutral white Fresnel rim, and subtle real RGB `opts.dispersion` |
| Soft invisible menu edge refraction | Excessive menu frost (`>=14px`) blurring out `feDisplacementMap` right after displacement | Use `.lg-surface--menu` (`9px` dark / `8px` light frost); reserve `20–22px` frost strictly for `.lg-surface--elevated` |
| Hollow green/maroon crescent under switch/slider thumb | `shadowDistance > 0` skipped interior of offset shadow oval | Clamp `sdShadow = Math.max(0, shadowDistance)` with smooth edge fade and tighter `1.3 * dpr` offset |
| Track color bleeding into white resting pill | Low rest thumb opacity (`0.86`) | Use `restThumbOpacity` default `0.96` (expanded liquid lens stays clear) |
| Glass-over-glass text soup       | Low-frost sheet floating over dense text window | Apply `.lg-surface--elevated` modifier on overlapping modals/panels |
| Reopen lag / sharp pass-through flash (~0.5s) | `url(#...)` applied before map built on `display: none`, or `transform` animated on `.lg-surface` | Defer `url(#...)` until ready (`warm()`), bypass debounce on first layout, and animate `.lg-content` only |
| Boxed-in Control Center slab     | Wrapping all toggles/sliders inside one giant glass container | Float every capsule and circle tile detached directly over the wallpaper |
| Traffic lights show a harsh 360° dark ring or look like opaque plastic marbles | Uniform `inset 0 0 0 0.9px` dark border, top-lit gradient (`topL > botL`), heavy glyph strokes | Use `.lg-traffic-lights` / `.lg-tl` (v10): lower-half caustic glow (`botL > topL`), **side-only (`0°`/`180°`)** dark flank meniscus SVG mask (top/bottom/diagonals open), hue-matched outer bleed, `1.64×` pitch, and hairline hover glyphs |
| Toolbar pill/circle shows harsh corner specular dots or glowing side lines | `45°` diagonal dipole applied to compact pill/circle chrome | Use `lighting: "vertical"` (auto on `.lg-surface--toolbar`, `--pill`, `--circle`) with `rimFloor: 0`, `dipolePower: 2.8`, and quiet `0°`/`180°` flanks |
| Light toolbar pill vanishes or looks like a thick-walled sticker | Missing lift shadow OR stacked heavy bevels/thick `1px+` dark border | Use v10 `weight: "airy"` (`edgeSigma ~0.5px` CSS, `edgeDefBase: 0.14` vertical / `0.10` diagonal) + `.lg-surface--light-scene.lg-surface--pill` feather drop shadow (no dark `inset` shadow) |
| Glass feels heavier / thicker than native Gemini macOS | Stacked `inset` bevels, high tint opacity, dark blackout modal scrim (`>80%`), or glass-on-glass inner pills | Keep v10 `weight: "airy"`, `0.5px` single hairline `.lg-rim`, feather drop shadows, `.lg-scrim` (`22%` veil) on Search/Export modals, and flat `.lg-inner-chip` pills inside glass sheets |
| Floating menu detached in bottom center or overlapping composer input | Static/centered popover positioning and oversized gray hover rows | Anchor compact `.lg-surface--menu.lg-menu--native` directly beside its trigger with macOS `#0a84ff` system-blue hover/focus pills |
| File attachment looks like a flat text pill | Rendering attached images as plain filename capsules with gray `×` | Use `.lg-attachment-chip` square thumbnail preview with an inset translucent dark circular `.lg-attachment-remove` badge |
| Dark glass looks gray            | Uniform white alpha wash               | Preserve dark transmission                 |
| Blurry text                      | Filter applied to content              | Separate optical and content layers        |
| Weak refraction                  | Incorrect geometry or source alignment | Recalculate displacement and source bounds |
| Clipped distortion               | Insufficient SVG filter region         | Expand filter bounds                       |
| Misaligned refraction            | Incorrect clone synchronization        | Recalculate position and scale             |
| Excessive glow                   | Decorative effects replacing optics    | Reduce bloom and improve geometry          |
| Slow scrolling                   | Excessive backdrop filtering           | Reduce filter area and layer count         |
| Fixed overlay moves unexpectedly | Transformed ancestor                   | Move overlay outside stacking context      |
| Zero background bending in Chrome/Edge/Electron | Relying on `backdrop-filter: url(#…)` (Blink silently skips SVG displacement) | Call `SnellGlass.detectRefractionSupport()` and route hero/morphing glass to Tier-3 `snell-lens-webgl.js` or Tier-2 `createCloneRefraction()` |
| Stretched rim or inner oval seam during pill morph | 100ms-debounced `background-size: 100% 100%` PNG rim, unlocked `profile`, or `innerBounce` on | Use Tier-3 WebGL SDF morphing, or Tier-1/2 `morphMode: "raf"` + `rim.syncSize()` + `lockProfile: true` + `innerBounce: false` |
| Uniform gray wireframe border around dark smoked glass | Non-zero `rimFloor`/`bevelFloor`/`bounceFloor` on dark surface | Keep `darkScene: true` (v11 defaults all floors to `0`) and use `.lg-surface--smoked` / `.lg-surface--orb` |
| Flat cartoon SVG backdrop instead of photographic dusk/bokeh scene | Substituting vector placeholder shapes for rich optical environments | **Scene-realism gate:** use a real photograph, rich procedural WebGL/canvas scene, or video backdrop; refraction needs detailed high-frequency light & geometry |
| Text grazes or clips upper-left rounded corner on expanded bar | Insufficient inner inset vs. active corner radius | Increase inner padding relative to `r` (e.g. `20px 24px` at `r = 28–36px`) and verify expanded frames |
| Nested suggestion chips look like opaque dusty flat boxes | Solid gray pill fill inside dark smoked sheet | Use `.lg-inner-pill` (6% translucent fill + `0.5px` highlight hairline) |

# 7. Browser Verification

Test in the browsers relevant to the application.

At minimum, inspect:

- Chromium.
- Safari.
- Firefox.

Check:

- backdrop-filter support.
- SVG displacement.
- Mask compositing.
- Filter region clipping.
- Position-matched background behavior.
- Fixed positioning.
- Pointer events.
- Keyboard behavior.

Feature detection is preferable to assuming that a particular browser supports a rendering path.

Provide a useful fallback when a feature is unavailable.

# 8. Visual Screenshot Audit

This is mandatory for visual implementations whenever browser rendering is available.

## Pass 1 — Overall Appearance

Inspect the component at normal viewing size.

Ask:

- Does it read as glass immediately?
- Does it have a recognizable three-dimensional silhouette?
- Is the glass visually integrated with the environment?
- Is the result too milky, too shiny or too plastic?

## Pass 2 — Material Detail

Inspect the edges at a larger scale.

Ask:

- Is the bevel visible?
- Is there a sidewall?
- Does the sidewall communicate thickness?
- Are internal reflections present where appropriate?
- Does the lighting follow the geometry?

## Pass 3 — Environment

Test on:

- Bright white backgrounds.
- Dark backgrounds.
- Colorful gradients.
- Detailed imagery.

The material should adapt without becoming invisible or excessively opaque.

## Pass 4 — Interaction

Test:

- Rest.
- Hover.
- Focus-visible.
- Press.
- Active.
- Disabled.
- Hold and drag where applicable.

Verify keyboard parity.

## Pass 4b — First-Frame Reveal & Mid-Transition Over Text (Mandatory)

Do not audit settled screenshots only. For any modal, popover, spotlight sheet, or window that hides via `display: none` or animates open:

- Capture the **first visible frame** immediately after unhiding over dense text or crisp lines — confirm zero sharp pass-through flash and immediate blur/refraction (no ~0.5s wait).
- Capture a **mid-transition frame** during reveal/close — confirm `backdrop-filter` remains active and `.lg-surface` itself is not transforming.
- Confirm track-control thumbs (switches/sliders) at rest show clean centered shadows with zero hollow colored gap or hard dark arc beneath the bottom edge.
- **Pass 4c — Expanded track-control droplet audit:** Inspect switches (ON and OFF) and sliders mid-drag (`liquid = 1`) in both dark and light themes over textured/grid backgrounds. Confirm: (a) background detail shows clearly through overhanging droplet glass (no opaque charcoal matte), (b) zero dark cavity ring, (c) zero orange/cyan painted rim glow on neutral gray tracks, (d) zero bow-tie track pinching or doubled edge folds, (e) smooth `smoothstep(0.18, 0.82, posNorm)` switch color transition, and (f) crisp AA edges.

- **Pass 4d — Morphing glass & hero-lens audit:** For morphing pills/assistant orbs (WebGL Tier-3 or `morphMode: "raf"` Tier-2), capture and inspect **all 5 states**: (1) resting orb/pill over detailed backdrop, (2) mid-morph (~50% width), (3) expanded bar / reply sheet (verify text clears rounded corners safely), (4) active/thinking state (e.g. orbiting→merging dots with no harsh clipping), and (5) collapse flash / return settle. Confirm real curved refraction bends backdrop detail along the clear lower meniscus (including in Chromium/Blink), zero wireframe flank outline, zero secondary inner oval seam, zero `profile` jump, and real photographic/canvas/video backdrop (never flat cartoon SVG placeholders).

## Pass 5 — Accessibility and Performance

Test:

- Reduced motion.
- Reduced transparency.
- High contrast.
- Forced colors.
- Scrolling.
- Resizing.
- Multiple visible components.

## Pass 6 — Iteration

Identify the three most important visual defects.

Fix the highest-impact defect first.

Render again.

Do not declare completion solely because the CSS or JavaScript compiles.

# 9. Final Acceptance Checklist

A component is ready only when applicable checks pass.

- [ ] Physical depth is visually communicated.
- [ ] Front face and edge are distinguishable.
- [ ] Bevels follow the component geometry.
- [ ] Reflections are directional.
- [ ] Refraction is appropriate for the geometry.
- [ ] Background transmission remains visible.
- [ ] No excessive milky surface wash.
- [ ] No generic uniform border as the primary material.
- [ ] Semantic content remains sharp.
- [ ] Interaction states work correctly.
- [ ] Keyboard interaction works.
- [ ] Accessibility preferences are respected.
- [ ] Rendering performance is acceptable.
- [ ] Browser fallbacks are provided.
- [ ] First-frame reveal (`display: none -> visible`) and mid-transition frames over text inspected with zero sharp pass-through flash.
- [ ] Light mode matches the light/glass optical targets above without chalky white borders or ad-hoc ink glitches.
- [ ] Control Center / popover groups float detached tiles (no outer wrapper slab), notifications never collide with open menus, and brightness/theme state stays single-sourced.
- [ ] Switch/slider resting thumbs show continuous soft shadows (no hollow colored gap) and clean white opacity.
- [ ] Compact toolbar pills/circles use `90°` vertical dipole rims (bright top/bottom, quiet flanks) and stay distinct over near-white `#fcfcfc` canvases via exterior lift shadows (no dark `inset` shadows).
- [ ] Glass surfaces use airy v11 weight (`0.5px` CSS hairlines, feather shadows, `.lg-scrim` `22%` modal veil, flat `.lg-inner-chip` on light/sheet cards, and hairline `.lg-inner-pill` inside `.lg-surface--smoked` / `--orb`).
- [ ] Blink/Chromium-sensitive refractive glass uses Tier-3 `snell-lens-webgl.js` or Tier-2 `createCloneRefraction()` (never blindly assuming `backdrop-filter: url(#…)` works via `CSS.supports()`).
- [ ] Dark smoked glass uses zero-wireframe defaults (`rimFloor`/`bevelFloor`/`bounceFloor = 0`), asymmetric vertical obsidian→clear gradient, and `innerBounce: false` on pills/morphing capsules.
- [ ] Morphing capsules lock `profile`, render via WebGL SDF or `morphMode: "raf"` `<canvas class="lg-morph-rim">` (`syncSize()`), pass Pass 4d (rest, mid-morph, expanded, active/thinking, collapse flash), and clear rounded corner padding cleanly.
- [ ] Scene-realism gate passed: real photographic, rich procedural canvas/WebGL, or live video backdrop behind hero lenses (no flat cartoon SVG vector stand-in).
- [ ] Traffic lights meet the convex droplet optical target (bottom-brighter caustic glow, **side-only `0°`/`180°`** dark flank meniscus ring with open top/bottom/diagonals, hue-matched outer bleed, `1.64×` pitch, hairline synchronized hover glyphs).
- [ ] Context menus anchor next to their trigger with `.lg-menu--native` system-blue hover pills, and attachments render as `.lg-attachment-chip` thumbnails.
- [ ] Actual rendered output has been inspected, when browser tooling is available.

If the result still resembles ordinary glassmorphism, return to the material construction stage.

Do not attempt to fix missing physical depth by adding more random gradients, shadows or blur.

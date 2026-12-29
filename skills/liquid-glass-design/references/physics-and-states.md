# Universal Interaction Physics and Fluid Morphing

This module defines the interaction system for Liquid Glass components.

The material must remain convincing while interacting.

Motion should communicate physical response, not merely animate CSS properties.

# 1. Canonical Interaction States

Every interactive component should define the states relevant to its behavior.

## Rest

Default state.

- Stable geometry.
- Natural reflections.
- No pointer-following motion.
- No unnecessary animation.

## Hover

Only enable hover behavior on devices that support a fine pointer.

```css
@media (hover: hover) and (pointer: fine) {
  .lg-interactive:hover {
    --lg-hover: 1;
  }
}
```

Possible effects:

- Slight surface expansion.
- Directional reflection movement.
- Increased edge visibility.
- Subtle environmental bounce.

Avoid excessive scaling.

## Focus-visible

Keyboard focus must be unmistakable.

```css
.lg-interactive:focus-visible {
  outline: 3px solid var(--lg-focus, #3987ff);
  outline-offset: 3px;
}
```

Do not replace accessible focus indication with a subtle glass reflection.

## Press

For the responsive glass face and spring release use [Component motion](component-motion.md). The content transform below is a fallback for simple fixed faces. Use one press response per element.

Press feedback should be immediate.

```css
/* Target the inner content wrapper — never transform the backdrop-filter host (.lg-surface). */
.lg-surface.is-down > .lg-content,
.lg-interactive:not(.lg-surface):active {
  transform: translateY(1px) scale(0.975);
  transition-duration: 80ms;
}
```

A glass object may also:

- Compress slightly.
- Increase contact shadow.
- Change its reflection.
- Reduce its apparent dome height.

## Hold / Pending

Use for long-press or hold-to-confirm interactions.

Show progress clearly.

Provide cancellation.

Do not trigger the completed action before the hold threshold is satisfied.

## Active / Selected

The selected state should remain visually identifiable.

Possible treatments:

- Persistent inner lens.
- Slightly expanded optical boundary.
- Stable directional reflection.
- Distinct content state.

Do not rely exclusively on color.

## Disabled

Disabled components must not respond to pointer or keyboard actions.

Do not make disabled glass look merely less shiny.

Preserve sufficient visibility and distinguishability.

# 2. Motion Signatures

Use asymmetric expansion and collapse.

Suggested starting values:

| Motion             | Duration | Curve                             |
| ------------------ | -------: | --------------------------------- |
| Press              |     80ms | ease-out                          |
| Hover bloom        |    260ms | cubic-bezier(0.34, 1.36, 0.42, 1) |
| Expansion          |    270ms | cubic-bezier(0.34, 1.36, 0.42, 1) |
| Collapse           |    460ms | cubic-bezier(0.36, 0, 0.18, 1)    |
| Hold threshold     |    170ms | timer-based                       |
| Ambient reflection |   6000ms | linear                            |

These are starting values, not universal laws.

Adjust them according to component size, mass and interaction purpose.

Avoid excessive overshoot on small controls.

# 3. Reduced Motion

Always respect user preferences.

```css
@media (prefers-reduced-motion: reduce) {
  .lg-interactive,
  .lg-surface,
  .lg-content,
  .lg-indicator {
    animation: none !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

When reduced motion is enabled:

- Remove decorative oscillation.
- Remove large spring overshoots.
- Avoid continuous pointer-following animation.
- Keep state changes immediate and clear.

Do not disable essential feedback.

# 4. Rubber-Band Function

Use rubber-band resistance for draggable objects.

```js
function rubberBand(distance, dimension, constant = 0.55) {
  if (dimension <= 0) return 0;

  return (
    (distance * dimension * constant) /
    (dimension + constant * Math.abs(distance))
  );
}
```

This creates increasing resistance as an object moves beyond its bounds.

# 5. Stretch Dimensions

A moving glass object can stretch along its direction of travel.

```js
function stretchDimensions(
  width,
  height,
  velocityX,
  velocityY,
  strength = 0.035,
) {
  const speed = Math.hypot(velocityX, velocityY);

  if (speed === 0) {
    return {
      scaleX: 1,
      scaleY: 1,
    };
  }

  const intensity = Math.min(speed * strength, 0.18);

  const angle = Math.atan2(velocityY, velocityX);

  const scaleX = 1 + intensity * Math.cos(angle) ** 2;
  const scaleY = 1 + intensity * Math.sin(angle) ** 2;

  return { scaleX, scaleY };
}
```

Clamp values to avoid excessive distortion.

# 6. Cubic Bezier Utility

```js
function cubicBezier(x1, y1, x2, y2) {
  const sample = (a1, a2, t) => {
    const inverse = 1 - t;

    return (
      3 * inverse * inverse * t * a1 + 3 * inverse * t * t * a2 + t * t * t
    );
  };

  const derivative = (a1, a2, t) => {
    const inverse = 1 - t;

    return (
      3 * inverse * inverse * a1 +
      6 * inverse * t * (a2 - a1) +
      3 * t * t * (1 - a2)
    );
  };

  return (x) => {
    let t = x;

    for (let i = 0; i < 8; i++) {
      const error = sample(x1, x2, t) - x;
      const slope = derivative(x1, x2, t);

      if (Math.abs(error) < 0.0001) break;
      if (Math.abs(slope) < 0.0001) break;

      t -= error / slope;
      t = Math.max(0, Math.min(1, t));
    }

    return sample(y1, y2, t);
  };
}
```

# 7. Safe Animation Loop

Any custom animation must:

- Use requestAnimationFrame.
- Avoid creating duplicate loops.
- Cancel the previous frame during cleanup.
- Stop when no animation is required.
- Respect reduced motion.
- Avoid unbounded values.

Never leave an animation loop running after its component is removed.

# 8. Pointer Tracking

Use pointer events rather than separate mouse and touch implementations.

Track:

- Pointer position.
- Initial position.
- Previous position.
- Velocity.
- Pointer type.
- Interaction state.

Use pointer capture for drag operations.

Release pointer capture on completion or cancellation.

Do not treat every pointer movement as a drag.

# 9. Gesture Arbitration

A draggable component should distinguish:

- Tap.
- Hold.
- Drag.

Suggested state machine:

```text
idle
  |
  v
pending
  |---- movement exceeds slop ----> drag
  |
  |---- hold threshold reached ---> hold
  |
  |---- pointer released ---------> tap
  |
  |---- pointer cancelled --------> idle

tap / hold / drag
  |
  v
idle
```

Suggested defaults:

- Drag slop: 3px.
- Hold threshold: 170ms.
- Tap feedback: 290ms.

These values must be configurable.

Important rules:

1. A hold must not become a tap after its threshold. Exception: a switch in `createSnellTrackControl` toggles on hold-release when no drag occurred, because hold has no separate switch action.
2. A drag must not trigger a click.
3. A pointer cancellation must reset the state.
4. Window blur must reset the state.
5. Escape must cancel cancellable operations.
6. Cleanup must remove every event listener.
7. Suppressed clicks must not suppress unrelated future clicks.

Use a cleanup function for all listeners.

Avoid anonymous listeners when their references are needed for removal.

# 10. Hold-to-Confirm

A hold-to-confirm action must have:

- A clear pending state.
- Visible progress.
- A defined threshold.
- Cancellation behavior.
- A single completion event.

Avoid relying on browser click ordering to determine completion.

Prevent duplicate execution.

Keyboard interaction must provide an equivalent accessible path.

Pair `SnellGlass.bindHoldAction(el, opts)` with `.lg-hold-action` in `snell-glass.css` to render a smooth left-to-right progress sweep driven by `--lg-hold` (customize tint with `--lg-hold-fill`; works on both plain buttons and `.lg-surface` buttons). After completion, run full post-action state cleanup — reset held styles, release active pointers/animations, and return focus cleanly if the trigger closes or navigates.

# 11. Spring Indicators

Use spring motion for:

- Tabs.
- Segmented controls.
- Selection indicators.
- Calendar highlights.
- Navigation lenses.

Use separate leading and trailing edges.

This creates natural stretching during movement.

Avoid explicit Euler integration with arbitrary time steps.

For a spring:

```text
acceleration = (-stiffness * displacement - damping * velocity) / mass

velocity += acceleration * deltaTime

position += velocity * deltaTime
```

Use a bounded timestep and substeps when necessary.

Clamp extreme delta times after tab suspension or browser throttling.

Stop the animation when the system settles.

# 12. Fluid Morphing

## Merging & Separating Two Glass Objects

When two glass objects merge:

1. Bring the optical silhouettes together.
2. Form a connecting bridge.
3. Merge the outer boundaries.
4. Reconstruct the shared inner boundary.
5. Reveal the final content state.

When they separate:

1. Prepare the destination geometry.
2. Extrude the glass silhouette.
3. Separate the optical boundary.
4. Reveal independent content.

Content should never be distorted by a gooey filter. Apply morphing filters only to the optical silhouette.

## Single-Surface Aspect Morph Contract (v11)

When **one** glass pill morphs continuously across widths, heights, or corner radii (for example, compact assistant orb `156×88` → expanded prompt bar `428×90` → tall reply sheet `428×280` → orb):

1. **One continuous optical silhouette — never swap two DOM boxes.** Drive a single SDF (`snell-lens-webgl.js` `uLensSize` + `uCornerRadius` + `uCornerPower`) or one `.lg-surface`.
2. **Preferred engine:** Tier-3 `SnellGlass.createWebGLLens()` eliminates resize thrash, PNG rim stretching, and Blink refraction gaps in a single GPU pass per frame.
3. **If staying on Tier-1/Tier-2 DOM:**
   - Pass **`morphMode: "raf"`** to `attachSnellRim()` so the specular rim draws directly onto a native-DPR `<canvas class="lg-morph-rim">` (zero `toDataURL` PNG encoding, zero 100ms debounce lag, zero `background-size: 100% 100%` distortion).
   - Keep **`lockProfile: true`** (default in v11) so morphing across aspect ratio `3.0` never jumps mid-flight between `"rim"` and `"prism"`.
   - Keep **`innerBounce: false`** (default for pills, dark glass, and `morphMode: "raf"`) so no second inner oval line cuts across the capsule.
   - Call `rim.syncSize()` (and `clone.sync()` for Tier-2) on every `rAF` tick during active transitions.
4. **Safe inner padding during curved morphs:** Give internal typography generous top/left inset relative to the active corner radius (for example `padding: 20px 24px` at `r = 28–36px`) so first lines and headings never clip or graze the upper-left curve during expansion.
5. **Crossfade internal content cleanly:** Fade outgoing controls out quickly (`~90–140ms`), allow the optical silhouette to stretch with dual-spring overshoot, and settle incoming content sharply at `scale(1)` once the capsule crosses ~65% width. Respect `prefers-reduced-motion: reduce` by snapping cleanly with a brief opacity fade.

# 13. Keyboard Parity

All interactive controls must work with a keyboard.

Support:

- Tab navigation.
- Enter and Space where appropriate.
- Escape cancellation.
- Arrow keys for directional selection where appropriate.

Do not create custom pointer behavior that breaks native button or input semantics.

Prefer native semantic elements.

# 14. Cleanup Contract

Every interaction primitive must provide cleanup.

Clean up:

- Pointer listeners.
- Keyboard listeners.
- Window blur listeners.
- Resize observers.
- Intersection observers.
- Timers.
- requestAnimationFrame handles.
- Pointer capture.
- Temporary classes and inline properties.

Cleanup must be safe to call more than once.

# 14b. Traffic-Light Hover Glyphs & Airy Weight Transition Note

- Synchronized hover glyphs inside `.lg-traffic-lights` (`×`, `−`, diagonal square) stay hairline-thin (`1.15–1.2px` at `~78%` dark ink opacity) and reveal via `opacity` only (`110ms ease`) so colored glass lenses never look stamped or heavy.
- When swapping glass themes or revealing Search/Export overlays, animate non-filtering content opacity/scale inside `.lg-scrim` (`22%` dark / `18%` light veil) and `.lg-content` rather than applying thick dark fades or transforming the `.lg-surface` host.

# 15. Accessibility Preferences

Respect:

- prefers-reduced-motion.
- prefers-reduced-transparency.
- prefers-contrast.
- forced-colors.

When reduced transparency is requested, provide a more opaque surface.

When forced colors are active, preserve control boundaries and focus indicators.

Never make the material effect more important than usability.

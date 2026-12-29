# Component motion

Choose the smallest response that clearly communicates what the user can do. At rest keep controls still. Let the user's touch, selection or change of content drive the motion. The ranges below are tuning starting points for compact controls.

## Contact and release

Select only applicable rows. Hover growth and spring release are options for responsive faces. Rows, tooltips and static containers generally need neither. For disclosure, selection and drag, follow the [surface review](surface-review.md) before tuning timings.

| Interaction | What the user sees | Starting values |
| --- | --- | --- |
| Fine-pointer hover on a lifting face | The optical face lifts slightly, catches light and casts a softer shadow. | Grow 1–2 px per side, settle in about 220–300 ms. |
| Tap or keyboard press | A push button compresses into its shadow immediately. | Inset 1–1.5 px per side over 65–100 ms. |
| Pick up a movable thumb or lens | The held glass swells around the contact, becomes clearer and reveals detail beneath it. | Grow 6–12% in height over 120–200 ms. Keep the grab offset. |
| Drag | The leading edge reaches forward while the trailing edge catches up. Relax the stretch as speed drops, even while held. | Limit extra length to about 12% and perpendicular compression to 4%. |
| Elastic release | Return to the appropriate resting or hovered bounds with one soft rebound. | Aim for 200–340 ms. Retarget in flight, preserving velocity. |
| Cancel | Restore the last committed state and clear pressed visuals. | Handle lost capture, blur, Escape where applicable, and disabled state. |

Use a stable interactive parent. Reserve room around the optical face for its largest extent. Measure the actual visible geometry when recomputing refraction. Keep a finger's contact point anchored during pickup. Choose compression for a push action and expansion for a picked-up object. Avoid stacking both on a single press. Keep keyboard focus visible independently. Under reduced motion resolve state immediately and convey feedback with contrast or a static highlight.

## Apply the right behavior

- **Tabs and navigation.** Follow [shared selection](shared-selection.md). A travelling preview can magnify a decorative copy of an icon. Keep the true label sharp. A hover preview preserves the current selection until activation. Let the lens return on exit.
- **Magnifiers.** Move a single lens over a position-matched source. The center enlarges detail, the outer bevel bends it, and the rim follows actual surface curvature. Limit lag during direct manipulation. Keep the pointer's target usable.
- **Search and editable pills.** Preserve the caret, focus and origin. Expand the field into an anchored result surface, then reveal rows when they fit. Resize to measured content during filtering. Collapse back to the field with a concise result after confirmation. Reserve vertical clearance and handle the on-screen keyboard.
- **Share and quick actions.** A companion pill can emerge from the origin button. Start overlapped, briefly connect the silhouettes, narrow the connection and separate. Reverse on dismissal. For a genuine glass bridge use a smooth union of the two distance fields before deriving the normal, refraction and rim. Keep the connection local to the meeting edges. Fade icons in after separation. For simpler renderers use a single widening capsule with a clipped reveal.
- **Notifications.** Keep the original icon recognizable as the capsule widens around it. Reveal text after the width can hold it, then withdraw text before closing. A camera zoom in a reference is presentation framing. Keep the surrounding layout stable.
- **Sliders.** Let a lifted thumb transmit the local track color as it moves. At minimum and maximum, the semantic fill must cover exactly the corresponding amount of the full rounded track. Keep the thumb on the end-cap center and reserve overflow for the expanded lens. Drag beyond each endpoint and reverse while still outside the track: the value must respond to that next movement, not wait for the pointer to return inside. Relax velocity stretch when the pointer stops, settle on release or lost capture, and render only once per display frame.
- **Menus.** Keep the panel stable during row changes. A menu trigger can turn into a close glyph as the surface unfolds from it. Tie the icon, expanded state and panel to the same progress. Keep closed content inert and restore focus on dismissal.
- **Paired actions.** Match height, rounding and optical depth. A clear neutral secondary capsule can sit beside a saturated primary one. Use a lightly diffused face with dark ink, a thin bright crown, visible backdrop variation at the curved ends and soft contact shadows. Carry a restrained amount of the accent into the primary shadow. A short directional chevron sequence can acknowledge activation once. Pick hues for the current product and maintain text contrast.

For content changes, start with a 260–380 ms expansion. Reveal incoming content around 60–80% of the travel. On close, withdraw it first and let the shell settle over 220–360 ms. Clamp opacity and hit testing to legal ranges even when spring geometry overshoots. Retarget on a second action. Keep completion feedback tied to actual success.

## Paired glass actions

Inspect the [interactive example](motion-example.html) first. The two pills share a material and curvature. The clear one shows broad variations in the underlying printed colors. The saturated one transmits the same scene as variations in red, including deep red at dark edges and a bright face. Start with a gap around 0.14 times the height and labels around 0.3 times the height. Adapt widths and ratios to content and touch targets.

Use the following recipe when a hero control floats over a known photo or canvas.

1. Position real scene detail under the controls. Trace an edge from the unobscured source across each lens. Keep light and dark details under the ends and enough contrast behind the label. A uniform background gives the lens very little to bend.
2. Sample the matching crop of the same underlying scene. Diffuse the sample lightly and curve the image at the ends and bottom with the Snell engine. Use a directional crown, fine rim and soft external shadow with a little reflected accent color. Keep the center legible.
3. For the clear action retain original hues. For the dyed action modulate a saturated local hue by transmitted luminance. Avoid a near-opaque fill that erases the source. Choose the accent from the product palette. Keep label and icon shapes on a separate sharp layer. Check their contrast across the brightest and darkest areas.
4. Mount one fixed hit area per action. Let the decorative face expand and compress, with the optical geometry updated on each spring step. Give the primary action one short acknowledgment on activation. A label that reports success should reflect confirmed state.

**Transmission check:** Before calibrating tint, move the surface over at least two adjacent high-contrast color patches whose shared boundary crosses the center of the lens. The clear lens must visibly carry their hues and the dyed lens must retain their light/dark difference. If the photograph or scene is uniform under a button, temporarily use a calibration plate instead of making the dye or blur stronger; restore the intended scene after checking. A uniform field cannot establish transparency.

Load snell-glass.css, snell-lens-webgl.js, glass-motion.js and action-lens.js. Give each native button the lg-action class and two children, a decorative lg-surface containing lg-substrate and a sibling lg-content label. Define the fallback colors with --lg-tint and --lg-opaque. Call after the source has decoded and layout is ready.

```js
const lens = attachActionLens(button, source, {
  dye: primary ? [1, .018, .20] : null
})
const motion = GlassMotion.action(button, {rim: lens, grow: 2.5, compress: 2})
function dispose() {
  motion.destroy()
  lens?.destroy()
}
```

Use a canvas or origin-clean image that fills its displayed box. For a shared tilted plane, pass its positioned offset ancestor as the scene option. Put cropping and artwork in the source canvas. Call lens?.refresh() after source edits, scrolling relative to the source, or position changes. The helper observes size changes. Keep expansion below the 6 px sampling margin. Use this per-button WebGL approach for a small group. For many controls, share a renderer. For arbitrary live DOM use the existing refraction tier that supports that source. CSS blur and tint provide a fallback when WebGL is unavailable.

**Review before delivery.** Compare at the requested pixel density. Inspect at least one identifiable edge passing through each face, bright and shadowed ends on the primary, and visible directional lighting on the clear pill. Move the underlying scene and refresh to ensure those details follow it. A flat solid color, fixed decorative patches or only a glowing outline warrants another pass. Check label stability, press, release, reduced motion and fallback.

## Simple button implementation

Load snell-glass.css, snell-glass.js and glass-motion.js in that order. Use a native button with class lg-action and two siblings inside it, a decorative lg-surface containing lg-substrate and a separate lg-content label.

```js
const face = button.querySelector('.lg-surface')
const rim = SnellGlass.attachSnellRim(face, {
  morphMode: 'raf', profile: 'pill', lighting: 'vertical', darkScene: false
})
const motion = GlassMotion.action(button, {rim, grow: 2, compress: 1.5})
// On unmount
function dispose() {
  motion.destroy()
  rim.destroy()
}
```

GlassMotion.action owns visual feedback only. Use native click for activation. Use GlassMotion.spring(render, initial) for custom disclosures. Call controller.to(1) and controller.to(0) to reverse direction, and controller.destroy() on teardown. Render receives the current scalar immediately. For dynamic optical geometry, drive width, height, corner radius and rim updates from that value. Keep the filtered host free of scale transforms. Use the engine's track renderer for sliders and switches, and the dual spring for travelling selections.

Inspect rest, contact, maximum deformation, halfway through release and settled geometry. Check narrow layouts, touch scroll cancellation, keyboard activation, rapid reversal, loss of focus and reduced motion. Confirm one activation per intent, crisp lettering, no neighbor movement, no doubled edges and no residual frames after settling.

# Liquid Glass for Shared Selection

Use a single moving glass indicator for peer options that share a local control and maintain one active choice. Examples include segmented controls, tabs, view or mode pickers, and grouped navigation with a persistent active state. This is the default when designing these controls with Liquid Glass. Use the same pattern for horizontal and vertical layouts. A binary switch can express the same motion with its existing thumb. Independent toggles and multi-select controls each need their own state.

## Resting selection

Keep the track visually quiet. Place one inset, concentric glass lens behind the selected label. Keep all labels outside the displaced layer and give the selected label strong contrast. Choose the lens tint and transmission for the component's palette and backdrop. A smoked pill with white ink works over a pale track. Dark tracks can use a clearer lens or a lighter tinted fill, with ink chosen for contrast. Keep the bevel and light catch directional. Honor reduced transparency with a more opaque fill, and use system colors for the selection and focus in forced-colors mode.

## Moving between options

Keep the track and labels stationary. Move the same lens from its current position to the destination. Give the leading edge a faster response and let the trailing edge catch up, so the lens stretches briefly and settles to the destination's actual dimensions. Retarget from the current geometry on rapid changes. Keep the deformation bounded to the control's allotted space. Update selection semantics and content promptly, and preserve label legibility as the lens passes beneath them. Maintain a separate focus cue. With reduced motion, position the indicator at its destination immediately.

Use `SnellGlass.createDualSpringIndicator(indicator, {axis: "x"})` for a CSS indicator layer. Give it a fixed origin on the moving axis and pass the destination's inset start and end offsets to `moveTo(start, end)` in track-relative CSS pixels. Use `axis: "y"` for a vertical group. Measure actual items, including variable widths, and resync on layout changes with `{immediate: true}`. Destroy the controller when the component unmounts.

For visible bending during travel, apply optical refraction to the track texture and backdrop beneath the lens, with the same moving bounds. For a single substantial hero lens, feed those bounds into the WebGL engine. Keep the label and focus layers separate. Use the existing track-control renderer for a binary switch. A compact control on a flat track can use restrained tint and directional edge lighting when there is little backdrop detail to bend. Avoid adding animated backdrop filters per item.

## Contact-driven liquid selection

Use the optional [selection-motion.js](../engine/selection-motion.js) controller
for native-style interactive segmented controls. At rest, show a compact
quiet indicator. A quick tap slides only the resting indicator. A genuine hold or horizontal drag lifts one optical surface around the contacted option, grows it clearly beyond the track and preserves the resting shape’s corner family as it expands. Use a roughly 20–25% width increase and 25–30% height increase as a starting point; do not change a rounded rectangle into a pill. The lifted glass follows horizontal dragging, stretches slightly with movement, and settles into the closest option only on release. During pickup and release show only one optical silhouette, never a crossfade of two simultaneously visible shapes.
Keep every label above the optical layer. Cancel on Escape, pointer cancellation
or lost capture without changing the selected option. For vertical touch
scrolling, keep the control's touch action at `pan-y`. No permanent glass
glaze or multiple overlaid indicators is needed.

Load `snell-glass.js`, `snell-lens-webgl.js`, `glass-motion.js` and
`selection-motion.js`. Provide a positioned group, one decorative indicator
and native buttons with `aria-pressed`; keep the indicator below the labels.

```js
const selection = createLiquidSelection(group, {
  onSelect: button => applyMode(button.dataset.mode)
})
// External reset or responsive layout:
selection.sync(selectedButton, true)
// On unmount:
selection.destroy()
```

See the Geometry and Environment controls in the [interactive optical bench](motion-example.html).

## Check the component

- Confirm the resting lens identifies exactly one option across light and dark themes.
- Inspect an in-between frame in each direction for a continuous lens, stationary labels, and readable ink.
- Test rapid changes, layout resize, variable item sizes, keyboard focus, and reduced motion.
- Use the semantics of the underlying control. For example, use tabs for associated panels and a single-choice group for options.

# Design a component in context

Work at actual rendered scale. Place the component beside its real neighbors with the shortest and longest plausible content. Inspect a production example doing the same job and another with a different silhouette or interaction. Inspect the open, pending or completed state if available. Identify what the examples solve and where they fail this brief. Reuse good project primitives.

## Shape is a decision

For the pivotal component, compare two materially different constructions. Keep copy constant. Change emphasis, edge treatment, attachment, geometry or interaction. Ask which reads correctly at a glance, fits the surrounding rhythm and stays coherent after an action. Carry the winning logic through related controls. Do not vary radii for variety.

- A frequent row operation can be a quiet text action aligned to the value. A dense toolbar can use joined, squared segments with shared boundaries. A consequential decision can use an anchored action area with one unmistakable verb. A tactile portfolio control can be a piece of the artwork itself.
- Derive height from type, target size and surrounding row. Tune horizontal padding for the label and neighboring gaps. Compare square, small radius, softened or custom silhouettes against the container. Concentric edges may share a center with an inner radius near the outer radius minus inset. Unrelated shapes need no such formula.
- Test primary, secondary and destructive emphasis in one group. Keep focus independent of the surface. Use an outline with sufficient contrast and room to breathe. No glow or nested keycap clutter. A clear verb needs no redundant symbol. Never append a check to an idle affirmative action.
- Keep a generous hit area even for visually quiet commands. Test adjacent targets separately. See [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) for minimums and exceptions.

## Optical alignment and pending frames

Use a real button with a stable intrinsic size. One approach is to stack idle and busy groups in a single grid cell. Keep both in layout with visibility, hide the inactive label from accessibility and expose a single current name. Let the widest localized group size the button. Avoid fixed English widths. A plain inline spinner often aligns to the baseline and rides high.

~~~css
.command { display: inline-grid; place-items: center; font: inherit; }
.command > .phase {
  grid-area: 1 / 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5em;
  line-height: 1.3;
}
.phase[aria-hidden="true"] { visibility: hidden; }
.phase > svg { display: block; inline-size: 1em; block-size: 1em; flex: none; }
~~~

Use a separate span for label text. Center the spinner artwork in a square viewBox, accounting for stroke. Rotate around its own center. Check the label plus spinner as a single group, then compare the visible center of the spinner with the letter ink. Line boxes can align while ink floats. Inspect the rendered font at normal zoom, then magnify the crop. Correct the artwork or local font offset only when measured. Avoid a global translate hack. A loader replacing the entire label instead needs its own centered slot and accessible pending name.

Run [measure-control](../scripts/measure-control.js) in a browser fixture after fonts settle. Pass the button, visible group, label span and optional spinner element, then repeat in the next phase with the previous result. Check flags manually. Centering is tested only for centered designs. The ink estimate assumes one untransformed horizontal line. For complex scripts, multiline, rotated or custom graphics inspect pixels.

## Transitions have semantics

- Give immediate press feedback. On a real wait guard against repeat activation, expose busy state and retain keyboard focus. A focusable aria-disabled button needs an activation guard. Delay only an unnecessary flash of spinner. Do not simulate latency outside a labeled fixture.
- Change the verb to the actual operation. Preserve geometry through pending and retry. Avoid overlapping legible labels during a crossfade. Keep a static pending label under reduced motion.
- On commit ask what remains actionable. A one-time acknowledgment can become quiet text with the actual time and owner when known. Retire the button and move focus logically if needed. Avoid a permanent green disabled rectangle. A repeatable export may return to ready with a download link. A reversible toggle keeps its control. Announce the result once.
- On failure preserve context, clear busy and allow retry. Use persistent unboxed red text beneath the affected field or action while unresolved. Apply [feedback](production-feedback.md) and [lifecycles](action-lifecycle.md) for timing and recovery.

## Beyond buttons

- Metadata. Remove literal separators and read the text. Place the workspace in navigation, the source beside evidence, the device name beneath its field, or use a short sentence. Avoid automatic middle dots, pipes, decorative slashes and dash chains. Preserve meaningful punctuation, units, paths and actual data.
- Pickers. Match the trigger, opened list, focused item and selection. Align text in trigger and popup. Preserve long names, selected position, edge collision handling and keyboard behavior. Inspect below and above the trigger.
- Rows. Align numbers and units. Decide whether a row navigates or expands. Make secondary actions independent. Avoid badge, icon and text all repeating one state. Track hover, selection and keyboard focus separately.
- Panels. Inspect corners, edge spacing, close affordance, viewport limits, sticky actions and last scrollable item. Reposition help on resize. Clear background tooltips when a higher layer opens.
- Charts. Use measured tracks and marks. Check visual extremes, labels and hit regions. Distinguish a count from an ordered sequence. Preserve actual data and do not imply a timeline that has no timestamps.

## Evidence behind these decisions

[Carbon sizes](https://carbondesignsystem.com/components/button/usage/) illustrates different proportions for different contexts. [React Aria pending buttons](https://react-spectrum.adobe.com/react-aria/Button.html) demonstrates focus retention and pending announcements. [W3C status guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) informs updates without stealing focus. [CSS alignment](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/align-items) and [ink metrics](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics/actualBoundingBoxAscent) address different alignment questions.

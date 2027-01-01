# Directing an expressive portfolio

**Scope:** SKILL.md originality rules take precedence. Examples and techniques below are conditional historical guidance, not defaults. Do not import their visual motifs or interaction mechanisms unless independently justified by the current task.

## Find the behaviour

Start with a verb from real work. What can the visitor do to see evidence? Imagine two owners exchanging names and projects. If both sites still make sense, change the mechanism. A letterer might let the reader pull tension through a single ink stroke and watch its counters close. A repairer might register torn halves of a photograph and reveal the seam in raking light. Neither needs the same layout. Never claim a simulation is real data.

Choose an artistic constraint that also guides engineering. For print, draw separate ink plates with slightly different edges. For a miniature, plan distinct depths and occlusion. For pixel art, hand-design clusters on a small integer grid, repeat a limited ramp of hues and reserve one bright value for the moving subject. Keep large shapes quiet around intricate detail. Set text against the actual contours. Recompose the crop and anchor on mobile. Spend time on the frame that remains after motion stops.

## Stage a sequence

These are starting values for tuning. They are independent of the examples in the archive.

- Arrival. Start with legible evidence immediately. Over roughly 0.8–1.6 seconds reveal construction, material and a final small consequence in that order. Reuse the same paths or scene coordinates across stages. If assets really load, bind progress to readiness. Allow a scroll or deep link to take over immediately. No percentage theatre.
- Rest. Let one process continue around the edge of attention. Vary intervals and amplitude with a reason. A nearly still page can have a very precise recurring action. Avoid synchronous bobbing. Pause invisible work.
- Passage. Tie distance to a change in meaning. For instance, a whole becomes a cutaway at the section explaining its construction. Design the halfway composition. Make returning up the page resolve naturally. Keep native scrolling and give readers stable text.
- Agency. Let an action leave visible evidence on the subject. Explain why the result occurred next to it. Make a second action or reversal meaningful. A toggle that merely replaces a sentence rarely carries the idea. Echo the action in small places like a registration mark snapping into alignment and the index inheriting the chosen ink.
  If the main object has scrolled away, bring its mechanism into the current viewport. A remote label update is easy to miss. Let the action change something local that the visitor can see beside the control. Check the seam between hero and work by cropping away the hero. Can the visitor still recognise this person’s visual language?
- Departure. Bring back an earlier element changed by the visitor's choice or distance travelled. Place the actual contact action within reach even if the visitor skipped the experience. Test the untouched ending too.

## Implementation patterns

Use only the patterns the concept earns. For SVG, define a single group of paths. Draw the skeleton via stroke-dashoffset with pathLength="1", then reveal the fully painted copy through a moving clipPath in the same viewBox. Vary the edge along the subject's topology. Keep the base visible until the wipe passes. Set default markup to the finished state and opt into the sequence when JS starts.

For scroll, measure an untransformed container. Animate its child. Derive every intermediate pose from progress so fast reversal works. Example for a passage taller than the viewport with a sticky child:

```js
const clamp = x => Math.max(0, Math.min(1, x))
function phase(p, start, end) {
  const t = clamp((p - start) / (end - start))
  return t*t*(3 - 2*t)
}
function pose(section) {
  const r = section.getBoundingClientRect()
  const p = clamp(-r.top / Math.max(1, r.height - innerHeight))
  return {split:phase(p,.05,.52), inspect:phase(p,.42,.86)}
}
```

Schedule one render per frame on scroll and resize. Render once on page restoration. Use elapsed time for independent ambient motion. Cache dense textures, resize backing stores only when dimensions change, and avoid per-frame layout reads inside loops. For pointer tracking, converge by a fraction 1−exp(−dt/90) with dt in milliseconds. Stop when settled. Keep selection separate from hover. Native buttons handle Enter, Space and touch. If interrupted, animate from current values or cancel stale callbacks. Make reduced motion pick an informative static composition with immediate state changes and no enforced sticky travel.

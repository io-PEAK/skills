# Motion by purpose

When choreography, interactive vector or 3D is central, use [craft-tool research](craft-tools.md) to investigate appropriate professional tools and runtimes rather than defaulting to whatever library is familiar.

Map trigger, changed element, persistent anchor, interruption, exit and reduced alternative. Give immediate feedback. Do not wait for animation to update the underlying state. Keep focus visible and avoid remounting the shell.

- Use CSS for local transitions. Start around 100–160 ms for controls and 160–240 ms for surfaces. Tune to distance. Name properties. Avoid transition-all, nested competing transforms and broad blur. Use the stack's layout tools for shared geometry.
- Sidebar. Transition a bounded grid track between explicit sizes with min-width zero on the workspace. Keep the toggle outside the disappearing region. Fade labels without wrapping, make hidden content inert and restore keyboard access on expansion. If reflow is costly, measure the two end states and animate the difference on a wrapper. Mobile drawers translate with their scrim.
- Segmented choices. Place a single indicator behind the labels. Measure the selected item's offset and width after fonts load and on resize. Transition from the current position on reversal. Keep the rail mounted. Check contrast at the midpoint and move savings copy outside the sliding label if necessary.
- Routes and overlays. Keep common navigation stationary. Crossfade changed content or move the related panel a short distance. Retain outgoing surfaces through exit, prevent stale callbacks from closing a reopened surface, return focus and clear scroll locks. Hide background tooltips when a tour or dialog starts. Never animate old private content across an account switch.
- Commands. Reserve the widest label, mark busy while a real job runs, prevent double submission, delay only a distracting spinner on near-instant work. Keep existing content during refresh. Render actual state on completion or failure. Announce results once. Never manufacture latency.
- Use GSAP when sequencing, reversible overlapping tracks, SVG paths or scroll progress simplify a real composition. Prefer the project's existing solution for simple motion. For scroll work register ScrollTrigger once on the client. Scope setup to the component, load only where needed and keep all information visible with JS disabled.

Example for a staged product illustration with noninteractive layers. Adapt the selectors. Import gsap and ScrollTrigger from the project's installed packages. Call after mount and use the returned function on unmount.

~~~js
function stage(root, gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger)
  const mm = gsap.matchMedia()
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    const input = root.querySelector('[data-input]')
    const result = root.querySelector('[data-result]')
    if (!input || !result) return
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root, start: 'top 85%', end: 'center 55%', scrub: true }
    }).from(input, { y: 18, opacity: 0.45 })
      .from(result, { y: 30, scale: 0.97, opacity: 0.35 }, '<35%')
  }, root)
  return () => mm.revert()
}
~~~

Use a paused timeline with play and reverse for a reversible locally controlled sequence. Refresh measurements after layout-changing assets settle. Clean up external listeners. Never globally kill unrelated triggers. Test route remount, preference changes and fast reversal. With reduced motion, omit pinning, parallax, stacking, scrubbing, automatic movement and scale effects. Keep final content and state changes readable. Test the actual intermediate frames.

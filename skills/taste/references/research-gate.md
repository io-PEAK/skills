# Research that changes the hardest part

This is a build gate, not a bibliography task. Use the existing research.md for source strategies and evidence details. The intended result is a better artifact, not more notes.

## Identify the surface before searching

| Asked for | Study direct examples | Study adjacent material/technical question |
|---|---|---|
| Personal portfolio, artist or designer showcase | Actual portfolios with real bodies of work, their detail/index/return experience | Print, gallery installations, film titles, handmade objects, expressive navigation or an authored interaction. What captures this particular maker? |
| SaaS marketing site | Similar tools' actual feature storytelling and visitor journey | Product demonstrations, diagrams, editorial compositions, domain artifacts. How does the feature work and how can its behavior become artwork? |
| SaaS product/admin/analytics | Running product views with realistic data, filters and open or failing states, not just marketing | Workflow docs, task observation, data viz and component libraries, responsive controls. How does a user complete/recover the repeated task? |
| Commerce/hospitality | Relevant listing, object detail, discovery, reservation or checkout | Real physical subject/material, photography, spatial scenes, service flows. How does the visual communicate the experience and the booking remain usable? |
| Experimental or game-like site | Actual interactive experiments/games with comparable intent | Animation, graphics, simulation, physical motion, art. What makes the central phenomenon convincing? |
| Existing small patch | Current system and specific failing component | The relevant primitive, platform behavior or bug. Do not research unrelated sites or redesign the app. |

For mixed tasks classify surfaces independently: a product landing page can be cinematic; the app should remain usable without the cinema. Research whichever detail the user cares about most rather than guessing based on genre.

## Evidence sequence for substantial new work

1. State the hardest user-visible question before browsing. Examples: a believable fish swimming close to glass; show remote sessions continuing after disconnection; a navigation layout that supports 25 destinations; a save that fails without losing user work. Do not let an incidental palette or topic reference satisfy it.
2. Inspect a **direct** rendered example, an **adjacent** example solving the visual/interaction problem differently, and a **technical** reference (actual public frontend styles, scripts, asset formats, framework example, source repository or primary implementation documentation). More is useful only when it changes a decision. Include the user's supplied material. Never treat search snippets or HTML title text as visual evidence. If a source is inaccessible, use an alternative and record uncertainty, not a claim that you saw it.
3. Use [craft-tool research](craft-tools.md) to investigate the actual production workflow, tooling, libraries, assets and techniques behind the hardest visual or interaction, beyond CSS screenshots. Distinguish authoring from runtime. View the relevant crop or state at normal size. For motion, operate or view actual playback when possible, not just a still. Inspect public source only as needed: determine DOM vs image/video/canvas, locate the relevant CSS/JS/asset path, identify transforms, masks, geometry, timing or layout rules. A minified bundle may make the original mechanism uncertain; do not assert a guessed implementation or extract proprietary assets/code for reuse. Distinguish observed visual effect, confirmed implementation and hypothesis. Use published examples/licensed methods to implement a new interpretation.
4. Write one terse line per useful source: `source | observed mechanism or interaction | decision it changes for this brief | check`. E.g. "room glazing frames sea | keep room foreground and fish behind glass | render through actual crop at two distances." Research must improve **the hard element**, not just page colors. Explicitly check actual defining secondary surfaces (nav, menu, footer/closing, distinctive control, reveal or model if relevant). Collect evidence of the specific rendered state and concrete decision it changes, not merely a URL. If no suitable visual reference was inspected, do not claim research completion. Use adjacent examples or a capable tool study without copying visual signatures.
5. Build two small meaningfully different runnable trials of the hardest behavior/composition. One may be a restrained design; don't just swap colors or add more effects. If art is central but the agent has produced crude primitives, explore actual media/geometry/lighting and make a credible detailed subject before multiplying it. If interaction is central compare actual working arrangements and state changes at realistic density. Keep trials isolated/local; don't send the user separate previews unless requested.
6. Capture and compare the actual rendered result, not the code. Check a close crop, actual usage size and narrow view. Choose the stronger direction using subject specificity, clarity, optical craft, continuity, and performance. If neither meets the brief, iterate the weakest piece once more before filling the rest of the page. When tools/media are genuinely blocked, make the strongest feasible alternative and state the limitation. Do not stall straightforward work to satisfy a quota.

## Example: ocean hotel

Direct: real underwater hospitality imagery for room structure/lighting and booking context. Adjacent: actual schooling fish, underwater animation and aquarium films for silhouette, tail movement, depth, light and pauses. Technical: primary references for water caustics and morphing/instancing; examine actual public graphical demos and their asset/code strategy. A hotel stock photo is not evidence that triangular fish are convincing. Prototype a single believable swimmer and a camera through glazing before multiplying it; compare a scene with depth and a restrained light-field treatment. [Water caustics](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-2-rendering-water-caustics), [Three.js animation](https://threejs.org/manual/pages/animation-system.html). Do not copy the referenced game/site's assets, color scheme or choreography.

For visual storytelling, connect each reference to a real illustrated proof using [Canvas-to-motion](canvas-to-motion.md) and [page narrative](page-narrative.md); do not spend all research effort on the hero.

## Hand-off

Keep the source-to-decision trail and comparison brief in build notes, not on the interface. Report only what changed and material limitations. An automated heading/motion check does not measure whether art direction or a model's judgment improved. For a model comparison keep prompt, model, tools and budget constant except the skill version; compare actual renders without cherry-picking.

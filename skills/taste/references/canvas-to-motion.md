# Canvas to living illustration

Use for original art in a site, product story, portfolio exhibit, editorial layout, technical figure, empty state or meaningful UI illustration. This is the Canvas Design approach adapted for web/app delivery: author an image with deliberate visual thinking; then selectively bring the relevant parts to life. Canvas is a way of composing, not a demand to use the HTML canvas element, procedural geometry, generic vector shapes or a separate image-generation service. A static Canvas Design workflow alone does not provide interactive layers.

## 1. Decide what this illustration must communicate
Read [page narrative](page-narrative.md) and [research gate](research-gate.md). Art-first projects express the maker/subject; commercial storytelling explains the product; functional product surfaces remain primarily usable. State the actual visual question and the viewer's intended understanding. Consider real UI or an existing artifact before inventing a graphic. For an authored illustration choose the object, metaphor or relationship distinctive to the subject. Look at real objects, diagrams, editorial illustration or artist/studio breakdowns, adjacent material and technique references. A compelling illustration can be nonliteral but must feel specific; no generic orb, random code or rows of colored boxes.

Write a compact internal art direction, not a poem displayed on the site:
- central motif and intended feeling/meaning;
- form and material, palette/value structure, focal point and negative space;
- composition, scale, hierarchy and fine detail;
- relationship to the surrounding type and recurring identity;
- what changes, where it moves, and what remains fixed.

If a Canvas Design skill/tool is available, use its art-direction and static composition workflow where suitable. Otherwise carry out this standalone method. Do not reproduce someone else's skill, assets or signature artwork. Use actual tools from [craft-tool research](craft-tools.md) based on needed fidelity and runtime; do not ask the user to specify the implementation.

## 2. Design the still like a finished artwork
First create a strong composition at the dimensions it will actually occupy. Compare two different interpretations of the important idea, including a restrained option. Avoid mistaking an empty schematic, unrefined triangle mesh, stock icon grid or placeholder for authored art. Use geometry, rhythm, handcrafted detail, material/texture, precise silhouettes, intentional shadows and lighting, deliberate negative space and coherent foreground/background. Add specificity where it matters (real joints in mechanisms, real workflow states in product art, coherent perspective, anatomy, occlusion, believable material behavior). A flat line drawing can be wonderful if it explains the object; photorealism is not required. Fine detail earns attention at close-up without overwhelming the intended size.

Use real supplied/licensed sources, original artwork, vector or raster editor, appropriate Canvas 2D, SVG, procedural 3D, authored model or commissioned/generated assets when feasible. If using a bitmap tool for art, produce the actual usable asset with a clean crop and editable/source layers when possible. Don't just place a brand image behind text. Treat typography as intentional and keep words minimal in artwork; essential content and labels remain legible, semantic and accessible outside it. No pre-heading kicker, fake caption, decorative number or gratuitous figure labels. Technical annotations are valid when they explain the figure.

**Render before expanding the page.** Compare the full-size static candidate with real sources, a crop and intended viewport. Inspect geometry, clipping, materials, detail and relative scale. Fix the weakest part, then re-render. A beautiful rest pose is the quality gate, not a temporary frame covered by motion. Keep a usable static result if animation cannot be delivered. Preserve editable source and optimized export where relevant.

## 3. Bridge artwork to interaction rather than animate the whole image
Use the following short implementation note for the most important illustration:

`claim or feeling | depicted object and actual state | composed still | separate movable layer(s) | trigger and reverse | touch/keyboard/static fallback`

Decide what parts move and why. The same frame, perspective, origin, material, masking, depth and typography should persist across states. Keep fixed layers fixed. Motion should reveal a relationship, respond to a real change, add a tactile detail or support the story, not merely bob the entire picture or attach a random hover tilt. For meaningful illustrations, design an appropriate hover/scroll/action or ambient response when the concept benefits; quiet stillness is legitimate for critical/dense/calm contexts. No forced effect or idle loop.

- A schematic can reveal the real layers of a mechanism, illuminate the actual link or trace the path that matters. A technical drawing can show the change in a part, its support and the resulting relationship.
- An object illustration can press, slide, assemble, reveal its inside, bend or change lighting around its real anchor. If 3D is required, work with geometry/material, not just a raster image scaling up. Preserve realistic proportions and physical attachment.
- A simplified interface exhibit can move between truthful task states, focus the relevant target or reveal the consequence. Use real product markup/widgets or an accurate capture where available. A staged sequence must be labeled as a demo if mistaken for live product. Do not create fake controls.
- An editorial illustration may have an independent small responsive detail, purposeful crop/reveal or a controlled parallax layer. For a portfolio, derive the interaction from the artist's own work. Don't require every illustration to be clickable.
- If image art is flattened, preserve the base image and author meaningful separate foreground/background layers, transparent exports, SVG/HTML groups, masks, or a matched original motion asset. A screenshot or single PNG does not contain independent moving parts; don't fake separation by distorting it randomly.

Choose CSS or SVG for simple layer transitions, Motion for layout/gesture, GSAP for authored sequences and scroll tracks, Rive for stateful original vector motion where actually available, or Canvas/WebGL/3D for genuinely spatial/physical interaction. See [spatial composition](spatial-composition.md) and [motion recipes](motion-recipes.md). Scope animation, coordinate exits and reversal, preserve the DOM/scene anchor, maintain text contrast, pause offscreen and clean resources. Animate through actual real state, not timers intended to simulate successful work.

## 4. Build a functional rest → action → result → return slice
Make the actual motion deliverable, not a still with a promise that it could animate. On hover-capable devices preview opportunistically; never make important evidence hover-only. Provide keyboard focus and a tap/press or equivalent static state on touch where meaningful. Keep deliberate motion nonblocking, allow reversal and rapid interruption, maintain effective hit targets and reduced-motion fallback. Ensure visual-only layers cannot intercept actual text or controls. For semantic interactions expose the real control and state instead of inaccessible canvas hit-only content.

Render and inspect rest, trigger, key intermediate and settled frames, reverse/hover out, repeated input, phone and reduced motion. Check source-faithful geometry/details, start/end continuity, no clipping or occlusion, no random floating pieces, no flash or disappearing layer and no invented state. An optional before/after illustration can make a relation clear when motion is off. Do not claim fidelity from code or a static screenshot. Use the [motion observer](../scripts/observe-motion.js) when sampling relevant DOM/SVG layer behavior and record actual playback; canvas pixels need visual/video inspection.

## Specialist workflows to use when they fit
When available, learn from detailed isometric solids/technical illustration, dimensional drawing, interactive line figures, product UI capture and motion-storyboarding skills. For solid figures, follow actual painter order, surfaces, proportions, structural attachment, edge geometry and movement. For a filmed or staged product exhibit, capture genuine states and compose emphasis, occlusion, motion and cuts; never recreate claims from invented data. For an animated model, use the existing asset pipeline if suitable and verify texture/rig, animation and integration. These techniques inform the originating artifact; don't create a separate preview unless requested. Do not import third-party libraries or engine files without licensing/access and a real need. See [craft-tools](craft-tools.md).

The result must be a coherent, useful original visual at the intended scale, with the motion making its idea clearer or more enjoyable. Do not turn every style into technical isometric line art, character animation or CGI.

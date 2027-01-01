# Living-world motion

Use for atmospheric loops, characters in a setting, weather, natural phenomena and mechanical scenes. A still can be excellent while a loop feels dead if only particles move over it. Preserve the art direction and static architecture.

## Plan a physical chain, not a list of effects

Before animation, locate the actual geometry on the still at native resolution. Mark supports, contact points, occluders, moving silhouettes, light sources, wet surfaces, and wind or gravity direction. Pick the scene's main action. Sketch a few poses or time samples that distinguish beginning, contact, response and rest. Keep a compact scene-specific map with source layer, trigger, trajectory, affected layer/mask and stop condition. Select only appropriate responses: a quiet landscape needs fewer moving elements than a mechanical scene.

Examples of causal relationships, not mandatory ingredients:

- Wet platform: rain meets roof, water runs down slope and collects at a low eave, intermittent drips fall from that edge and strike a specific puddle; tiny splash, then flattened expanding ripples disturb only the local reflected light. Near and far rain differ in size, density, apparent speed and color. Rain behind a building must be hidden; foreground rain can cross its silhouette, but should not imply water penetrates it. Sheltered dry areas are not puddles. Keep runoff attached to the edge.
- Person waiting: stable planted stance with consistent feet, proportions, umbrella grip and head facing. Author the few pixels of a breath, shift of weight or blink; jacket hem and umbrella rim respond to the same gust with slightly different timing. Move connected parts together, leave long rests. Do not bob an entire character uniformly or regenerate the full background for each pose.
- Water or reflective glass: split source, receiving surface and foreground occluders. Preserve the reflection's relation to its subject. Disturb samples only near impact or moving wave; let them settle. A reflection is not independent flicker. Wet paving and deep water need different reflection widths and motion.
- Leaves, cloth, cables: establish hinge/root/fastener; gust travels toward the tip with lag and different recovery rates. Use bounded displacement or authored cels, never free-floating shape replacement.
- Mechanical motion: determine linkage, pivot, contact and load. A wheel, belt, door or lever carries connected parts with it. Secondary reaction stops when driving motion stops.

## Layer and timing discipline

Separate fixed painting, far atmosphere, primary actor, local responses, near atmosphere and foreground occluders. Design painter order explicitly. For same-plane contacts, use a shared event clock: falling drop reaches annotated landing point, splash follows, ripple expands and disappears. The contactState and rainContact helpers in assets/engine.mjs provide periodic drop + response phases and masked drawing; choose actual geometry, colors, cadence and material. These are not a fluid simulation. Use independent phase offsets or sparse authored schedules within one common period to avoid synchronized movement. Prefer authored discrete poses for characters. Keep secondary motion quieter than the principal action; for general motion and material-specific technique selection, see [animation direction](animation-direction.md).

Draw at logical resolution. Quantize movement, preserve clusters, silhouettes and connections; avoid scaling or glowing the image. Use palette steps for fading highlights. Hide segments behind actual occluders; dim distant planes. Clip every response pixel, not only its center. Leave purposeful stillness. Exact period closure includes subordinate states; reset offscreen, behind an occluder or during rest rather than teleporting in view.

## Review isolated effects

Keep the initial still for comparison. Inspect principal action alone, response alone, and combined loop; toggle ambient weather separately. Use filmstrips around contact and gestures and repeated playback at intended speed. Look for impossible crossings, disconnected supports, repeated sprites, shimmer across static clusters, uniform beats, frozen responses and seam jumps. Compare contact positions to artwork in enlarged native-grid crops. Verify that asserted static masks do not change except through intentional passing foreground layers. Fix the worst failure before adding another effect.

A periodic render or frame-difference count is not proof of good choreography. Report actual inspection, limitations and retain editable layers.

# Spatial composition and authored motion

Use when a hero, exhibit, portfolio or feature story benefits from a designed world. No automatic requirement for 3D, shadows, dark mode, floating UI or a certain effect. The actual product and identity determine the medium.

## Learn the relationship, not the skin

The supplied MonoCode remote-access stills show a strong focal device card with legible CPU/disk/connection and operation details, part of a coherent sloping scene. Other plates sit farther in the scene and are optically defocused. Subtle layer thickness and edge highlights provide material; pixel-like connections follow the same plane and communicate remote relationships, rather than floating random decoration. The viewport frame and restrained navbar form a stable silhouette outside that artwork. The empty areas are intentional breathing room, not unfinished padding. The current public homepage was inspected but no matching old remote-section CSS was established, so the exact original technique and motion cannot be asserted from these stills.

Transfer the mechanism: group real domain objects as an intelligible spatial relationship, choose what is close, what recedes, and what remains sharp. A flat editorial treatment may win. The physical objects or tasks should change in a different domain; do not recreate the pictured SSH card, purple dots, palette, logo, exact angle or interface.

## Construct a scene

- Sketch the camera/framing, ground plane and focal subject before decorating objects. Compose near/mid/far layers, believable occlusion and consistent vanishing point. Give them coherent relative scale and space between groups. Let meaningful connection paths share object coordinate space; don't let the marks float disconnected. Use one main focal region and preserve negative space for actual text.
- Use finite depth and material: crisp focal surfaces, subtle bevel/contact shadow where earned; softened secondary background/rendered artwork as a deliberate depth-of-field approximation. A background layer can sit behind the focus plane, not just a lower z-index. Crop and let the scene extend offscreen only if nothing essential disappears.
- CSS 3D is adequate for planar DOM/SVG exhibits. Put `perspective` and `perspective-origin` on a common parent; use `transform-style: preserve-3d` on relevant scene wrappers; use rotateX/rotateY and translateZ to position layers. Negative Z recedes; positive Z approaches, but z-index alone cannot create perspective. Set explicit origins, consistent camera and layer placement. Overflow clipping, filters, opacity and some other grouping styles can flatten a preserved-3D subtree; clip on an outer frame and apply blur to individual noninteractive leaf artwork, not the scene root. Keep fixed nav and working controls outside transforms; avoid hit-testing problems from misleading transformed interactive cards.
- For non-planar objects or real lighting decide between original rendered assets, SVG with correct painter's order, Canvas 2D or WebGL/Three.js geometry, textures and shaders. Research the specific real material and motion; choose useful fidelity over either brute complexity or placeholder primitives. Distinctive iconography can be custom illustrated, but ordinary action icons must still read clearly.
- A graphic representation of a real product can use decorative defocus or perspective for nonessential context; core text/interactive buttons stay sharp and accessible. Label simulated product data honestly. Do not force perspective into the day-to-day working app.

### Minimal depth mechanism (not a hero template)

For a planar exhibit, keep the art root separate from live navigation. Render the same object with and without depth to inspect geometry, then make an original composition using actual domain content. Adapt the values to the actual view.

~~~css
.exhibit-frame { position: relative; overflow: clip; /* clip outside scene */ }
.exhibit-camera { perspective: 900px; perspective-origin: 52% 44%; }
.exhibit-world {
  position: relative;
  transform-style: preserve-3d;
  transform: rotateX(24deg) rotateY(-18deg);
}
.exhibit-world > .near { transform: translateZ(48px); }
.exhibit-world > .far  { transform: translateZ(-110px); }
/* Do not set opacity/filter/overflow:hidden on the 3D world itself.
   If a noninteractive leaf is defocused, intentionally test its compositing. */
@media (prefers-reduced-motion: reduce) {
  .exhibit-world { transition: none; animation: none; }
}
~~~
Depth ordering and perspective should be visible when the camera changes; the foreground text should still be readable. If blur or a mask flattens the actual geometry, separate that effect from the preserved scene. Keep essential controls outside this decorative exhibit; never make required product controls hard to read to simulate depth.

## Derive motion from spatial logic

Before implementing define what persists, what moves, around what anchor and why. Choose the right technique: CSS transition for a local surface; measured FLIP/shared-element or View Transition where geometry changes and browser support permits; GSAP timeline for choreographed sequences, reversible tracks and scroll-camera work; canvas shader/3D animation for living geometry. Avoid a generic bounce, everything floating, routine pop on hover, abrupt zoom or delayed navigation. Consider content entering a common plane, camera revealing relationships, a material reaction or a clear state-driven reveal. Use a single motion language with different timing for different tasks.

Test starting, intermediate and end frames, reverse, rapid interruption, scroll entry from multiple positions and reduced motion. Reserve normal UI flow and keyboard hit targets; a narrow screen should get an intentional crop or re-composed view, not a shrunken desktop with cut-off words. A strong static composition must remain when motion is off. Prevent excessive GPU work, pause expensive offscreen effects, and use local fallbacks. Do not make an invisible hero block input.

Technical primary references: [CSS perspective](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/perspective), [3D flattening rules](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style), [translateZ](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/transform-function/translateZ). These describe available techniques, not a required effect.

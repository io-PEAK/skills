---
name: animated-glyph-halftone
description: Create and tune animated glyph halftones, ASCII-style illustrations, interactive ink textures and generative motion for web pages, icons, lettering and standalone HTML. Use for matching a supplied treatment or inventing a distinct mark system with similar contrast and motion.
---

# Animated Glyph Halftone

Separate the subject, the marks that render it, and the way they move. Identify which of these the user wants changed. Keep an existing subject recognizable when exploring textures. For an unspecified web experiment, deliver a self-contained HTML file with a working preview. For a site, integrate with its rendering stack and preserve surrounding design.

## Choose a direction

- **Reference match.** Estimate grid pitch by counting marks across the silhouette. Compare the darkest, middle and brightest regions for mark density, size, orientation and edge falloff. Reconstruct the silhouette independently of its shading. For the Galaxy-style treatment try 40–50 cells across, bright square cores with sparse hollow rings and cuts, and a gentle traveling light wave. Use motion evidence when available. Explain any timing inferred from stills.
- **Original work.** Default here when given only a vibe. Retain qualities such as negative space, quiet tempo or luminous edges. Invent the basic stroke, how neighboring strokes connect and how tone evolves. For example, pair branching veins with pulses from root to tip, nested crescent cuts with shifting apertures, or woven strands with alternating overpasses. A palette swap or a new object filled with the same marks is insufficient for a texture request. Avoid carrying over recognizable logos or page copy.
- **Exploration.** To compare treatments, hold shape, scale, lighting and speed steady. To compare structures, hold texture steady. Choose a useful number of visibly distinct options. Inspect a zoomed detail and a thumbnail. If two options differ only close up, vary the spacing or flow direction.

## Render the effect

Use the relevant starter as editable source in the destination project. Leave the installed originals intact.

- [assets/sculptures.html](assets/sculptures.html) samples parametric surfaces with a depth buffer. Replace surface for new geometry or replace the mark drawing loop for new textures. For lettering, icons or supplied artwork, substitute a sampled alpha mask and luminance field. Preserve holes and thin strokes. Keep meaningful text accessible.
- [assets/glyphs.html](assets/glyphs.html) compares six continuous stroke treatments on a common curve. Change point to define the subject and draw to design new strokes. For arbitrary masks, trace along lines of equal brightness or use clipped streamlines tangent to the mask edge. Remove demo controls when embedding decorative artwork.

Map light to ink coverage. On a regular grid, scale a filled mark’s width by the square root of desired coverage. For open strokes, control length or thickness. Use stable cell IDs for variation and a continuous phase for motion. Avoid rerolling every cell per frame. Give bright faces and shadow faces distinct distributions. Check that negative space survives at the final size.

Use elapsed seconds and a shared speed factor for linked layers. For a quiet loop start with an 8–14 second light sweep. Ease pointer changes and return smoothly on exit. Keep idle motion independent of hover. When tuning speed globally, include hover and background motion without compounding earlier local overrides.

Size the backing buffer for the display density, bound sampling work, pause offscreen rendering and clean up callbacks on unmount. With reduced motion, draw a composed still and allow intentional playback. Verify at the intended desktop and mobile sizes, compare separated frames, and exercise any controls. Report what was actually previewed.

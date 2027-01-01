# Art-direction workshop

## Compose before effects

A pixel-art scene can communicate a whole mood within a tiny canvas. Establish the camera and a recognizable silhouette. Divide the composition into major value masses before rendering detail. Decide what should be sharp, what disappears into atmospheric perspective, and where the brightest few pixels belong. A warm lamp may have a small brightest core, a restrained local highlight on a rail or facade, and an elongated interrupted reflection in water. Shadows should be cast and supported, not ambient decorative gradients.

Draw small features in clusters of related pixels. On a stone face, vary sizes, angular facets and shadow directions with geometry. On wood, align seams with perspective, use a few irregular grain hints, and reserve fine detail for focal objects. Use coherent multiscale texture, not independent per-pixel noise. Dither only where it gives a meaningful tonal transition or characteristic material; a uniform checkerboard makes everything look flat and synthetic. A limited palette can still have several related ramps for water, sky, terrain and light.

## Reference-quality review

The provided reference collection spans pools, metal/glass still lifes, dusk skies, snowy streets, rain, mountain valleys, trees, vehicles, architecture and star fields. The transfer is technique: clear silhouettes, limited indexed palettes, strong subject details, restrained moving layers, clustered detail, physically meaningful reflections and a consistent pixel grid. Never reuse another artist's identifiable layout or assets. Research the actual subject rather than using the same landscape for every brief. A 320×200 raster with a convincing scene is more valuable than a 1920×1080 image with a pixel filter.

The sample development compared two original compositions. The first roof/window scene needed more specific timber, lighting, silhouettes and believable horizontal wave fragments; the initial water swirls were distracting. The second coastal scene's first reflection formed an artificial triangular wedge with heavy uniform Bayer dithering. It was replaced by a continuous palette ramp with thin broken horizontal facet clusters and localized dither. Further refinements added crevice geometry, rock-edge foam, lighthouse detail and quiet sky motion. A third close-up storm lantern tested curved brass, a fixed glass mask, authored flame and snowfall; the first rough oval reflection was replaced by a muted mirrored lantern silhouette isolated to the correct window pane. None of these procedural examples establishes a claim of human equivalence; judge the artifact itself.

## Motion recipes

- **Water**: sample or author reflected colors from the same light/scene, project into a mask, sample at periodic phase with integer displacement, break into longer strokes in the foreground and shorter in the distance. Keep foam attached to shore. Use few levels of light instead of interpolated opacity. For still ponds, expanding ripple strokes may appear/decay; for waves, actual movement of broken bands and shoreline contact is more convincing.
- **Wind/weather**: different depth speeds and particle sizes; continuous vertical wrap that occurs at the viewport edge; drift follows wind direction, not arbitrary zigzag. Rain affects water and backlight in appropriate regions. Preserve all static forms behind translucent foreground shapes as intentional palette choices.
- **Light**: small cycle of adjacent palette indices in the emitter/affected area. Use occlusion and texture in surfaces where light actually reaches. No changes on unrelated surfaces or pulsing whole-image brightness.
- **Organic cloud**: directed coherent noise or hand-shaped pixel clusters; several related shapes with varying scale. Preserve value grouping, avoid over-diffuse procedural texture.
- **Sprites**: each important action with explicit key poses and spacing. Preserve the character's anatomy, ground/contact and silhouette. Use outlines only if actual visual direction calls for them. Sprite sheets are editable animation assets, not separate re-generated inconsistent images.

These are options, not a required aesthetic. Choose the relevant recipe for each project and verify actual output.

# High-fidelity object and scene production

Use when an actual three-dimensional or realistically represented subject is central. Classify the need: a truthful static visual, a few material previews, a rotatable/configurable object, animated physical system or abstract spatial illustration. Do not impose 3D on a flat product or a working interface that needs speed.

## Separate asset authoring from rendering and UI

Three.js renders the scene/model you provide; it is not a sculptor. React Three Fiber is an integration option when the stack fits. For a simple glTF/GLB viewer with orbit and material variants, consider model-viewer. Neither makes crude geometry realistic just by adding light or shadows. A strong 2D original/authorized photo may win if rotation and continuous shape changes are unnecessary.

Choose an asset production route by fidelity, interaction, and available tools:
- User-supplied/authorized manufacturer CAD or 3D asset, when depicting the correct object and license permits reuse.
- Author an original model in a suitable modeling tool (e.g. Blender/CAD). Build correct proportions, topology, curved/beveled surfaces, joints, attachments, negative space and coherent scale. Use subdivision or higher-detail shapes where justified; export optimized GLB/glTF. Do not substitute overlapping primitive blocks for realistic form.
- Multi-view reconstruction/photogrammetry can use consistent, overlapping authorized photos of the same physical object, stable lighting and adequate surface features. A few unrelated views or separately generated images are not a reliable scan. If choosing a text/image-to-3D tool, verify current access, rights and export; inspect actual model, scale, surface, unseen sides, topology and consistency. Correct generated geometry where necessary.
- For a static object or discrete variants, high-quality original generated artwork or prerendered views may be a better choice. Maintain the same object across materials/viewpoints; label fictional concepts honestly. Do not claim a flat illustration is a rotatable 3D model.

## Multi-angle asset proof before building

Research real subject anatomy, dimensions and material: front, side, rear, top where relevant, perspective and detail views. Ensure same product or use adjacent examples explicitly as inspiration for an original object. Observe silhouettes and thickness, joins, negative spaces, curves, underside, supports, material texture/finish and believable physical contact. Unknown dimensions remain approximate.

Render the actual asset at intended scale from relevant angles; compare matching reference/asset crops with the same framing. A neutral/clay view isolates mesh quality, then lit materials reveal their behavior. If one view resembles the subject but another collapses into crude geometry, fix the model first. The relevant angles vary by object. Use [proof-board](../scripts/proof-board.py) to compare real image captures in matching slots. Capture an actual view, not a claim.

Use coherent camera, physically plausible directional/environment light, PBR where appropriate, texture maps with UV scale/direction, material-specific roughness, normal/metalness properties and credible contact shadow. Keep scene presentation calm, with no arbitrary radial blob behind a product. Change the actual material or shape for the selected configuration; e.g. do not substitute a dot pattern on a flat drawing for realistic upholstery. Preserve intentional stylized/technical artwork when requested, not as a fallback masquerading as photorealism.

## Working integration

Use actual mesh/material names or verified variant data; update relevant part and real application selection. Test proportions and ground contact, orbit/zoom bounds, touch and keyboard-equivalent views, load/error/poster state, mobile performance and reduced motion. Keep required controls accessible independent of WebGL; lazy load, compress responsibly, dispose resources or pause offscreen. If 3D authoring tools, assets or device support are missing, give an honest faithful pre-rendered fallback and disclose what cannot work.

Primary technical sources for research:
- [Blender glTF export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [Three.js model loading](https://threejs.org/manual/pages/loading-3d-models.html), [PBR material](https://threejs.org/docs/pages/MeshStandardMaterial.html)
- [model-viewer materials and variants](https://modelviewer.dev/examples/scenegraph/index.html), [lighting](https://modelviewer.dev/examples/lighting-and-environment.html)
- [Actual configurable product example](https://www.usm.com/en-uk/how-to-buy/configurator); use as an interaction reference, not as an asset or layout to copy.
- [Multi-view photogrammetry matching](https://www.agisoftmetashape.com/agisoft-metashape-alignment-failed-fix-unaligned-cameras-tie-points/). Check suitability and rights for the actual model.

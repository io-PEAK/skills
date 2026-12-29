# Surface and state review

## Trace the interaction before styling

List each trigger, the states it can enter, what appears next, and how the user returns. Repeat for child surfaces, including portalled content, transient hints, nested choices and overlays. For each, identify the target reference, backdrop, silhouette, feedback owner and input paths. Mark unsupported states as inapplicable. Keep a failed implementation as a comparison only.

## Decide what owns the glass

- An independent floating surface needs its own optical treatment when the reference shows glass. Use the same light direction and environmental colors as its peers. Derive its bevel width, transmission, shadow and diffusion from its curvature, depth and content density. A broad reading surface can have a quieter center than a small control.
- A row, glyph, separator or highlight painted inside a surface usually shares the host material. Adding a fresh lens to each item creates doubled rims and blur.
- An attached tip or neck belongs to the silhouette. Use a continuous contour for clipping, normals, refraction, reflections and shadow. Check the join at magnification and after repositioning. A separately painted triangle can leave a seam.
- Move a contrasting background edge behind the surface. Confirm transmitted color changes, soft detail through the body and bending at the perimeter where expected. Check backdrop alignment after scrolling, resizing and opening nested layers. Inspect stacking contexts, clipping and backdrop sampling if a child turns opaque. Keep labels and symbols outside optical filters.
- Match the target's icon meanings, baselines, row density, corner radii and visual weight. Calibrate tint and lighting independently in each theme. Compare at the same display scale and against similar background content.

## Choose feedback by role

| Role | Check |
| --- | --- |
| Row or tile | Highlight the actionable region. Measure outer inset separately from label padding. Span the available row between equal insets, or the tile bounds in a grid. Keep text and icons stationary and legible. |
| Disclosure | Keep the owner visibly active while the child is open. Treat trigger and child as a connected interaction region across DOM boundaries. Allow diagonal travel toward the child, cancel pending closure on entry, and clear stale highlights on sibling changes. Test flipped placement. |
| Exclusive choice | Preserve the committed choice during preview. Move the shared indicator on commitment. |
| Direct manipulation | Follow the actual value or contact. If elasticity is visible, compare slow and fast pulls over equal distance, a pause, reversal and release. Tune deformation separately from position. Update the whole optical contour. Only carry velocity into recovery when the reference shows inertia. |
| Passive surface | Keep it still unless a change of content or presentation calls for motion. |

For the bundled native menu preset, put the full-width grid directly inside the surface with one inset via --lg-menu-inset. Put content padding on the rows. Synchronize aria-expanded on the disclosure with actual visibility. Use .is-active for a managed active row and clear it on exit. Keep separate child lists outside the parent row. Avoid duplicate browser title hints over custom feedback.

## Verify before delivery

Capture the complete scene and close crops at rest, hover, keyboard focus, activation, open child and dismissal where applicable. Test moving between siblings, leaving and re-entering, disabled items, touch without hover, Escape and focus return. Verify reduced motion and transparency. Compare changing states at onset, peak, release and rest against reference frames. Check for jumps, residual highlights and clipped edges. Recheck unaffected surfaces and previously accepted themes after shared changes. Report which states were inspected and any remaining discrepancies. Static screenshots alone cannot verify timing.

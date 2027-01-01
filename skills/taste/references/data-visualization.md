# Visualization integrity (both paths)

Use for charts, maps, diagrams, measurements and any visualization that claims to represent data or an interactive state.

## Choose the representation

Start from the question: trend, comparison, composition, relationship, distribution, progress or exact lookup. Select scales, units, labels, ranges and granularity honestly. Use research on professional data visualization; preserve meaningful conventions. Avoid ornamental gradients, glow, unnecessary 3D and low-contrast axis text. Color and fills should encode meaning, with labels/patterns as needed. Choose compact, legible legends and tooltips. A simple chart with correct values is better than a novel misleading one.

## One source of truth

- Define canonical records and the current filter, sort, aggregation, time range, selection and unit/format rules. Compute totals, chart series, table rows and tooltip values from the same derived model. Explicitly distinguish missing data from zero. Respect currency, units and locale; do not infer unsupported values.
- Use the same plot rectangle, scales, domains, margins, transforms and animation state for lines, bars, areas, markers, crosshairs, labels and hit testing. Prefer chart-library-provided scale and event APIs or a shared transformation function. Do not approximate tooltip coordinates separately or hard-code marker pixel positions.
- Map input from viewport coordinates into the actual plot coordinate system (account for margins, CSS scaling, SVG viewBox, device pixel ratio, transforms and resize). Pick the actual datum or documented interpolation; anchor the marker and crosshair to its rendered geometry and derive the tooltip label/value from the same datum. Tooltip placement may be adjusted for bounds but never changes the selected datum. Do not show a point on a different series or at a different scale.
- Recompute positions and clear or re-anchor stale selection after filter, resize, zoom, data changes and interruptions. Keep hover and keyboard/touch selection consistent. During animation use the current rendered geometry or temporarily withhold interaction until data and geometry agree.
- Provide accessible labels, keyboard/touch inspection where useful and exact values in a readable alternative. Do not misrepresent simulated data or claim live values without evidence.

## Test before delivery

For each chart, use deterministic sample data with known first, middle and last points, zero/missing values and differing series. Verify expected values, totals, axis domains, rendered positions and tooltip/marker agreement. Exercise hover at first/middle/last points, near plot edges, mouse leave, keyboard/touch, container resize, responsive widths, zoom, filtering, updates and animation interruptions. For a line chart test that marker center lies on the selected line at the chosen x coordinate (within rendering tolerance), not merely that a tooltip appears. For bars check position and height against scale. Cross-check summary numbers and drill-down with source records. Use browser screenshots/interaction or automated geometry assertions where feasible; fix mismatches and rerun affected tests. Report remaining unverified cases. Visual polish does not excuse wrong data or coordinates.

# Navigation, shell and spatial architecture

Choose the hierarchy and persistence of navigation before deciding its surface or decoration. Use the actual content, flow, user role and expected growth. Do not assume a dark full-height sidebar for apps or inline logo/links/CTA for sites. Both can be good when justified.

Before styling, use [navigation workshop](navigation-workshop.md) to research, prototype and compare two actual nav compositions (not two colors) and [component workshop](component-workshop.md) for expanded/collapsed shell anatomy.

## Compare structures
- Inline masthead: few clear public destinations, short labels, visible action. Balance logo/links/utilities; avoid needless active underline on every anchor or duplicate CTA. Align to page grid.
- Editorial index or contextual contents: content-led browsing or long document; local contents can be sticky or collapsible. Preserve anchors, progress and reading space without covering headings.
- Disclosure or grouped/mega menu: many public destinations; meaningful headings and grouping, useful preview only when justified. Ordinary links and disclosure buttons remain accessible; do not apply desktop application menu semantics indiscriminately.
- Top-level horizontal app nav: small, stable destination count; keep frequent views reachable and space open for a full-width canvas. Distinguish routing from local tabs or filters.
- Collapsible sidebar, narrow rail or contextual switcher: for repeated scope switching, larger navigation trees, expandable groups or a constrained workspace. Rail icons must have accessible names and discoverable labels; never hide crucial actions behind ambiguous icons. A short collection may fit a switcher or small list instead of an always-wide sidebar.
- Master-detail/split view: when selection and comparison matter, allocate width by content; allow resizing where useful, and adapt to drill-down/back on narrow screens. Selection stays synchronized with detail, even on deep links, filtering and deletion.
- Action toolbar or contextual command area: separate action from destination; place frequent task actions near the work, reserve global commands for cross-context operations. Secondary actions can move into an accessible overflow menu.
- Mobile navigation: use suitable visible tabs, drawer, disclosure, drill-down or responsive header according to destination count and task. Do not simply hide navigation because it no longer fits.

## Design the actual shell
Specify global vs local context, where the user is now, what persists across views, selection and active indication, search placement, account and scope switching, primary tasks, and what collapses. Compare actual layout at dense and sparse extremes; long names and translations, expanded groups, empty/new collections and actual permissions. Use space consciously: avoid swallowing a quarter of the viewport for a few records without a task reason. Prefer prioritization, wrapping or adjustable columns over gratuitous truncation; provide full names when truncated.

Selection can use typography, a restrained neutral/brand surface, underline, marker, or spatial position when it communicates meaning. For routine SaaS and operational apps, begin with neutral sidebar and navigation surfaces; do not make the entire sidebar or active destination a saturated brand-colored block by default. A subtle text-weight/contrast shift, small marker or understated surface change is usually enough. Reserve larger filled treatments for a genuinely important primary mode or a deliberate product identity. Do not color every selected filter, tab, department, category and nav item independently. Do not stack several color cues or default to single-sided accent borders. Ensure selection is distinguishable from hover/focus and is conveyed programmatically; maintain contrast including dark surfaces. Keep primary and secondary actions hierarchically distinct. Avoid duplicating the same creation control in the same functional context.

Design header, sidebar, footer, toolbars and working canvas as one system; reuse spacing and control anatomy but distinguish their roles. Public footer content should be useful, appropriately sized, and may be expressive when earned. Neither a giant wordmark nor a four-column sitemap is required.

## Behavior and validation
- Working links/routes, active destination and location history; deep linking, back/forward, scroll restoration and keyboard navigation.
- Sticky navigation must not cover anchor targets, focused elements, or content; test scroll at both boundaries, open menus and reduced motion.
- Responsive changes preserve access, selected context and task priority. Menus/sidebars have clear close and open, outside dismissal where appropriate, safe focus and scroll behavior; follow paired transition lifecycle in motion-language.md. Verify sidebar collapse/restore and route/view changes as animated layout changes, including the adjacent workspace reflow, not as isolated icon state changes.
- Verify visible/focus/hover/pressed/active/open/disabled states where applicable, and repeat access through pointer, keyboard and touch. Inspect the interface without the hero to assess the navigation itself.

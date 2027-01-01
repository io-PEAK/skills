# Working software

Design for the hundredth visit as well as the first. Identify role, recurring object, decision, time horizon, constraints, permissions and next step. Decide what to keep in view while acting. Sketch the loaded screen with plausible long names and an exception before styling its shell.

| Repeated job | Candidate structure | Test against |
|---|---|---|
| Process exceptions | Queue with reason, deadline, owner, amount and contextual action | Can the operator resolve two in sequence without losing position? |
| Compare records | Sortable table with scoped filters and aligned units | Can users see which scope affects totals and reset it? |
| Investigate trends | Coordinated summary and drill-down | Can a mark explain its underlying records and period? |
| Create or edit | Canvas with contextual tools or inspector | Can tools yield space and restore selection? |
| Short predictable journey | Focused form or stepper | Can users return without re-entry? |

Combine structures only when the job benefits. A dashboard earns space by improving a decision. Rank exceptions ahead of passive summaries when action is urgent. Show each measure once with units and period. Expose transformations as secondary detail. Derive totals, histories, badges and next actions from one state. Verify what a mutation should and should not change. Preserve filters and selection across detail navigation. Support deep links and Back where appropriate.

For operational work choose related neutral surfaces, strong legibility and a restrained action colour. Keep the sidebar and active navigation quiet by default. Use selection typography, a marker, underline or subtle neutral surface shift before reaching for a full accent fill. Avoid turning every selected filter, department or tab into a colored pill. Test hierarchy in grayscale. Use colour for meaning and identity with labels and sufficient contrast. Reserve categorical palettes for real comparison. Let one distinction stand out. Make a compact interface by removing redundancy before shrinking fonts. Start around 15–16px for working content, 14px for controls and table text. Inspect real glyphs, line heights and contrast at 100% and zoom. Repeated operational values cannot be tiny pale metadata.

Choose navigation by depth. A handful of peers can use a top bar. Deep recurring destinations can use grouped navigation. Avoid a sidebar that only fills space. Keep current location, workspace switch and primary object action unambiguous. For a rail use an accessible toggle outside the region that disappears, aria-expanded and aria-controls. Preserve desktop preference separately from mobile open state. Hide collapsed content from tab order, expose named rail icons with tooltips if retained. Modal mobile navigation closes on selection, Escape, backdrop and close. Contain focus, restore on dismissal, release scroll lock. Test crossing the breakpoint while open.


## Shell motion and view continuity

Treat the shell as a persistent spatial system. When collapsing a sidebar, animate its width and the working canvas reflow as one coordinated change; keep the restore control reachable. On mobile, animate the navigation drawer and backdrop together and provide a complete close lifecycle. For route changes, preserve the shell and transition only the relevant content when possible. Keep selected navigation and visible content synchronized throughout the transition. Avoid full-page flashes, remounting the entire app for a local tab change, and independent stagger animations on every table row. Read [motion-language.md](motion-language.md) and verify opening, closing, rapid reversal, route change, resize and reduced-motion behavior.

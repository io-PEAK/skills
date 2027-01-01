# Component anatomy, surfaces and visual emphasis

A component is a layout and behavior contract, not a rounded rectangle. Build from content, alignment, affordance, interaction and state. Use the shared design system to keep primitives coherent without making all component families identical.

## Structure before styling
- Decide whether the content deserves a separate surface at all. Start with a neutral section, row, table, inline group or shared canvas; add a container when it creates useful grouping, independent interaction, depth, comparison or containment. Nested surfaces need a distinct purpose. Do not box everything individually.
- Establish a surface hierarchy with background, workspace, meaningful raised/contained content and overlays as needed. Prefer spacing, alignment and quiet dividers over stacked heavy outlines, shadows and tinted panels. Align radius with role and parent/child geometry; do not add a new radius at every nesting level.
- Build a row or card from primary label, contextual metadata, optional genuinely informative icon/thumb, status and trailing action or value. Align baselines and icon optically; make the scanning path obvious. Use the actual space: reserve long text before adding badges, decorative padding or duplicate timestamps. Show full content on demand where truncation is necessary.
- Choose compact, comfortable or editorial density by usage frequency and reading task. Use consistent internal spacing and touch targets, not indiscriminate whitespace or min-heights. Compare realistic one-line, long multiline and missing content.
- Distinguish affordance: links navigate, buttons act, toggles switch, radios select, inputs edit. Use appropriate interaction roles, familiar semantics and focus; do not make a whole card clickable if nested controls conflict. Icon-only actions need a name and discoverable meaning. Prefer accurate recognizable icons over decorative colored square chips by default.
- Selection controls should communicate state through their native/custom accessible state, not rely on a tick drawn on the idle action button. Allow a check for an actual selected choice or completed state. Buttons have intentional label/action hierarchy, visible focus, hover/press and honest pending/success/failure behavior.

## Semantic color without tinted-box reflex
Assign color by role, not by component type. Avoid an entire chain of colored background, border, icon background, icon, heading, badge and link for one informational status. Do not replace a banned side stripe with a full colored outline or pastel panel by reflex. Do not use pale colored background as the only signal. Color can legitimately encode a status, grouping, data or a brand action; test contrast and distinguish it with words or other cues.

Compare these treatments based on severity and context:
- Routine status: a neutral row with concise status text, optional unfilled meaningful icon or other clear cue. Avoid nested chips for redundant metadata.
- Action required on one object: put the state, specific consequence or deadline and one appropriate recovery action next to that object; it can be an inline message or prioritized row integrated into a neutral surface. E.g. a booking requiring reconfirmation may show a clear warning label, deadline, and open-booking action without a peach sub-card with orange everything.
- Persistent broader warning: consider a dedicated message or banner when scope or severity warrants it. A contrasting surface, prominent icon, or border can be valid where proportionate; preserve legibility, not decorative uniformity.
- Transient confirmation: direct visible state changes need no toast by default; use a toast for a discrete outcome that would otherwise be missed. Long-lived actions, critical failures and unsaved changes require persistent recovery. Inline errors are unboxed semantic red text below or beside the affected element; never add a tinted error box. See production-feedback.md for channel and lifetime decisions.
- Destructive or irreversible: distinguish the actual action and outcome clearly; confirm when appropriate, offer undo when feasible. Do not treat brand accent, warning and destructive action as interchangeable.

Use the smallest combination that still makes status unmistakable, discoverable and accessible. Check normal and high-severity states side by side in the actual surrounding UI, not on an isolated component board.

## Compare families in context
- Lists and tables: distinguish row selection, hover and focus; show aligned values, meaningful columns and grouping; avoid each row being a separate card when comparison is the task.
- Detail/inspector: meaningful hierarchy, contextual actions, readable identifiers and notes; a domain-specific physical form can inspire information order but not fake material or gratuitous ornament.
- Filters and selectors: use segments for a few mutually exclusive views, tabs for distinct panels, menu/listbox/combobox or custom accessible controls as appropriate. Avoid pill overload, distinguish selected value and disabled choices, ensure long options fit.
- Menus/popovers: show meaningful anchor, grouping, shortcuts and selected values; choose placement and collision handling. For editing, decide immediate commit versus explicit save and validate without losing input.
- Forms: persistent labels, field grouping, realistic inputs, plain red unboxed error text immediately below the affected field, appropriate autocomplete and keyboard, clear action order and pending state. Do not place essential instructions in placeholders alone.
- Dialogs/drawers/accordions/toasts: choose by interruption and amount of content. Use paired entrance and exit when animated, logical state and focus management; verify dismissal, reopening, resizing, long content and reduced motion.

Before shipping, audit the repeated visual cues across every route. Remove needless layers and decorative color first, while preserving semantics, contrast and usability. Component quality includes production states and responsive behavior, not just a screenshot.

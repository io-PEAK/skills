# Motion language (both paths)

Animation is part of design direction. Develop a grammar that fits the subject, medium, pace and user task, rather than selecting a generic animation preset. Motion may be highly expressive, precise and restrained, or absent when stillness carries the idea. Apply reduced-motion and layout safety requirements throughout.

For expressive visual scenes see [spatial composition](spatial-composition.md). Distinguish motion in artwork from that of working UI; research real behavior before committing to a mechanism.

For segmented/routing states and theme switches use [color continuity](color-continuity.md). For a meaningful non-blocking expressive payoff use [delight](delight.md).

## Explore, prototype and choose

At substantial design scale, examine relevant real motion references or domain behavior (live websites, product demos, film, physical processes, typography, editorial sequences, tool interactions). Identify the relationship between timing, direction, material, hierarchy and action. Do not infer motion from stills or copy a reference's choreography. Compare candidate treatments for the defining moment in the chosen direction (at least two meaningfully different approaches where useful), including a direct or restrained alternative. Test at real sizes with actual content. Select for character, communication, responsiveness and feasibility; don't add a prescribed number of effects.

Plan the system at three scales: environment/scene, content/section or workspace transition, controls/state updates. Define trigger, target, stable anchor, direction, duration/easing relationship, intermediate frame, exit, interruption and reduced-motion result. Shared motion vocabulary need not mean identical animations. Use relative emphasis: a hero or consequential transition may take more time than a hover or frequent action. Keep actionable controls immediately responsive.

## Text and content reveals

When motion earns its place, research actual reveal behavior and compare two working trials with the same real text, including a restrained option. Choose from what the content expresses and its relationship to the composition, not a global fade-up preset. Consider entry, settle, reversal and neighboring section joins; use a coherent motion vocabulary with varied timing and mechanism when justified, not random effects on each heading. Examples of mechanisms (not defaults): line or word masks with deliberate stagger; clipping or spatial uncovering tied to the composition; continuous typographic shifts in weight, width or tracking within readable limits; local contrast or focus transitions; a meaningful sequence of words or captions; material-inspired exposure or reveal of the underlying subject. Character-level effects only if legibility, performance and language shaping permit. Simple direct appearance may win. Avoid applying one fade-up or one split-text preset to every heading, uniformly staggered components, random scrambling, unnecessary typewriter delays or repeating a reveal on every scroll.

For text, preserve a single meaningful accessible phrase, paragraph semantics, selectable text and language-specific grapheme/shaping. Use animation wrappers only where needed; derive line breaks at the current width and font, never assume desktop segmentation on mobile. Allow for complete glyph bounds including descenders/overhangs. Keep final content visible by default without JS, when users jump to anchors or scroll early, when loading fails and under reduced motion. Important copy must be readable as soon as it is needed. Don't obscure words over imagery or animate reading paragraphs continuously.

## Interface-wide transition map (Art, Web and Product paths)

For any substantial interactive interface, make a short transition inventory before implementing the shell and shared controls, including the functional subflows of Art/Web sites. It is a map of meaningful state changes, not a quota. Include the relevant items below and explicitly mark others as intentionally immediate or not applicable.

| Surface or action | Motion decision | Continuity requirement |
|---|---|---|
| Route or primary-view change | Brief content transition or preserved shared layout; sometimes no transition | No blank flash, scroll/focus confusion or stale view content |
| Sidebar collapse/restore | Animate width and content reflow together; rail labels/tooltips resolve cleanly | Toggle remains reachable; main canvas expands without a jump; preference persists where appropriate |
| Mobile navigation | Drawer/sheet or drill-down enters and exits | Backdrop, scroll lock, focus trap and focus restoration agree |
| Tabs and filters | Transition only the changed region or selection marker | Keep unchanged content stable; no full-screen flicker or color flash |
| Dropdown/menu/popover | Short anchored open and close | Popup tracks trigger, fits viewport, closes on Escape/outside action as appropriate, restores focus |
| Drawer/dialog | Coordinated panel and backdrop presence | Correct z-order, scroll lock, close routes, nested focus and exit cleanup |
| Accordion/inspector | Height or layout transition where content change benefits from it | No content clipping; preserve scroll and selected object |
| Row add/remove/reorder | Animate the actual row's position or removal when helpful | Identity stays stable; other rows reflow naturally; no decorative stagger |
| Toast/status | Enter, stack/reflow and dismiss with consistent timing | Never obscure the action; urgent or unresolved information persists |
| Async action | Local spinner/progress or pending label, then verified result transition | Pending state is visible and cancellable where possible; success/error follows actual result |
| Loading to content | Skeleton or progressive content transition | Stable geometry; avoid skeleton flash for near-instant results |

Choose timing relative to frequency and consequence. Frequent selection should feel immediate; navigation can take slightly longer; a consequential dialog can use coordinated movement; a toast should not demand attention. Use the same easing family without making all motion identical. Prefer transform/opacity and measured layout animation over expensive per-frame layout. Do not use `transition: all`.

### Local card response

First identify whether the moving object is an entire shared plane, a single card, or an internal layer. Use measured landmark displacement and scale from the reference when available; an entire tilt should share one perspective origin and stable hit wrapper, while stationary controls are siblings. Do not add per-card movement on top of a group tilt. For reactive illustrated cards or compact components, decide what moves (inner artwork, a small optical lift, or coherent shared field) and what stays stable (hit wrapper, neighbor bounds, number and plot coordinates). Pointer hover inward/outward should follow an eased, bounded transform or locally controlled animation. Pointer position is measured in a stable wrapper; transform the child to prevent enter/leave oscillation. Supply sufficient overscan for art, keep content readable at all frames, and use no hover transform under reduced motion. Test near edges, rapid direction reversal and adjacent-card handoff with actual pointer events. A purely informational card is not a button unless it performs an actual action. See [composed components](composed-components.md).

### Navigation and shell continuity

- Sidebar collapse must animate both the sidebar and adjacent workspace geometry. Do not simply hide labels while leaving a wide blank column, or snap the content to a new width. The collapse/restore control must remain available outside the disappearing region or in a persistent rail.
- Mobile navigation needs a complete open/close lifecycle: trigger, backdrop, panel, Escape, outside click where appropriate, route selection, focus return and scroll-lock cleanup. Do not leave the drawer mounted as an invisible click shield.
- On route changes, decide whether to preserve the shell, transition only the view body, or use a shared element. Avoid animating every component independently. Preserve active selection, deep links, back/forward behavior and meaningful scroll restoration.
- Tab changes should not briefly show old labels with new content, or new labels with stale content. Keep the selected indicator and content state derived from the same source.

## Context-specific transitions

- Web: think of arrival, resting composition, scrolling, section joins, artwork exploration, navigation and ending as one experience. Let material/content explain a motion decision. Vary complementary techniques where warranted: image cropping or layered reveal, scene continuity, text reveal, changing detail, small interactive response. Avoid decorative movement disconnected from the subject and arbitrary loaders. Preserve direct navigation, native scroll and unobstructed reading. Ensure section headings clear sticky navigation after anchor and focus navigation.
- Product: prioritize immediate feedback and spatial continuity for repeated actions. Selection, insertion, removal, changes of view, menus, drawers, reordering, feedback and state transitions can communicate without a spectacle. For example, keep the selected item anchored while details open, animate an actual saved item into its new position, or transition an action label and icon according to its verified state. Do not animate every table row on arrival, hide data while changing tabs, or force viewers to wait for a scene transition. See production-feedback.md.
- Use motion on the actual meaningful change, not on unrelated background details. If a user can manipulate a subject, follow its state locally with accurate hit testing, an accessible alternative and a stable layout. Preserve selection separate from preview. Keep physical or simulated responses honest.

## Engineering and review

Prefer stable layout, compositor-friendly transforms/opacity or appropriate media rendering; use a dependency only when it earns complexity. Avoid costly per-frame layout work, image thrash, giant continuous loops. Cancel stale timers/animations, start from the current state on reversal, coalesce rapid input, stop offscreen/idle work. Do not use decorative blur/glow as a shortcut; deliberate optical depth or a subject-specific visual effect can be appropriate when it communicates or supports composition. A functional spinner may rotate while pending; reduced motion may use a still indicator with explicit status. Motion never indicates successful work before the underlying operation confirms it.

Observe first paint, intermediate and settled frames, a rapid reversal, different scroll entry points, mobile, reduced motion and the effect during real interaction. Confirm text remains legible and focus/hit targets remain correct. Compare alternatives and remove redundant motion. Fix and replay the weakest passage. Report unobserved behavior honestly; still screenshots are not motion tests.

## Required transition lifecycle: exit is part of entrance
If an interactive component visibly animates in, give it an authored exit unless a real platform constraint prevents it (disclose the limitation). Design reversible movement around the appropriate anchor; exit can be shorter or differently eased but should preserve continuity. A tooltip's fade, a menu's scale, a drawer's slide, an accordion's expansion, a modal's backdrop, a mobile navigation transition and a toast dismissal each need coherent removal. Do not add theatrical motion to controls that should respond instantly.

- Model closed → opening → open → closing → closed. Logical selection/action updates immediately; when closing, retain visual presence until exit finishes (or an accessible immediate alternative), then unmount. Prefer framework presence or state-aware CSS; ensure completion on reduced motion, cancellation, missing transition events and route cleanup. Do not use unconditional timeout-only unmounting.
- If reopened mid-exit, cancel stale completion/cleanup and continue from the current visual state. Preserve layout continuity and measured content height for expanding/collapsing content; animate surrounding reflow if needed without jump or clipping. Handle changing content and resize. Coordinate panel and backdrop timing.
- Closing visuals must not trap input or obscure the next interaction. Stop interaction with closing content, restore focus to a valid trigger or destination, update expanded/dialog semantics at the appropriate logical boundary, and coordinate inert state and scroll lock with modal lifecycle. Do not leave invisible interceptors, stale focus traps, or inaccessible background. For nested overlays restore focus to the correct layer. Respect native and accessible dismissal behaviors.
- Test toggle, explicit close, Escape, outside click where appropriate, selection, submission/navigation, timeout (for transient notices), rapid repeated open/close, resize, keyboard and reduced motion. Inspect both directions during playback. Do not gate recovery or navigation on finishing a decorative animation.

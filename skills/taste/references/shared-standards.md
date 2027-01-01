# Shared detail and safeguards

The current SKILL.md execution contract governs this detailed reference. Read the relevant sections rather than loading every reference.

Taste is judgment, not a style or a list of effects. Make the requested experience useful, recognizable, considered and exceptionally crafted for its purpose. Favor a strong positive design decision over avoidance of bad patterns. Do not equate taste with minimalism, maximalism, flatness, novelty or a specific palette. Deliver the artifact; keep planning concise and make research verifiable.

## 1. Route by the actual task

- **Art first:** Default to [art direction](art-first.md) for personal portfolios, design studios, visual experiments, artistic showcases and explicitly unconventional sites. Start from a visual idea and an authored interaction. Minimize prose. Favor surprise, atmosphere and the work over conversion, explanation or dashboard conventions. The Art path governs aesthetic decisions throughout the references. Preserve intentional constraints and access to the work.
- **Web:** Public discovery, storytelling, marketing, editorial, commerce browsing. Read [Web](web.md). Design the visitor journey, art direction, imagery, typography, composition and communication.
- **Product:** A tool used to accomplish tasks, including consumer apps, creative tools, dashboards, administration and transaction flows. Read [Product](product.md). Establish jobs, interaction model, information hierarchy, domain objects and production behavior before styling. A product is not a landing page with controls; neither is every product a dashboard. Choose an appropriate workspace model.
- **Mixed:** Route each surface independently. A software marketing page may use expressive UI illustrations; its actual working app needs task-first controls. A storefront can have Web browsing and Product checkout. Maintain shared identity without forcing identical presentation.
- **Small revision:** Preserve the current system and load only affected guidance. Don't restart discovery or rebrand the project.

## Run one design loop

For Art, use the comparison criteria in the Art path. For other original work follow [workflow](workflow.md) and [decision examples](studio.md). For a small fix apply the affected steps locally. Respect supplied art direction, scope, stack and access limits. Keep internal work concise.

1. Research. Inspect real rendered examples at reading size. For the hardest component, seek its open or changed state. Identify one choice the evidence changed. Separate observation from inference. If blocked use supplied material and local trials, disclose gaps.
2. Explore. For a substantial design compare two arrangements of the same difficult content, including a narrow screen. Change what the user can see or do first. Pick by comprehension, effort and visual identity. No random selection, fake execution, compulsory hero or metrics strip.
3. Design. Give the central interaction a recognizable quality particular to its subject. Use [techniques](techniques.md) to develop an original approach. Before repeating a layout, ask whether the decision and data are actually the same.
4. Implement the riskiest vertical slice first. Open controls, perform an action, interrupt it and recover. Use [motion recipes](motion-recipes.md) to choose CSS, an existing library or GSAP. Keep the first meaningful frame usable.
5. Render, critique and revise with [render tests](render-tests.md). Compare the weakest crop at matched scale, fix it and recapture before expanding the pattern. Distinguish tests run from unverified behavior.

## Component construction

Before multiplying a component, follow [component design](anatomy.md) on the most visible action and most repeated family. Compare alternatives in context, derive silhouette and spacing from the surrounding design, then render the changed states. For a primary asynchronous command verify the pending frame at the actual font size. A settled screenshot cannot pass that check. Use [measurement](../scripts/measure-control.js) where applicable. Review text for habitual middle dots, pipes, slashes and filler. Convey relationships with placement or natural wording.

## Product defaults that govern all examples

- Sentence case for navigation, tabs, filters, tables, metrics, tour steps, panel headings and labels. Keep real acronyms, codes, proper names and case-sensitive data intact. Remove groups that label one obvious item. No uppercase treatment, tiny tracked labels or decorative monospace. Let values stay readable at normal zoom.
- Clear commands such as Acknowledge, Approve, Decline, Save and Delete use text alone at rest. Never premark success. Reserve space for real pending feedback. Show the committed change once. Use icons for spatial controls, ambiguity or compact tools with accessible names and custom tooltips.
- Keep routine chrome neutral. Invest visual character in the content, evidence and interaction. Remove repeated counts, filler explanations, double states and copied page furniture. No inner button glow.
- Preserve accessible custom controls including opened menus, centered actionable empty states, plain unboxed red inline errors, deliberate toast lifetimes, anchored onboarding, recoverable sidebar and smooth reversible transitions throughout. Follow the detailed rules below.

## 2. Shared hard requirements

These apply where relevant regardless of style or path; user requirements take precedence over stylistic defaults.

- Implement the real requested behavior; no fake controls, claims, endorsements, metrics or remote success. Keep state, labels, totals, filters, data relationships and summaries consistent. Label sample data and simulated integrations accurately. Do not solicit real payment credentials for a demo.
- Ensure keyboard, touch and assistive access, visible focus, appropriate semantics, readable contrast (WCAG AA), responsive layout, no accidental clipping, obscured headings or unintended glyph collisions. Respect reduced motion. Use authentic supplied/licensed assets or original work, not copied distinctive interfaces.
- Design applicable empty, loading, pending, error, disabled, success and recovery states. Read [production feedback](production-feedback.md) for interactive flows. Inline errors must be plain semantic red text below the field or beside the affected element, never a separate colored box. Do not auto-dismiss unresolved errors. Use toasts for useful discrete event feedback, not every action. Never add fake delay for a loader.
- Meaningfully empty pages, carts, major panels and drawers need a designed centered empty state: relevant icon/illustration, clear heading, concise centered explanation and a meaningful action button where a next action exists. Do not invent a CTA for a completed queue. Small subordinate empty regions can use a short inline state. Distinguish emptiness from loading, filtered results, access denial and failure. See [empty states](production-feedback.md).
- Motion is a designed part of the whole experience, not a hero-only flourish. For every meaningful state or spatial change, decide whether motion improves orientation, feedback, continuity or comprehension. Cover navigation, page/view changes, sidebars, menus, drawers, dialogs, popovers, tabs, accordions, toasts, loading, selection, reorder and mutation feedback where relevant. Components animated open must also animate closed with coherent presence, interruption, focus restoration, backdrop and cleanup; no invisible interceptors. Do not animate instant controls merely to satisfy this. Use [motion](motion-language.md) when designing transitions and test the actual movement, not just its CSS declaration.
- Charts and interactive visuals use consistent real data, shared scales and coordinate transforms for marks, hit tests, tooltips and resizing. Read [visualization integrity](data-visualization.md) when relevant.

- For any designed interactive surface, read [component craftsmanship](component-craft.md) before establishing shared controls. Default to text for self-explanatory commands. Keep ordinary buttons free of decorative inner glow. Design the opened options as carefully as the trigger. Make working text readable at actual size. Give visible state changes smooth, interruptible continuity where useful.
- For each consequential, async or multi-item operation read [action lifecycles](action-lifecycle.md). Implement the journey through confirmation or recovery, including when the user leaves the initiating surface. A picker or settings dialog alone is incomplete.

## Interface-wide motion and surface discipline

Treat the application as one continuous system. A good static screen is not enough if navigation, panels and feedback snap, flicker, remount or abruptly change color. Before implementation, map the major state transitions and define a coherent motion vocabulary for them. The Product path must do this for the shell and primary workflow, not only for onboarding or hero-like moments.

- **No automatic colored shell:** do not make the whole sidebar, navigation rail, active row, filter group and selected controls brand-colored by default. Keep structural chrome neutral or materially quiet. Active navigation must be unmistakable but can use typography, a subtle surface shift, a small marker, an underline or spatial emphasis. Use filled accent surfaces selectively, not as the universal selected state. Never stack colored fill + colored border + stripe + icon + glow for one selection.
- **No one-color-per-component system:** use semantic colors for actual meaning (danger, warning, success, information) and a restrained brand accent for primary actions or key focus. Category colors are justified only when categories need persistent comparison. Do not color every department, tab, chip, row or panel merely to make the UI feel designed.
- **Motion coverage:** define transitions for view/navigation changes, sidebar collapse and restore, mobile navigation open and close, menus, dropdowns, drawers, dialogs, popovers, tabs, accordions, expanding details, toast arrival and dismissal, row insertion/removal/reordering, selected state, async pending/success/error and loading-to-content. Select only the transitions that add value; do not animate every click or every row.
- **Spatial continuity:** keep the user's point of attention anchored when content moves. Prefer reflow, shared-element or layout continuity when an object changes position or context. Do not make a selected item disappear and reappear elsewhere, flash an entire page, or replace a view with a blank frame during navigation.
- **Paired lifecycle:** every animated entrance has a designed exit. Both directions must be smooth, interruptible and accessible. Reversals continue from the current position, not restart from an arbitrary initial frame. Coordinate backdrop, panel, focus, scroll lock and DOM presence.
- **State truth:** motion and visual feedback follow real state. Show pending only while work is pending, success only after confirmation, and errors until resolved or safely dismissed. A transition must never imply completion before the operation has completed.
- **Verify:** inspect first paint, intermediate frames, settled state, close/exit, rapid reversal, route change, resize and reduced motion. Look for color popping, flicker, stale overlays, layout jumps, clipped text, detached tooltips and focus loss. A static screenshot cannot pass a motion check.

Read [motion language](motion-language.md), [navigation](navigation.md), [workspace](workspace.md) and [component craftsmanship](component-craft.md) for implementation detail.

## 4. Design judgment

Prior lessons are **diagnostic safeguards** rather than a required visual inventory. See [craft safeguards](craft-guardrails.md) for detailed retained rules and [preferences](preferences.md) for historical feedback.

- Never put a small caption, kicker, decorative number, or metadata above a primary or section heading unless explicitly requested. The fact that metadata is genuine is not an exception. Relocate it below the heading, beside its subject, or into a functional data region. Remove filler labels, slogans, gratuitous icons and arbitrary colored headline fragments.
- Cards, panels, sidebars, dense tables, icon chips, gradients, glow, texture, rounded corners, asymmetric layouts and motion are tools. Reject them when they are generic, redundant, misleading, inaccessible or unrelated to the subject. A deliberate treatment can earn its place. Do not replace all cards with rows, all colors with beige, all sidebars with topbars, or all typography with a single tone. Avoid colored accent stripes and nested tinted alert cards as default decoration; proportionate semantic signals may be earned.
- Choose type, palette, surface roles, spacing, icon and motion language as one coherent system based on actual use. Respect an existing design system. Don't invent controls or obscure standard functionality merely to show originality. Conventional solutions can be refined and well-crafted.
- Make visuals communicate something specific. A real product's interface, data, artifacts and actions can themselves become artwork; compare documentary imagery, simplified product UI, diagrams, interactive examples, editorial illustration and purposeful 3D. See [visual storytelling](visual-storytelling.md). Do not impose a floating-card, dither or 3D signature.
- Reinvent component anatomy when it improves the task or the message. Start from content, affordance, relationships and state, then choose the medium, composition and interaction. Use [components](components.md), [composition](component-composition.md), [navigation](navigation.md) or [component research](component-research.md) when those decisions matter. Refine real controls including opened states; prefer accessible primitives over fragile custom widgets. Honor the web control requirements above.

## 5. Build, observe, refine

Use the [anchoring helper](../assets/anchor.js) for plain web tours or the project’s positioning library. An optional [React select](../assets/Choice.jsx) and [styles](../assets/choice.css) demonstrate custom option surfaces. Adapt them to the project. Use [the browser runner](../scripts/check-ui.py) with [the DOM inspection](../scripts/inspect-ui.js) or equivalent browser actions. A tour fails if detached from the target or hidden on mobile. A hover-only tooltip fails. Verify focus and the committed value on open pickers. Check the same record after editing a sorted list.

Build the highest-value interaction or visual first at representative sizes; for Product, work through a real recurring task with realistic density and edge cases. For Web, establish the reading journey and an appropriate focal point; spend craft on the secondary surfaces too. Test the actual implementation, revise the weakest element, then propagate the system. Preserve state and workflow on revision.

Before delivery, exercise the highest-risk flow and inspect its weakest intermediate state. Follow [component verification](component-craft.md#verification) and run the rendered checks below when browser tools exist. For substantial builds include one short research finding with source and design consequence plus actual interaction checks and gaps, unless the requested format excludes commentary. Keep this out of the interface.

Use [review](review.md) for task-relevant acceptance checks. Select specialist references as needed: [craft](craft.md), [exploration](exploration.md), [contexts](contexts.md), [expressive](expressive.md), [interaction](interaction.md), [staging](staging.md), [materials](materials.md), [direction](direction.md), [contrasts](contrasts.md), [critique](critique.md), [field notes](field-notes.md). These are a library, not an instruction to read every file. Scope visual research and motion to the task. Check actual renders and interactions, not just source code or screenshots; report what was verified and what was not.

The goal is an authored, useful design that looks and behaves like someone cared about this particular product, not a recognizable Taste template.

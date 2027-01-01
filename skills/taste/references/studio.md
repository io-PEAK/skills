# From observation to a design choice

Use this with the visual research workflow. These are examples of reasoning from inspected sources. Research the current brief afresh. No product below supplies a universal template.

## Evidence that can change a build

- [Elastic Timeline screenshot](https://www.elastic.co/docs/solutions/images/security-timeline-ui-updated.png) shows source and destination inside event rows. When a relationship explains a decision, show the two endpoints and the event that links them in context. Collapse technical fields until requested. Test with long identifiers. A graph needs evidence for every edge.
- [Microsoft Defender incident guide](https://learn.microsoft.com/en-us/defender-xdr/investigate-incidents) documents selecting an entity during investigation. Preserve the surrounding evidence while inspecting a detail. Compare returning to a filtered list against keeping selection in a split view. This is documented behavior, not a claim of live testing.
- [Carbon table anatomy](https://carbondesignsystem.com/components/data-table/usage/) shows readable sentence-case headers and a distinct toolbar. Keep comparison columns aligned, bring bulk commands into the toolbar on selection, and restore ordinary controls on deselection. Avoid copying its whole toolbar when there is one action.
- [WAI combobox behavior](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) supplies interaction criteria. Open the actual popup, move active focus, escape without committing, reopen and commit by keyboard. Distinguish navigating from selecting. Check names, touch dismissal and focus recovery.
- [MDN grid placement](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-auto-flow) describes backfilling. Dense placement can separate reading and visual order. Prefer explicit responsive spans for ordered content. Compare tab order to the rendered result.
- [GSAP media conditions](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/) and [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) inform the motion recipes. Verify the installed version before implementation.

## Comparisons worth making

For a queue, compare an exception-first list with an inline evidence expansion against a stable queue beside an inspector. Keep the same rows, labels, long identifiers and error. Time the path to the second decision including recovery. Favor continuity when triaging many items and the expanded row when context is short. On a phone, try an in-flow disclosure or a dedicated detail view with retained scroll and selection.

For a product website, compare a live transformation with a composed set of product artifacts. Keep the same claim. Hide the headline. Can a new viewer identify input, operation and outcome? Choose the most legible proof. Reserve motion for the relationship the still cannot fully convey.

For both, compare the same crop to a source at similar scale. Identify the first confusing element, the expendable element and the strongest original choice. Revise the weak part without flattening the original choice. Keep source, observed detail, adaptation and test in short working notes. Share only useful evidence.

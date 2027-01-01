# Design the whole operation

For each meaningful action identify the object, preconditions, immediate response, owner while pending, reliable completion signal, recovery and destination. Implement applicable states in the feature itself. Keep simple work simple. Choose the smallest surface that preserves awareness and control.

| Situation | Response |
|---|---|
| Instant local choice | Update the selection and dependent output immediately. Use smooth visual continuity. |
| Brief unmeasured wait | Give immediate press feedback and a stable pending label. Add an inline spinner if the wait persists. Suppress flashes on fast completion. |
| Measurable work | Report real bytes, completed items or steps. If the total is unknown, show the current phase. Never invent percentage, bytes or time remaining. |
| Concurrent or long jobs | Provide a queue or activity surface with per-item outcomes, a summary and relevant actions. Let users return to it if work can continue. |
| Destructive or external change | Identify the target and consequences. Choose confirmation or genuine undo when warranted. Prevent conflicting actions and duplicate submission. |
| Partial success | Keep successful results available. Identify failures by item, explain them and allow retry of eligible failures only. |

## Before, during and after

- Validate scope, permissions, data, supported inputs and destination. Show useful defaults, the selected count, output consequences and any conflicts before commitment. Preserve valid choices through errors.
- Drive controls, progress, records, summaries and navigation from a shared operation state. Distinguish queued, running, waiting for a human, canceled, failed, partially complete and complete as applicable. A human approval needs a decision, never a perpetual spinner. Announce meaningful changes accessibly without moving focus or reading each percentage.
- Define close, cancel and remove separately. A close may hide ongoing work only if the user can recover it. Warn before losing work. Offer cancellation only if supported. Stop pending work where possible, guard against late callbacks and explain any committed results. Prevent stale responses after rapid switches or retries. If a remote outcome is unknown, reconcile before replaying irreversible actions.
- Show success only for the verified stage. Keep critical recovery on the owning surface. Use plain red inline errors adjacent to the item or field until resolved. Apply [feedback routing](production-feedback.md) to transient messages. Avoid a simultaneous toast, badge and dialog restating the same event.

## Work through the actual task

- Upload or import. Offer keyboard browsing and optional drop, validate real limits and duplicates, show meaningful previews or names. For batches show queue, individual progress or current phase, cancel and retry where possible. Separate transfer, processing and availability. Display accepted items even if others fail. Call a local import an import. For a single instant choice, an updated preview may suffice.
- Export or download. Show selection, format, relevant sizing or quality, naming collisions and supported destination. Snapshot choices when work begins. Keep the UI responsive while rendering, compressing and preparing delivery. Show measured item counts or phase. Let users recover a prepared artifact and retry failures without redoing successes when feasible. Distinguish archive ready, download requested and file saved. Verify the actual downloaded contents in a test environment.
- Approve or decline. Keep context visible. While a real request is pending, show Approving… or Declining…, suppress competing decisions and keep the control stable. On success replace the pending decision with its outcome and update history and next step. On failure retain the note and enable safe recovery. For a local simulation, update visibly and immediately, identify the simulation once and avoid a fake wait.
- Save, delete, publish, generate or sync. Use the same reasoning. Preserve drafts on failure, handle conflicts, prevent duplicate effects, distinguish partial output from completion and make the final state discoverable after leaving. For search, retain the query and discard superseded responses.

## Exercise failure paths

Use safe local fixtures or mocks, never real consequential transactions solely for QA. Try fast success, a slow response, double activation, rejection then retry, cancel during processing, navigation away and back, and one bad item in a batch. Check that stale completion cannot undo a newer choice. Verify actual counts and outcomes. If only screenshots or source are available, mark interaction checks unverified.

Further reading includes [Carbon file uploader](https://carbondesignsystem.com/components/file-uploader/usage/), [Carbon progress accessibility](https://www.carbondesignsystem.com/building-blocks/core/components/progress-bar/accessibility) and [n8n execution recovery](https://docs.n8n.io/workflows/executions/single-workflow-executions/).

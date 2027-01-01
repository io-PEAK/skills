# Render and exercise

Use a disposable local fixture with safe data. Never submit real payments, invites or destructive actions to test. Cover the applicable rows below. Inspect the rendered result on desktop and phone, including the states between click and completion. Include one long label, rapid reversals, reduced motion and keyboard-only use. On a small patch focus on changed controls and adjacent regressions.

Apply the [rendered release gate](release-gate.md) to the involved surfaces. Run scripts/inspect-ui.js on the current and opened states. With Python Playwright run scripts/check-ui.py against the local app using a task-specific JSON plan (see script docstring). In other runtimes use equivalent browser actions. A missing tool calls for an alternative check and an accurate limitation. Each required result must be observed, repaired and retested or reported as unresolved. A static scan cannot certify interaction, visual quality or accessibility.

- Fresh visit → verify coach mark points to a real visible target → Next/Back → Skip → reload → replay → complete → reload. Inspect pointer alignment near edges and at phone width.
- Collapse → restore → reload saved preference. Check mobile open, close, focus return and route change. Hover and keyboard-focus icon controls, verify tooltip content, Escape, touch alternatives.
- Open every distinct picker including those in dialogs. Inspect the actual options, selection, typeahead where applicable, arrows, commit, Escape, focus, outside click, scroll, edge placement and saved form value. Look for native browser UI even if the trigger is styled.
- Exercise expected default and alternate behavior using real inputs. Derive the contract for each task (e.g. chat send/newline, form submission, search result selection, native editing, focus, cancel and retry) from [input and action proof](input-action-proof.md). Assert actual visible/data outcomes and commit count for each applicable route, including rapid and invalid actions; avoid global keyboard shortcuts that steal editing.
- Exercise the main mutation. Observe pending state under controlled latency, duplicate clicks, validation, failure, retry, success and dependent summaries. For uploads and exports test progress, cancellation when supported, partial failure and actual output. Check toast timing and unresolved red inline errors.
- Inspect empty/filter reset, full tables, truncation, overlay stacking, scroll containment, chart hit targets and rapid state transitions. Compare to reference crops. Check first paint and exit for flashes, especially moving toggles and dialogs.
- Record checks actually run, failures and gaps. No universal success claims from one tested state.

## Make repeat failures executable

Translate the applicable rows into a plan before finishing the first repeated component. Test a representative instance of each shared implementation and each distinct environment (e.g. main form versus modal portal). The runner exits nonzero for a failed assertion, page exception, native dialog, detected default validation, visible unstyled picker, title tooltip, missing icon name or horizontal page overflow. Review flags and screenshots separately. Check visually hidden form bridges before changing them. Use real roles and labels or stable test hooks. Never hide a failing control solely to clear the report.

Example steps to adapt to actual locators in a case
~~~json
[
  ["near", ".guide", "#create"],
  ["click", ".guide [data-skip]"],
  ["reload"],
  ["hidden", ".guide"],
  ["tip", "#sidebar-toggle", "Collapse"],
  ["click", "#department"],
  ["visible", "[role=listbox]"],
  ["snapshot"],
  ["key", "ArrowDown"],
  ["key", "Enter"],
  ["hidden", "[role=listbox]"],
  ["focused", "#department"],
  ["text", "#department", "Design"]
]
~~~

The near check uses a 48px proximity heuristic. Inspect target identity, occlusion and alignment visually. The tip check exercises hover and focus separately. Bind focusin and focusout through addEventListener or a tested framework primitive. Also reach controls by Tab. Check edited records by stable identity after reordering. Inspect the downloaded file rather than just a completion notice. Keep captures local and sanitize reports before sharing.

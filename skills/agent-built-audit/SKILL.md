---
name: agent-built-audit
description: >-
  Audits apps built by coding agents before launch. Checks leaked keys, auth
  gaps, database rules, runaway spend, bandwidth and SMS billing, accessibility,
  the 20-point launch list, implicit state machines, and hand-rolled code that
  should be deleted or replaced by CSS, the platform, or dependencies already
  in the repo. Use when the user asks for a pre-launch check, vibe-code audit,
  agent-built review, launch checklist, or to find simplification and security
  mistakes in a project built with Cursor, Claude, or another coding agent.
---

# Agent-built audit

Always run the full audit. Do not ask which part to run, and do not offer a smaller pass. Read [checklists.md](checklists.md) and apply every section this repo actually has. Skip a section only when that surface does not exist (no UI, no database, no email, no AI calls).

Do not edit during the audit. After the report, if there is something to fix, ask "Do you want me to fix it?" with two choices, Yes and No. Wait. On Yes, edit only the list under "What I can fix".

## Order

1. Map the app in a few lines: stack, where secrets live, what is client vs server, whether there is a database, payments, email, SMS, or an AI provider.
2. Necessity. For each suspicious feature, ask whether it should be deleted before it is improved.
3. Money and data. Keys, auth, database rules, validation, spend caps, bandwidth, SMS consent, recursive calls.
4. Launch list. Every item gets pass, fail, untested, or n/a.
5. Implicit state machines.
6. Simplification. Trace concrete dependencies, single-purpose layers and dead paths with the checklist; estimate safe net reductions where evidence permits.
7. Browser, only if there is a UI and the app can be run.

Dedupe. One finding, filed under the worst effect. A public Supabase table is a data leak, not also a separate "database rules" nit and a "simplify" nit. Repeat it in Blockers and in What I can fix when you would actually change it.

## Evidence

Every fail cites a file and line, a config key, or a command you ran. "Looks fine" is not a pass. For keys, auth, row access, and spend caps, no evidence means **untested**, never pass.

Each finding says what it means for this app: what a user, a stranger, or a bill can do because of it. Do not stop at the file name.

Do not treat example dollar amounts in the checklist as facts about this repo. Verify the mechanism here. Do not give legal advice; say what the code does and what is missing.

## Necessity test

Before recommending a change, answer all four. If the last one fails, do not recommend it.

1. Does a user or a bill hit this, or is it hypothetical?
2. Can the feature be deleted instead of hardened?
3. Does the platform, the framework, or a dependency already in the repo do this?
4. Does the change help the person using the app, the person editing the code, and the next coding agent together, without breaking current behavior?

## Implicit state

Find state that is implied by combinations of booleans, nullable fields, route params, and UI conditions (`isLoading && !error && data`, `status === "pending" && paidAt == null`). Name each machine and its real states.

Recommend one explicit status only when that single change removes a screen that cannot happen, gives editors one place to change the flow, and lets the next agent read the status without guessing. Leave machines that are already obvious.

A state-machine change goes in "What I can fix" only when the current flags can show a wrong screen or drop user data. Otherwise leave the recommendation in the report.

## Browser

Skip for libraries, CLIs, and workers with no UI.

When the app has a UI and can be started:

- Desktop width, a narrow phone width, and one width in between.
- Touch emulation on the phone width (no hover-only actions).
- A throttled slow connection (Slow 3G or equivalent).

During the audit, screenshot a broken state if you can, and do not edit. A broken layout, a control that cannot be used, or a load over 3 seconds is a blocker.

After the user says yes, fix the UI blockers that were listed. For each of those, save a before screenshot and an after screenshot, then say what was broken, what changed, and where the screenshots are.

## Fix rules

Run only after the user picks Yes, and only on the "What I can fix" list.

Apply in this order: data leaks and key exposure, unbounded spend, broken auth, then user-visible breakage, then deletions that do not change behavior. Stop when the remaining items are "later".

Do not add a helper, wrapper, or new dependency unless the checklist shows the repo cannot express the fix with what it already has. Preserve public contracts, validation, auth, permissions, data integrity, accessibility, recovery and useful tests. Verify behavior before and after any approved simplification; fewer lines alone is not a fix.

## Report

Write for someone who did not ask for these checks by name. Open every section with one sentence on what it means, then the findings.

Use this shape. Cut a section only when the surface does not exist.

```markdown
# Agent-built audit

## Verdict
[Not ready / fix first / ready to launch]. [What will leak, bill, or break if this ships today.]

## Money and data
What this means: who can see secrets or other people's rows, and what can quietly run up a bill (AI calls, texts, bandwidth, a function that calls itself).

- `path:line` — [what is wrong]. [What that means: who can do what, or what the bill can do.]

## Launch
What this means: the practical things that should be true before real users arrive, from hidden keys to a way to undo launch day.

| # | Check | Result | What I found |
|---|-------|--------|----------------|
| 1 | Hide every API key | fail | `src/lib/client.ts:12` puts the database admin key in the app, so anyone can read every row. |

Results: pass, fail, untested, n/a. Untested means it was not proven, not that it is fine.

## State machines
What this means: screens decided by a pile of flags (loading, error, paid, empty) instead of one status. When the flags disagree, the app can show the wrong thing.

- **[name]** today: [flags]. [What the user can see when they disagree.] Recommend: [one status, or leave it].

## Blockers
What this means: the items to change before launch. This repeats the failures above that can leak data, burn money, or break the app for a user.

- `path:line` — [plain statement of the change].

## Simplify
What this means: code that does not need to exist, or that the browser, the framework, or a library already in the project already does.

- **[Delete | Replace | Keep]** `path:line` — [why a person using the app would not notice it gone, or what already replaces it]. Include the traced usage, expected net source/dependency savings when estimable, and the behavior to verify. Separate unverified candidates from actionable findings.

Estimated total: [non-overlapping net lines and direct dependencies removable, or unknown]. Report actual totals after an approved fix; the estimate is not a goal.

## Browser
What this means: the app opened on a wide screen, a phone width with touch, and a slow connection.

- [Width and network]. [What looked broken or slow, and what that does to someone using it.]

## Left alone
- [Thing considered and not recommended, and which necessity question failed.]

## What I can fix
- [Each edit, in the order it would be made. Only blockers. Say what would change in the product, not the function name.]
```

Prioritize by impact: data leak and unbounded bill, then a broken core flow, then a slow or confusing screen, then code that is only hard for the next agent. No style nits unless they hide a blocker.

If "What I can fix" has items, ask with the AskQuestion tool. The question text is "Do you want me to fix it?" The only choices are "Yes" and "No". If that tool is unavailable, end the report with the same question and those two choices, and wait. Do not edit in the same turn. If the list is empty, do not ask.

## Where to look

Use the repo's real entry points. Common signals, not a required stack:

- Client-exposed secrets: `NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`, service-role keys, `sk-`, private keys imported from client components, secrets in git history.
- Auth: route handlers, server actions, middleware, RLS policies. UI checks do not count.
- Spend: AI SDK calls, Twilio or other SMS, Resend or similar email, Stripe, host bandwidth or function config, loops and retries with no cap.
- Database: policies, grants, and any client that uses a key able to bypass them.

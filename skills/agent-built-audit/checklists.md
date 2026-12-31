# Checklists

Apply these to the repo in front of you. An item that does not apply (no payments, no email, no database) is n/a, with the reason. Do not invent a finding to fill a row.

## Money traps in agent-built apps

These are mechanisms that show up when an agent ships a full app quickly. Confirm each one in this codebase. The figures are examples of the failure mode, not measurements of this project.

1. **Bandwidth bill.** A static or serverless host that bills per gigabyte or per invocation, with no rate limit, bot protection, or spend cap. A DDoS or a hot asset can turn a "free" page into a large invoice. Check host config, cache headers, and anything that proxies unbounded uploads or downloads.
2. **Accessibility.** The UI cannot be used from the keyboard alone, or images that convey information have no text alternative. Check real pages, not the component library in isolation.
3. **Database wide open.** Row-level security (or the equivalent grant/policy) is off, incomplete, or bypassed. The client ships a key that can read or write rows the signed-in user does not own. A public anon key is fine only when policies actually restrict rows. Service-role and secret keys never belong in client code.
4. **Messages without consent.** SMS or marketing email goes out with no recorded consent. For SMS, check that a send cannot happen without the consent flag the product claims to collect. For marketing email, check unsubscribe and a physical address where the product sends mail people did not ask for one by one.
5. **Runaway call.** A function, webhook, queue job, or agent loop can invoke itself or retry without a max depth, idempotency key, and a provider spend cap. Budget alerts that only email someone do not stop the bill. The cap has to reject or disable the call.

## Launch list

Before launch, each of these is pass, fail, untested, or n/a:

1. Hide every API key. Nothing in the frontend, nothing in git
2. Rotate any key that was ever committed
3. Turn on rate limiting so one user can't burn my bill
4. Check auth on every route not just the UI
5. Lock down database rules so users only see their own data
6. Validate every input on the server
7. Add a spending cap on my AI provider
8. Make sure errors don't leak stack traces
9. Set up error tracking so I know before users tweet
10. Back up the database and actually test a restore
11. Add a 404 and a 500 page that don't look broken
12. Make it work on a cheap Android phone
13. Fix anything that takes more than 3 seconds to load
14. Add meta tags + OG image so links look good on X
15. Add privacy policy + terms (yes, really)
16. Set up analytics so I know where people drop off
17. Test signup, payment and password reset end to end
18. Make sure emails don't land in spam
19. Add a way for users to contact me
20. Write a rollback plan in case launch day goes wrong

How to judge the easy-to-fake ones:

- **1–2.** Search the tree and git history. A key in an old commit is still a fail until it is rotated. Public client env vars count as frontend.
- **4.** Open every mutating route, server action, and RPC. A redirect in the layout is not auth on the route.
- **5.** Read the policies or rules file. "We check `user_id` in the query" fails if the client can change the query.
- **6.** Server validation only. Client schemas do not count.
- **7.** A cap in the provider dashboard or in code that refuses over-budget calls. An alert is not a cap.
- **10.** A backup that has never been restored is untested.
- **12–13.** Require a real run (see Browser in SKILL.md). Code inspection alone is untested.
- **17.** Walk the flows or cite an automated test that does. Describing the happy path is untested.
- **18.** Look for SPF, DKIM, and DMARC on the sending domain, plus a plain-text part. Without a send, this stays untested.
- **20.** A written rollback: what to revert, who can, and how data migrations are undone. A verbal "we can redeploy" is a fail.

## State machines

Find all of the implicit state machines in the app. Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX) always, without breaking anything.

Recommend the change in the report. Put it under "What I can fix" only when the current flags can show a wrong screen or drop user data. After the user picks Yes, implement only that list.

## Browser

Test this in the browser at different widths, with touch emulation, and on a throttled 3G connection. Fix anything that looks broken or feels off. Save a before and after screenshot for every fix and send me a summary afterwards.

During the audit, record what looks broken or feels off, with the width and network condition, and do not edit. Those breakages are blockers. Fix them only after the user picks Yes.

## Simplify

Do a comprehensive audit of this project and look for things we could simplify, improve or make more efficient.

- What are we unnecessarily hand-rolling that could be handled by native browser APIs, modern CSS or dependencies we already use?
- What are we solving with JavaScript that could be solved entirely with CSS?
- Where do we have unnecessary state, effects, refs or memoization?
- Where can we avoid expensive computations, unnecessary re-renders or layout thrashing?
- Which components, abstractions and utilities are more complex than they need to be?
- Where are we fighting the framework instead of using its built-in features?
- Where could we improve perceived performance through immediate feedback, optimistic updates or preventing layout shifts?
- What code could we delete entirely without changing the user experience?

### Concrete complexity checks

- Trace interfaces, factories, strategy layers and registries to their real implementations and consumers. If they support only one actual behavior, consider an ordinary function or concrete type. Keep boundaries that enforce ownership, isolation, testing, public API contracts, or an evidenced extension requirement.
- Look for pass-through modules, callback wrappers and exported helpers that only forward arguments. Count call sites and compare a direct call; do not collapse a useful domain boundary merely because it has one caller today.
- Check unused packages, obsolete feature switches, constant-only configuration, stale compatibility paths, unreachable branches and duplicate implementations. Confirm actual entry points, framework discovery, dynamic imports, plugins, scripts and build/runtime use before declaring anything dead. Distinguish direct dependencies from transitive packages; show which concrete dependency can be removed safely.
- For a candidate replacement, identify the exact standard-library function, platform capability or dependency already present and check its real behavior, including edge cases and supported targets. Do not weaken functionality for the sake of a shorter implementation.

### Evidence and estimated savings

For each viable cut, cite the location and reason, actual callers/usage or lack of it, what replaces the code (or why nothing needs to), and the behavior/tests that must stay unchanged. Group overlapping cuts so estimated savings are not counted twice. Where practical estimate net source lines removed minus lines added and the number of direct dependencies that can be removed; label these as estimates until fixes are approved and measured. Rank by risk reduction, avoided complexity and maintenance value, not line count alone. Keep legitimate contracts, security checks, server validation, access control, data-loss prevention, accessibility, error handling and meaningful tests even when they use more code. If a finding cannot be proven, describe it as unverified rather than recommending deletion.

Prioritize simplicity, readability, maintainability and performance. Avoid premature optimization and unnecessary abstractions. Prefer explicit, readable code over clever solutions.

Provide concrete examples from the codebase and prioritize findings by impact.

Before suggesting how to improve something, question whether we even need it in the first place.

File each simplify finding as **Delete**, **Replace** (name the CSS, browser API, framework feature, or dependency already in the repo), or **Keep** (only when necessity passes and the current code is the simple version).

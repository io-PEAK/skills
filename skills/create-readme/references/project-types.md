# Project-specific README structures

Select a primary purpose and an artifact modifier. These are decision guides, not mandatory templates. Use only sections that help the reader and have verified content. Keep the order reader-first: value, proof/use, then technical depth.

## Hackathon or competition

**Reader:** judges, teammates, people trying the submitted product.

1. **Name and one-line pitch.** Link the live demo, video, or submission if it actually exists.
2. **Problem.** Who faces it? What concrete friction or constraint matters? State it in a short paragraph; don't invent statistics.
3. **Solution.** Explain what the product does differently and the main user journey (e.g. request → interpretation → useful action).
4. **Demo / proof.** Show one relevant real screenshot, recording, working link, or a short reproducible workflow. Clearly distinguish what was actually built from stretch goals.
5. **How it works / architecture and stack.** Show the real components, their data/control flow, the key technologies and where required sponsor or platform technology is used. Include meaningful engineering choices and tradeoffs, not a logo parade. Name a sponsor's specific API/product only when implementation verifies it.
6. **Repository and setup.** A compact key-folder map for a multi-directory app, then minimal prerequisites and exact working commands. State integration configuration with variable names, never keys.
7. **Optional:** competition context, team, limitations, or next steps when relevant and verified. No invented award, impact, metrics, or hackathon affiliation.

A hackathon submission is not the same as a production runbook. Do not pad a small prototype with database schemas, full API listings, or a long feature matrix. If the hackathon project later became a maintained product, prioritize the current reader over the original judging format unless the user requests a submission README.

## Personal project, portfolio, or creative experiment

**Reader:** visitor, recruiter, collaborator, or future self.

- Name and concise purpose → real demo/preview → a few distinctive implemented features or design decisions → quickstart if others can run it.
- For creative work, emphasize actual interaction/artwork and why it matters. Be specific instead of saying “innovative,” “seamless,” or “modern.”
- Include the key tech stack and compact repository map for a substantial software project. Add architecture when it demonstrates a meaningful interaction or engineering decision. A simple portfolio may need only a preview and setup.
- Include project status and limitations if helpful. Do not exaggerate authorship, results, usage or performance; credit existing assets and collaborators where applicable.

## Production or enterprise application/service

**Reader:** developer joining the team, integrator, maintainer, or operator.

- Service/product purpose, scope and ownership where verified.
- How to get access and start development; prerequisites, dependencies, configuration, migrations/seed data, commands, and a simple smoke check.
- Key capabilities, tech stack and repository/package map. System overview showing service boundaries, external dependencies, data flow, and important design decisions. Separate current architecture from planned architecture.
- A concise API reference where readers need it: verified method/path or SDK signature, purpose, auth, required inputs, representative output/errors. For many routes, link the actual OpenAPI/spec or maintained docs rather than reproducing every endpoint. Distinguish internal and external contracts; never invent routes. Include the real authentication/authorization model and operational constraints.
- Testing and quality checks; deployment/environments, release and rollback guidance, data handling, observability, on-call or runbooks as appropriate. Link to existing docs; do not fabricate policies, processes, security guarantees, compliance or SLAs.
- Contribution/workflow and license only when they exist or are expressly requested. For internal/private repos, omit secret values, sensitive endpoints, customer data, and access details that should not be public.

Depth follows real complexity and the audience. A public product README may lead with user value and installation, while an internal service README prioritizes onboarding and operations. Don't dump all schemas or endpoints when a maintained reference is available.

## Open-source library, SDK, or CLI

**Reader:** developer deciding whether to adopt it or contributing.

- Name, concrete capability and important compatibility/limitations.
- Exact install command with supported package/version prerequisites, then smallest runnable example and expected output. CLI: show the primary invocation, one useful flag/subcommand, and link to complete command help. Library/SDK: show import/initialization and a real method call, then link to API reference.
- Distinct capabilities and compatibility table only when there are meaningful differences to compare. Avoid duplicating typed APIs and command help.
- Configuration, error handling, local development/test commands, contribution and license where documented.
- Architecture only if it helps understand integration, extension, resource use, or key tradeoffs.

## Research, experiment, data, or benchmark

**Reader:** someone evaluating or reproducing findings.

- Research question/hypothesis and scope → method/implementation → reproduction commands, data provenance and environment → actual results with units, sample sizes and conditions → limitations.
- Distinguish measured evidence from claims or estimates. Use a small results table or real visualization when it makes comparisons easier, avoiding cherry-picked or fabricated results.
- Include reproducibility and license/citation if applicable. Do not claim conclusions beyond the experiment.

## Template, starter, example, or learning repo

- What it provides and who it suits → requirements → bootstrap/first result → where to customize → key files or exercises → license.
- Keep setup prominent. A starter repo doesn't need a fictitious architecture section or a long product feature list.

## Skill, skill collection, documentation or resource catalog

- A collection: name → concise purpose → catalog of actual entries, each with a clear description, direct usage/install command, documentation, and optional real demo → license/credits.
- A standalone reusable skill: what it enables and when to invoke it → how to install/use → one representative example or playground link → important requirements or boundaries → license.
- Scale the catalog as entries grow; use a small table only if columns such as skill, purpose, and usage make it easier to compare. Link each skill's instructions rather than replicate them. No third-party skills attributed to the owner, huge previews, or fake usage stats.

## GitHub profile / portfolio index

- Lead with the person's actual work and identity, with selective links to meaningful projects and contact. Custom art or interactive assets can be useful if self-contained, accessible, performant, and genuinely tied to their work.
- Do not treat a profile like an application's README: no forced tech-stack badge wall, infrastructure boilerplate, installation, or unverified dynamic stats. Use the user's preferred level of personality and information.

## Artifact modifiers

Apply these on top of the primary purpose when useful:

| Artifact | Details to emphasize | Usually omit |
| :--- | :--- | :--- |
| Web/mobile/desktop app | A real demo or screenshots, user flow, setup and platform limits | Full endpoint catalog in the overview |
| API/service | A representative request/response, auth and documented contract | Repeated API documentation |
| CLI/SDK/library | Install, working usage example, compatibility and docs | Generic product screenshots |
| Monorepo | Package map, entry points, dev commands and shared dependencies | Every subdirectory |
| Static site/portfolio | Live preview, how to run/build, creative intent | Database schema, invented infrastructure |
| Reusable skill | Trigger, installation, one example, local references | Full instructions duplicated from SKILL.md |

A complex project can warrant more detail. Stop when the intended reader has enough information and a reliable next step. Additional docs are better than turning the README into an encyclopedia.

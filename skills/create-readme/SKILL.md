---
name: create-readme
description: Create, redesign, shorten, or review a project README.md. Identify its purpose, audience, maturity, and artifact type before choosing sections. Produce concise, evidence-based documentation with clean GitHub-compatible headings, diagrams, tables, icons, and real media where useful. Use for personal projects, hackathons, enterprise applications, open-source tools, and skill collections.
metadata:
  version: "2.0"
---

# Create README

A README is the project's front door, not an inventory of everything in its codebase. Make it clear what the project is, why it matters, and how to try or use it.

## 1. Classify before writing

Work in the specified project directory, or the current repository. Read its instructions, existing README, manifests, relevant documentation, entry points, and enough source to verify your claims.

Decide internally:

- **Purpose:** personal project, hackathon, production/enterprise, open-source product, research, template, skill collection, profile, or another supported purpose.
- **Artifact:** app, CLI, library/SDK, API/service, monorepo, portfolio, or other deliverable.
- **Reader:** judge, visitor/recruiter, user, integrating developer, contributor, operator, or teammate.
- **Maturity:** prototype, active development, released, or production.

Infer from explicit user instructions, existing docs, submission material, deployment/release evidence and implementation. A large stack does not make a project enterprise-ready. Purposes can overlap: choose the primary reader's journey and borrow relevant sections from other types. Ask only if context is materially unclear and affects the result.

Read the applicable outline in [Project-specific structures](references/project-types.md). These are decision guides, not a template to fill in.

## 2. Choose a useful structure

For every code project, explicitly evaluate these core candidates before deciding the outline. Include the relevant ones by default; omit only when the project is too small, the information doesn't apply, or another section already conveys it.

| Section | When it belongs |
| :--- | :--- |
| Features | A product with multiple useful capabilities. List the distinct implemented behaviors, not generic claims. |
| Screenshots/demo | A visual project (web, mobile, desktop, design, game, portfolio). Use a few actual representative views; for CLI/library, show real usage or output instead. |
| Tech stack | Most nontrivial software projects. Group the technologies by roles or use one concise line. Avoid badges or an exhaustive dependency list. |
| Repository structure | Default for a meaningful multi-directory codebase, monorepo, or independently maintained packages/modules. Show only the key paths plus their purposes. A tiny single-file tool, profile, or simple catalog may not need a tree. |
| Architecture | A system with meaningful runtime/data flow across components. Explain how it works, not just where files live. |
| API reference | A service, SDK, or full-stack project with an interface that readers need to use. Explain verified endpoints/methods, auth, inputs and outputs, and link to full API documentation where available. For a small API, use a compact endpoint table; for a large API, show a real request/response and link to its complete contract. |


- Lead with the real project name, one specific sentence explaining what it does, and the most useful action: demo, install, run, or docs. For a hackathon, quickly establish the problem, solution, proof/demo, actual architecture, and sponsor technology used.
- Give each section one job. Merge overlapping feature, stack, architecture, and implementation sections. A tiny utility may need only one example; an enterprise service may need dependable onboarding and operational docs.
- Use architecture/data-flow diagrams only when they explain meaningful relationships. Show actual boundaries and directions; use compact Mermaid when supported or a correctly aligned monospace diagram. Don't invent services, endpoints, data stores, or flows. Repository structure is a compact map of important files and folders, not a substitute for architecture.
- A short README rarely needs a contents list. Link deeper API, deployment, testing, security, and contribution material instead of duplicating maintained docs.
- Verify setup/run/test commands, prerequisites, working directory, environment variable names, and any example's expected behavior against the project. Never expose secrets or invent commands.
- Use actual screenshots, demos, capabilities, awards, integrations, performance results, authors, and license. No borrowed/placeholder product images, fabricated metrics, or unsupported readiness claims. Distinguish implemented work from planned work.
- Prefer a specific sentence or a few bullets to long paragraphs. Cut redundant descriptions, obvious folder listings, generic AI copy, marketing filler, emoji walls, and compulsory badges. Write in natural, direct sentences. Do not scatter em dashes, en dashes, decorative hyphens or repeated separators through prose; use normal punctuation and whitespace. Preserve dashes required by Markdown, code, commands, names and technical notation. Include only enough detail for the reader's decision and next step.

## 3. Design for the actual README renderer

- Use native GitHub-flavored Markdown by default: one H1, logical H2/H3 hierarchy, consistent headings, readable spacing, and a left-aligned reading flow. Center a hero only when it fits the project. Don't separate every small section with a rule.
- Choose a clean, contemporary visual system appropriate to the actual project: restrained typography, a distinct mark, coherent small icons, lightweight illustration, tidy install/demo links, labeled architecture diagrams, and compact tables or cards only where they communicate something. Prefer intentional original SVG line art or pictograms over generic stock icons, random emoji, or a wall of badges. Reuse the same visual language throughout the README, with theme-aware local assets and accessible labels. An understated animation is optional when it communicates the project's behavior; it must work as a static image and honor reduced motion. Stay within GitHub-supported Markdown/HTML/SVG and never depend on scripts or styles that GitHub strips.
- Use existing owned artwork or create small original repo-local icons only where they aid scanning. Keep decoration subordinate to content. No external font/icon dependencies, remote badge walls, or ambiguous asset rights.
- **Align icon and text optically:** check the actual centerline, consistent size, gap, padding and baseline. GitHub/editor previews may ignore CSS and obsolete image-alignment attributes. If native inline alignment fails, use a self-contained SVG icon-and-label lockup with meaningful alt text, theme-appropriate contrast and a tight viewBox; center the complete lockup, not each piece independently. Keep native text when practical. If preview caches old SVG dimensions, use a new asset filename and remove only your superseded artwork.
- **Tables:** use for real structured comparisons/catalogs, not prose or fake layout grids. Few readable columns, informative headers, left-aligned text, right-aligned numbers, center status/icons only when useful. Match column counts, align delimiter rows, escape literal pipes, and avoid long forced lines or tiny screenshots. Use lists if a table overflows or becomes hard to scan.
- **Media:** use real, current screenshots with informative alt text, stable aspect ratio, consistent sizing/crops, appropriate light/dark variants, and repo-relative paths. Never stretch or hide important content. Link to a demo/playground or detailed docs rather than insert huge image walls. All graphics must remain readable at the rendered size.

## 4. Verify and deliver

1. Edit only the requested README.md (usually the root). Preserve accurate existing links, credits, license, branding and user-approved content. Add only necessary assets.
2. Check heading structure, fenced code, table syntax/alignment, local file paths, command accuracy, and link destinations. Render and visually inspect when possible, including narrow screens and both color schemes for custom visuals. Check first and final frames of animations, text/image centerlines, clipping, contrast, and horizontal overflow. Fix and rerender. A simulated preview is not proof of actual GitHub rendering; report material limits.
3. Remove repeated content and unsupported claims. Ensure the primary action is immediately obvious. Do not commit, push, publish, or expose private information unless separately authorized.

Return a brief summary of changes and any important verification limits. The actual README is the deliverable, not a second copy of it pasted into chat.

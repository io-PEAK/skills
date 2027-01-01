# Composition lab: make a specific visual decision before coding

For a substantial public site, editorial experience, physical product, place or portfolio. For an app use the same principle on the dominant task, not a fabricated marketing hero. Skip the lab for an existing narrow revision. This is an independent authoring method: no preset styling, layout draw, borrowed template or fixed art direction.

## 1. Start with material, not page furniture

Before writing final HTML, resolve the actual offer, visitor question and action. Write just the real name, a short proposition and one primary action. Decide what evidence makes the offer credible or evocative: an actual product, place, material, drawing, photograph, working screen, motion or an authored object. Collect the relevant visual material. If the experience is photographic, examine candidate crops at the intended size (including vertical mobile crops, light, perspective, sharpness and content continuity); use originals or appropriate licensed assets. For an invented brand, mark illustrative imagery honestly and don't claim it depicts a real product or client. For a typographic or abstract experience, create the actual defining marks or lettering first. Do not fabricate sales figures or differentiators.

Draw from the subject's particular forms, object scale or editorial culture. Architecture may benefit from plans and material samples; a bookshop from covers and tactile print; scheduling software from an actual time-based interaction. These are examples, not styles to impose. Ask what would be lost if the subject were replaced by a different industry.

## 2. Two compositions, one offer

Compare two or three materially different relationships between the same identity, offer, action and subject. Change the position, size and *order of attention*, not merely typeface or color. Ask:
- What enters the eye first: a physical subject, a proposition, a piece of type, a working demonstration, or a spatial moment? What is intentionally quiet?
- Where should identity, proposition and action live relative to it? Where do the primary reading edges align? Does the scale contrast feel deliberate? Can two lines be combined, moved or removed instead of adding more copy?
- What does the first scroll reveal? Does the chosen composition continue beyond the opening?
- What changes on a narrow screen? Reframe the same subject, recompose the information and keep the next action discoverable. Do not shrink the desktop or blindly stack it.

A conventional split can win when it genuinely serves comprehension and identity. When the default layout fits a dozen unrelated industries unchanged, reject it. Alternatives should change a meaningful hierarchy or arrangement rather than merely adding decoration. Do not require unconventional placement on dense working surfaces.

### Runnable internal studies

Build only enough of the actual opening or defining task to decide. Use lightweight HTML/CSS or the original helper:
`python3 <skill>/scripts/study-board.py <working-directory>/direction.json <working-directory>/study-output`

The helper creates an offline comparison board and each wide/phone frame at the declared viewport size. There are no built-in template arrangements. Supply the candidate geometries yourself based on the content and research; use the actual text and image assets, not dummy colored boxes. It flags geometrically near-identical arrangements of shared content for human review; a different rectangle is not proof of good taste. The artifacts are internal studies, not final responsive markup or functional controls. Render them in the browser, inspect at actual size, then implement the chosen relationships using responsive layout and real working states. Do not reuse the absolute-positioned trial HTML as production or present it as interaction verification.

Manifest shape (all files relative to the manifest directory):
```json
{
  "brief": "The subject, audience and the one next action",
  "content": {
    "identity": {"text": "actual name"},
    "offer": {"text": "actual proposition"},
    "action": {"text": "actual action"},
    "subject": {"image": "assets/actual-photo.webp", "alt": "description"}
  },
  "required": ["identity", "offer", "action", "subject"],
  "directions": [
    {
      "name": "Name the actual idea",
      "intent": "Explain what leads, what recedes and why",
      "frames": {
        "wide": {"size": [1440, 900], "paper": "#ffffff", "ink": "#161616", "items": []},
        "phone": {"size": [390, 844], "paper": "#ffffff", "ink": "#161616", "items": []}
      }
    }
  ]
}
```
This is a schema example, not a finished manifest: populate at least two independently authored directions and each frame's items. The shared required keys must appear in every frame. If the actual subject is typographic use actual text instead of an image. Add other content keys for captions or distinct visual assets where useful. Text item example: `{"key":"offer","rect":[72,420,500,180],"size":48,"weight":600,"leading":1.08,"align":"left"}`. Image item: `{"key":"subject","rect":[650,90,710,680],"fit":"cover","position":[45,50]}`. Rectangles are x, y, width, height in viewport pixels. Optional text styles: `font` (system/serif/mono or a declared local font), `ink`, `surface`, `padding`, `radius`, `tracking` (em), `vertical` (true/false). For actual local fonts add a top-level `"fonts":{"brand":{"file":"assets/brand.woff2"}}`; use files you are authorized to embed. Optional image fit is cover or contain, position is two percentages, x then y. Do not force vertical text or these coordinates; they're only syntax illustrations. Use a larger study frame only if the real reading viewport warrants it. If relevant tools are missing, hand-author two small visual prototypes or sketches with the real inputs, inspect them and be explicit about limitations.

## 3. Make the winner coherent across the page

Before composing every section, make an internal page strip of the opening, informative middle and closing action using real material and approximate proportions. Extend only the winner. Each beat answers a different visitor question. For a complex offer, deliberately cover what the product is, why it is different, concrete evidence, meaningful choices, how it works, uncertainty/confidence and a next step. This is a coverage check, not a mandatory ordering or section count. Merge questions that belong together, omit unsupported claims and avoid padding a small site. A sophisticated page earns its length with content.

For a photographic identity select a coherent *sequence* of material with distinct jobs: an establishing view, a closer material/detail view, a contrasting angle or useful context, an explanatory representation and a closing view if justified. Repeating the same stock image in different containers is not a sequence. Use the best available media rather than requiring a fixed image count. Let a quiet interval carry useful facts or material detail; let interactive exhibits change visual scale when the visitor reaches them. Design a real mobile sequence rather than merely wrapping columns.

Aubin/Orrin learning case, from two user-provided builds of the same modular-home brief: one gave the house a distinctive photographic/editorial framing, then alternated architecture, plans, material studies, specifications, process and consultation; the other was legible and had useful configurable plans but its opening and repeated visual structure were more interchangeable. Preserve useful functions; the lesson is to build a content-specific visual sequence and genuinely compose mobile, not to copy an architecture-studio hero, dark green palette or any source layout. Compare actual end results. One paired example cannot establish that a skill alone caused the difference.

## 4. Judge an actual frame, not a filled-in checklist

View wide and phone at actual resolution and a matched-size thumbnail. Can a visitor understand the offer and next step quickly? Is one thing clearly dominant? Are real copy, type breaks, image crop and identity working together? Is the density appropriate for the job? Does the strongest middle section feel as considered as the entry? If the first trial is ordinary, revise the relationship and re-render before filling the rest of the page. Check the weakest crop and the closing action. Compare with the relevant research at reading size, not by imitating a source.

Continue to [page narrative](page-narrative.md), [navigation workshop](navigation-workshop.md) and [release gate](release-gate.md) for production layout, interactions, accessible states, motion and testing. A board is evidence of exploration, not evidence of a working product.

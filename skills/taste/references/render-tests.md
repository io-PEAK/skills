# Render and revise

Run scripts/inspect-ui.js as a function in a browser page. In Playwright Python use page.evaluate(Path('scripts/inspect-ui.js').read_text()) from the skill directory. Recheck after scrolling and opening each control family. Counts are prompts for investigation. Check reviewHeadingPrefix candidates with the [rendered release gate](release-gate.md); genuine metadata above a heading is still a failure unless explicitly requested or unchanged existing UI. Verify apparent failures in the rendered output. Never hide the offending content or change the audit to pass.

1. Capture desktop, a narrow phone and a width just before wrapping. Wait for fonts and data. Check real headline line breaks, spacing and focus order. Test long names, odd counts, 200% zoom, missing art, translated copy and enlarged text. Fix intrinsic sizing, avoid masking overflow on the page.
2. Compare a focused crop with the source. Read text without magnification. Sweep navigation, headers, legends, tour counters, empty copy, badges and drawers for uppercase styling and repeats. Preserve valid CPU, MFA, IDs and codes. Review resting buttons beside busy and committed states.
3. For charts inspect actual marks against expected values at zero, a small positive value, a midpoint and maximum. Compare filled pixels or element lengths to the shared domain, allowing pixel rounding. For SVG and canvas inspect screenshots as well as geometry. Check opacity, clipping, stacking and contrast after entrance and with reduced motion. Missing data must remain distinct from zero.
4. Trigger fast success, pending, error and retry. Watch entrance, midpoint, reverse and exit. Switch pages with an open tooltip. Check focus recovery, stale overlays and duplicate requests. Use keyboard and touch. Still images alone cannot establish animation quality.
5. Inspect the first screen on mobile. Can the user reach useful content before scrolling past headings, controls and KPI tiles? Fix the largest obstacle and capture again. For substantial builds perform a second visual pass even when the automated report is empty.

## Regression fixture for a triage workspace

Use the user's Kestrel captures when provided. Keep this fixture out of unrelated products. Compare 01_06 against values 91, 83, 78, 54, 50, 44, 24 on a 0–100 scale. Inspect 02_06 and 02_07 for Acknowledge, pending and committed states. Check 08_02 for a stray tooltip behind the tour. At 390 CSS px compare 09_04 with a compact way to reach the first alert. Do not infer timings, implementation defects or live services from screenshots. Test a working slice when the original app is absent and report the scope.

Optional test hooks for simple horizontal bars: set data-taste-bar on an unpadded track to the expected fraction from 0 to 1, and data-taste-fill on its fill. Run after settling. The check evaluates geometry and basic visibility only. Inspect zero and color separately.

## Pending frame regression

For the Kestrel study, render the original label, an interrupted wait, a failed attempt, retry and success. Assert a single request even under repeated activation. Compare the idle and busy footprint. Verify ring versus visible label ink and group versus button center independently. Inspect several rotation phases. Confirm no decorative separator after the workspace or device label and no remaining primary button for a completed acknowledgment. Keep overall asset exposure outside the focused incident unless the analyst needs that broader context. Test an actual narrow device width when possible. Report isolated component renders, browser captures and simulated DOM checks separately.

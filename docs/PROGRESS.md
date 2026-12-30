# Progress

Working notes for the platform redesign, so the work can resume in a new session.

## Done

- **Phase 0.** Baseline checks, before-screenshots, and [FEATURE_AUDIT.md](FEATURE_AUDIT.md). No 3D component existed at `cc514d0`.
- **Phase 1, except the 3D scene.** Direction, shared tokens, logo, header, drawer, buttons, icons and the new homepage. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## Waiting for the owner

- **3D scene.** The opening sample tube is built and was sent for approval on 30 December 2026. It is not in the repository yet. The later stages (rack, analyser, result, map of India) are not started, because they depend on that approval. Until then the homepage uses a drawn SVG tube with the same six stages.
- **Name.** Several health businesses use VitalIQ. See the note in DESIGN_SYSTEM.md. Nothing is renamed.
- **Translations.** The new Hindi and Marathi menu strings need a native speaker.

## Next

1. Phase 2: Care, then Labs, Intelligence and Control. Use each feature in a browser and move it from "unverified" in the audit.
2. Phase 3: a small Playwright suite in CI, and the remaining documents.
3. Retake the homepage's app screenshots after Phase 2.

## Decisions

- The homepage's stage list has no autoplay.
- A person who is signed in sees "Your dashboard" in the header in place of "Sign in" and "Request a test". The drawer still has "Request a test".
- "Testing" already means "in progress" in the translations, so the menu calls the guidance page "About tests".

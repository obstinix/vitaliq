# Progress

Working notes for the platform redesign, so the work can resume in a new session.

## Done

- **Phase 0.** Baseline checks, before-screenshots, and [FEATURE_AUDIT.md](FEATURE_AUDIT.md). No 3D component existed at `cc514d0`.
- **Phase 1, except the 3D scene.** Direction, shared tokens, logo, header, drawer, buttons, icons and the new homepage. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

- **Phase 2, main journeys.** Each environment is named in the shell, and administrators can switch between them. The four main journeys pass on desktop and phone. Forty features were used in a browser (see the audit).
- **Lists.** Lab samples, lab orders, testing requests, reports and users sort from their headings. Lab samples also gained search and paging; before, the list stopped at 200.
- **Phase 3, started.** `tests/e2e` holds the four journeys, run in CI against the container.

## Waiting for the owner

- **3D scene.** The opening sample tube is built and was sent for approval on 30 December 2026. It is not in the repository yet. The later stages (rack, analyser, result, map of India) are not started, because they depend on that approval. Until then the homepage uses a drawn SVG tube with the same six stages.
- **Name.** Several health businesses use VitalIQ. See the note in DESIGN_SYSTEM.md. Nothing is renamed.
- **Translations.** The new Hindi and Marathi menu strings need a native speaker.

## Next

1. The 3D scene, once the tube is approved.
2. Lists that still have a fixed limit and no search: defects (200), outbreak alerts (200), patient feedback (100). Inventory, equipment and facilities show everything on one page.
3. Run the reminder job with a real appointment and move feature 36 to verified.
4. Bring ARCHITECTURE and PLATFORM_GUIDE up to date with the environments and the drawer.

## Decisions

- The homepage's stage list has no autoplay.
- A person who is signed in sees "Your dashboard" in the header in place of "Sign in" and "Request a test". The drawer still has "Request a test".
- "Testing" already means "in progress" in the translations, so the menu calls the guidance page "About tests".

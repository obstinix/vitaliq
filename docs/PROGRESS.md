# Progress

Working notes for the platform redesign, so the work can resume in a new session.

## Done

- **Phase 0.** Baseline checks, before-screenshots, and [FEATURE_AUDIT.md](FEATURE_AUDIT.md). No 3D component existed at `cc514d0`.
- **The sample's film.** The homepage follows one tube through nine chapters, drawn with Three.js. The owner approved the tube, then the prototype, on 30 December 2026. With it came a new logo, a floating glass bar, a drawer that holds every public destination, new buttons and restyled sections below the film. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- **Phase 2, main journeys.** Each environment is named in the shell, and administrators can switch between them. Forty features were used in a browser (see the audit).
- **Lists.** Lab samples, lab orders, testing requests, reports and users sort from their headings. Lab samples, defects, outbreak alerts, patient feedback, inventory, equipment and facilities have search, sorting and pages of 25. Before, some stopped at 100 or 200 rows, or showed everything at once.
- **Reminders.** The job was run with real bookings, and feature 36 is verified.
- **Guides.** ARCHITECTURE and PLATFORM_GUIDE cover the environments, drawer, lists, film and caching.
- **Browser tests.** `tests/e2e` holds the journeys and the film's tests, run in CI against the container.

## Waiting for the owner

- **Name.** Several health businesses use VitalIQ. See the note in DESIGN_SYSTEM.md. Nothing is renamed.
- **Translations.** The new Hindi and Marathi menu and film strings need a native speaker.
- **Real devices.** The film has not been seen on a real phone, or in Safari or Firefox.

## Next

Nothing is left from the brief except the owner's items above. Ideas, not started:

1. The surveillance import history and the retention requests still stop at 100 rows.
2. Announcements for administrators stop at 200 rows.

## Decisions

- The film's first screen has no buttons. "Take a test" and "Sign in" are in the menu from the first moment, and in the header from the last chapter.
- "The reference is printed as a barcode", from the prototype, was not true of the app, so that chapter says that every step is recorded against the reference.
- Nothing rotates or plays by itself: the scroll position decides everything.
- A person who is signed in sees "Your dashboard" in the header in place of "Sign in".
- "Testing" already means "in progress" in the translations, so the menu calls the guidance page "About tests".

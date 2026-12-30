# Design system

One token layer (`public/assets/css/tokens.css`) sits under both the public site (`vitaliq.css`) and the signed-in app (`app.css`). The public site is more spacious; the app is denser. They share the logo, the green, the icons, the buttons, the focus ring and the colours that carry meaning.

## Direction: the sample's film

The homepage follows one sample tube through the service. One full-screen scene stays in place while the page scrolls, and nine chapters play over it. The words come from the real workflow (`Labels::STATUSES`).

| Chapter | Set | What happens |
| --- | --- | --- |
| Opening | Dark green | An empty tube. No buttons, only "Scroll to begin" |
| Submitted | Green | The label prints |
| Phlebotomist assigned | Blue | Condensation on the glass |
| Sample collected | Red-orange | The cap unscrews, a swab goes in, a drop falls back |
| Testing in progress | Teal | A laboratory out of focus, a mixer, a scanning light |
| Result recorded | Gold | Two rings, one for each person who must agree |
| Result available | Paper | The studio doors open, and daylight changes the header as it passes |
| Public health | Paper | A map of stands. Taller and darker means a higher share of positive tests |
| Begin | Paper | "Take a test", "Track a test" and "Sign in" appear, here and in the header |

Rules that hold it together:

- **Everything is a function of the scroll position.** Scrolling back undoes it exactly. The wheel is never taken over.
- **Dark, coloured sets tell the story; paper is where it arrives.** The colours are in `public/assets/js/film/story.js`.
- **Amber (`--amber`) is the one accent**: the liquid in the tube, the logo, the buttons' fill and the peak in the WHO chart.
- **Glass only on things that float**: the navigation, menu button, drawer, report card and secondary button.
- **Words stand in a shade of the set's own colour**, so nothing that passes behind makes them hard to read. Measured contrast is in the [test report](TEST_EXECUTION_REPORT.md).
- **Forms, health pages and the signed-in app stay calm.** They have the logo, colours and button shape, but no film and no cursor effects.

### When the film cannot play

| Situation | What people get |
| --- | --- |
| The scene is still being prepared (up to about 5 seconds on a first visit) | The opening's still, framed exactly as the camera will frame it, so nothing moves when the film takes over |
| Reduced motion | One settled picture for each chapter. No drift, blur, cursor light or leaning buttons |
| No WebGL 2, no graphics card, no JavaScript, or a device that is too slow while in use, even at low resolution | Ordinary sections, each with a still. The map is drawn from the same data as the scene |
| Graphics context lost | Rebuilt up to twice, then sections |

After changing the scene, run `tools/film-stills/render.mjs` to make the stills again.

### Where it is

`views/partials/film.php` holds the words, `src/Support/SampleFilm.php` the chapters, and `public/assets/js/film/` the scene: `film.js` (scroll, colours, cursor), `scene.js` (objects, camera), `shaders.js` (glass, liquid, sets), `physics.js` (lean and slosh), `label.js` and `probe.js` (checks for a graphics card). State positions come from `TileMap`, which the surveillance map uses too. The public page only ever receives a level from 0 to 4 for each state.

## Logo

A V whose left arm is a sample tube. Its liquid stays level however the tube leans. `Icon::LOGO` is the drawing, and `Icon::LOGO_SMALL` is a heavier version for the favicon and 16px. A test compares the favicon with it. The PNG icons, printed reports, app sidebar, README and the label on the film's tube all use the same drawing.

In the public header, the stem draws and the tube fills on load. The liquid rises as the film progresses. On hover the tube swings upright.

### Name

The name stays Vitaliq. A brief web search on 30 December 2026 found it, or close spellings, already used in health:

- VitalIQ (vitaliq.app): doctor-reviewed blood testing in Phuket.
- Vital iQ Health (vitaliqhealth.com.au): private pathology referrals in Australia.
- VitalIQ by JEDInsight: health analytics aimed at clinics and public-health agencies.
- VitalIQ by Mother Nature AI: a wellness bracelet.
- Vitalic Health: remote patient monitoring.

This was not a trademark search. For a demonstration project it matters little; take proper advice before any commercial use.

## Colour

- **Green** (`--green`) is the only action colour, and the first data colour.
- **Meaning:** good, bad, warning and information each have a background, text and line colour. They always come with a word or an icon.
- **Data:** `--data-1` to `--data-4`, light to dark.
- **Dark ground** (`--dark`): one tone, for the control section, sign-in panel and footer.
- **Amber** (`--amber`): the accent. Never for an action's resting state, and never the only sign of meaning.

## Buttons

`.btn` with `--primary`, `--secondary`, `--quiet` or `--danger`; `.icon-button` for icon only. Sizes: default and `--small`.

- One primary action per view. Buttons act; links navigate.
- Pill-shaped everywhere. On the public site, amber liquid rises inside a button on hover, and the two buttons that end the film lean a little towards a mouse.
- 44px high on the public site and wherever the pointer is a finger. The app is 36px (30px small) with a mouse.
- `data-loading` hides the label and turns a ring in its place, so the width does not change. Forms with `data-once` set it on the pressed button, and `data-busy-label` tells a screen reader what is happening.

## Icons

`src/Support/Icon.php` is the only set: outlines on a 24px grid, one 1.75 stroke, round caps. Print one with `icon('name')`. They are always `aria-hidden`. No icon stands for two places in the same menu; a test checks every role.

## Navigation

`Navigation::PUBLIC` feeds the drawer and the footer. The header is a floating glass bar with four tabs: Care, Labs, Intelligence and Control. During the film a tab jumps to its chapter; elsewhere it opens that section of the homepage. The bar takes light or dark colours from what is behind it (`data-tone`).

The drawer holds every public destination, the language choice and the three main actions from the first moment, because the header shows those actions only at the end of the film. A test checks this. "Skip the story" is the first link a keyboard reaches.

The drawer (`drawer.js`) is shared by the public site and the app. It grows out of the Menu button's exact rectangle by `clip-path` in 480ms and returns to it, and can be reversed half-way. While open it is a modal dialog: the page behind is inert and does not scroll, Tab stays inside, and Escape, the cross, the scrim or a link closes it. With reduced motion it only fades. Without JavaScript the button is a link and the drawer opens with `:target`.

## Writing

Short sentences, sentence case, no claims the code does not support. Say when data is synthetic. New interface strings go through `t()` with Hindi and Marathi entries. The menu and film strings added in December 2026 **have not been reviewed by a native speaker**.

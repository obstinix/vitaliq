# Design system

One token layer (`public/assets/css/tokens.css`) sits under both the public site (`vitaliq.css`) and the signed-in app (`app.css`). The public site is more spacious; the app is denser. They share the logo, the green, the icons, the buttons, the focus ring and the colours that carry meaning.

## Direction

Three directions were built as real HTML hero studies, outside the repository, with the same headline and sample tube.

| Direction | Scientific credibility | Clarity | Distinctive | Fits the app |
| --- | --- | --- | --- | --- |
| **A. Paper and serif**: warm paper, condensed Junicode headlines, Geist for everything else | Strong: reads like a journal | Strong | Strong | Good, once the app uses the same green and ink |
| **B. All sans-serif**: cool grey, large Geist headlines, a row of live counts | Good | Strong | Weak: looks like most software sites | Strong |
| **C. Dark split**: deep green half, picture in a pale pane | Good | Fair | Good | Weak: cuts the picture off from the page |

**Chosen: A, with B's row of stage counts.** Junicode is used for public headlines and the logo's name only.

## Logo

An open ring (the request) follows a tube-shaped path to a solid dot (the result). It is drawn once, in `Icon::LOGO`, and used in one colour. `views/partials/logo.php` prints it with the name. `favicon.svg` holds the same drawing, and a test compares the two. The PNG icons put it in white on green.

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

## Buttons

`.btn` with `--primary`, `--secondary`, `--quiet` or `--danger`; `.icon-button` for icon only. Sizes: default and `--small`.

- One primary action per view. Buttons act; links navigate.
- 44px high on the public site and wherever the pointer is a finger. The app is 36px (30px small) with a mouse.
- `data-loading` hides the label and turns a ring in its place, so the width does not change. Forms with `data-once` set it on the pressed button, and `data-busy-label` tells a screen reader what is happening.

## Icons

`src/Support/Icon.php` is the only set: outlines on a 24px grid, one 1.75 stroke, round caps. Print one with `icon('name')`. They are always `aria-hidden`. No icon stands for two places in the same menu; a test checks every role.

## Navigation

`Navigation::PUBLIC` feeds the header, the drawer and the footer. A test fails if the header offers something the drawer does not.

The drawer (`drawer.js`) is shared by the public site and the app. It grows out of the Menu button by `clip-path` in 320ms while the icon turns into a cross, and can be reversed half-way. While open it is a modal dialog: the page behind is inert and does not scroll, Tab stays inside, and Escape, the cross, the scrim or a link closes it. With reduced motion it only fades. Without JavaScript the button is a link and the drawer opens with `:target`.

## Writing

Short sentences, sentence case, no claims the code does not support. Say when data is synthetic. New interface strings go through `t()` with Hindi and Marathi entries. The menu strings added in December 2026 **have not been reviewed by a native speaker**.

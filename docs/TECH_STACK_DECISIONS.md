# Technology decisions

Several candidate libraries were considered. Each was judged against a concrete use in Vitaliq; nothing was added just because it appeared on the list.

## Selected

| Choice | Why | Where | Cost and maintenance |
| --- | --- | --- | --- |
| **PHP 8.2+, no framework** | The project is built on PHP and MySQL. A small kernel (about 1,300 lines in `src/Core`) is easier to read and examine for an STQA project than a framework, and needs no Composer packages at runtime, so it runs on a stock XAMPP install. | Everywhere | We maintain the router, sessions and CSRF ourselves; each is unit- or functionally tested. |
| **MariaDB/MySQL through PDO** | Required stack. Native prepared statements (`ATTR_EMULATE_PREPARES=false`), strict SQL mode, transactions. | `src/Core/Database.php`, services | None beyond the database server |
| **Playwright** (dev only) | End-to-end journeys and the film, which PHPUnit cannot see: scripts, focus, downloads and several people at once | `tests/e2e`, CI | Its own `package.json`; nothing reaches the application. Apache-2.0 |
| **PHPUnit 12** (dev only) | Standard PHP test runner; JUnit output feeds the STQA lab | `tests/` | Composer dev dependency |
| **GSAP 3.15 + ScrollTrigger** | Scroll reveals on the public pages and the film's scroll position and frame loop, with `prefers-reduced-motion` handled once. Free to use under GSAP's standard licence. | Public layout only (`views/partials/scripts.php`, `initMotion()` in `app.js`) | 73 KB + 45 KB minified, loaded with `defer` on public pages only. Signed-in pages use CSS transitions, and the drawer uses the browser's own Web Animations API in both places. |
| **Three.js 0.185, custom subset** | The homepage's film: a glass tube that must refract its liquid, label and background from every angle, which SVG and CSS cannot do. The bundle holds only the classes the scene uses, plus the bloom pass. The glass is our own shader. | Homepage only (`public/assets/js/film`), imported after the page has loaded | 555 KB, 138 KB gzipped, against a limit of 180 KB. Pinned to an exact version. No workers from blobs, remote files or inline styles, so the security policy did not change. Rebuild steps are in `tools/three-film`. |
| **D3 v7, custom subset** | Two data-driven charts (daily platform activity, WHO monthly bars) with axes, scales and hover read-outs. The esbuild bundle in `tools/d3-bundle` contains only selection, scale, shape, axis, array, time-format and transition. | `/`, `/statistics`, `/admin` (`charts.js`) | 78 KB instead of 280 KB for full D3; loaded only where `scripts` includes `charts`. Rebuild steps are in `tools/d3-bundle`. |
| **Native ES modules, Fetch and CSSOM** | Validation, popovers, polling and the double-submit guard need nothing more | `app.js`, `validation.js`, `qa-lab.js` | No dependency |

## Considered and omitted

| Library | Decision | Reason |
| --- | --- | --- |
| **jQuery** | Not used | No existing jQuery code to integrate. `fetch`, `querySelector`, `classList` and `<details>` cover every interaction. |
| **Velocity.js** | Not used | Overlaps GSAP entirely; two animation engines would add weight and two ways to do the same thing. |
| **PixiJS** | Not used | No interactive 2D scene that SVG cannot express. |
| **React Three Fiber, model files, HDR images** | Not used | The site has no React. The tube, cap, stands and lighting are generated in code, so there is nothing else to download or credit. |
| **Snap.svg** | Not used | The only SVG work is charts (D3) and simple icons (inline SVG). No path morphing is needed. |
| **Chart.js and similar** | Not used | D3 is already justified for custom charts; a second chart library would duplicate it. |
| **CSS framework (Tailwind, Bootstrap)** | Not used | A single token-based stylesheet keeps the art direction specific and the CSP simple (no inline styles). |
| **CDN-hosted assets** | Not used | Everything is self-hosted, so the CSP can stay `'self'`, there are no third-party requests, and the app works offline. |

## Performance and accessibility notes

- **Fonts.** Three WOFF2 files totalling 208 KB. The 1 MB Junicode file was subset to Latin and two axes, giving 67 KB. Fonts use `font-display: swap`, and the body and display fonts are preloaded.
- **Motion.** Outside the film and the drawer's `clip-path`, mostly `opacity` and `transform` are animated. `prefers-reduced-motion` stops all of it, and content is never hidden without JavaScript (see `motion-gate.js`).
- **Charts.** Every chart has a `role="img"` summary and a data table in a `<details>` element.
- **Lighthouse.** Accessibility, Best Practices and SEO scored 100 on the audited pages (see the test execution report). The PHP built-in server does not compress, so performance is measured through a local proxy that compresses as Apache does.
- **The film.** The headline is ordinary HTML and paints first. The scene starts when the page is idle, and its shaders compile without holding up the page. It gives up resolution before frames, and stops drawing when it is off screen, in a hidden tab, or at rest on a paper set.

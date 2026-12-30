# Static showcase

A copy of the homepage and its film for GitHub Pages, at <https://obstinix.github.io/vitaliq/>. The application itself needs PHP and MariaDB and does not run there.

`build.php` renders the application's own homepage with the fixed figures in `sample.json`, swaps what needs a server for the parts in `parts/`, and writes only named files to `build/showcase`, which git ignores. It needs PHP 8.4 and nothing else: no database, `.env` file or Composer package. It stops if the homepage has changed in a way it does not understand, or if a link would be dead.

```bash
php tools/showcase/build.php
```

```bash
node tools/showcase/serve.mjs
```

Then open <http://127.0.0.1:8130/vitaliq/>. To check it in a browser (stop that server first):

```bash
cd tests/e2e && npx playwright test --config showcase.config.js
```

`.github/workflows/showcase.yml` does the same after each push to `main` and publishes the result.

## Adding the demo video

Put `demo.mp4` in `tools/showcase/demo/`. A "Watch the demo" section then appears, and every "Watch the demo" link leads to it. Until then those links go to the older video on the v2.0.1 release.

- `demo.webp`: optional picture shown before it plays.
- `demo.vtt`: optional captions. Add them if anyone speaks in the video.
- Keep the file under 100 MB, GitHub's limit for one file.
- Record it with demo data, and keep sign-in details off the screen.

## Pictures of the tour

`img/tour-*.webp` are screenshots of the application with synthetic demo data. The account's name and email in the sidebar were hidden when they were taken.

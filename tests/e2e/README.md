# Browser tests

- `journeys.spec.js`: five journeys through the real pages. A guest requests and tracks a test; a sample goes from assignment to a verified result; an officer filters and exports; an administrator removes a permission; staff open the menu on a dashboard.
- `film.spec.js`: the homepage's film from start to end and back, the skip link, reduced motion, no WebGL, no JavaScript, and the menu's destinations. Any script error, failed request or refusal by the security policy fails the test.

Each runs at a desktop and a phone size. This is a development tool and is not part of the application.

It needs a running copy with demo data. **It creates records**, so use a throwaway database. The seeders print random demo passwords once: save that output to a file outside the repository.

```bash
npm ci --prefix tests/e2e
```

```bash
cd tests/e2e && E2E_BASE_URL=http://127.0.0.1:8000 E2E_LOGINS=/path/to/logins.txt npx playwright test
```

`E2E_ANGLE=swiftshader` draws the film in software, as CI does; it is slow. Set `E2E_CHANNEL=chrome` to use an installed Chrome instead of Playwright's own.

# Browser journeys

Four journeys through the real pages, each on a desktop and a phone size: a guest requests and tracks a test; a sample goes from assignment to a verified result; an officer filters and exports; an administrator removes a permission. This is a development tool and is not part of the application.

It needs a running copy with demo data. **It creates records**, so use a throwaway database. The seeders print random demo passwords once: save that output to a file outside the repository.

```bash
npm ci --prefix tests/e2e
```

```bash
cd tests/e2e && E2E_BASE_URL=http://127.0.0.1:8000 E2E_LOGINS=/path/to/logins.txt npx playwright test
```

Set `E2E_CHANNEL=chrome` to use an installed Chrome instead of Playwright's own.

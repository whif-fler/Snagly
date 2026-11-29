# Testing

Snagly uses Node's built-in test runner. There is no Jest, Vitest or browser test
framework in the repository.

## Quick commands

```bash
npm test              # local and cloud suites
npm run test:coverage # text coverage report
npm run check         # syntax-check every JavaScript file
npm run lint          # ESLint
npm run typecheck     # TypeScript contract check
npm run format:check  # Prettier
npm run format        # rewrite files with Prettier
```

Run all of these before opening a pull request. CI runs them on Linux, Windows
and macOS with Node 22 and 24.

## Test layout

| Path     | Covers                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `test/`  | The original local application: URL parsing, naming, formats, engine helpers.                                           |
| `tests/` | Cloud config, storage, migrations, API, sessions, isolation, security, scheduler, delivery and mocked end-to-end flows. |

The cloud suites use a temporary `SNAGLY_DATA_DIR` and
`SNAGLY_MEDIA_ENGINE=mock`, so they do not need YouTube, yt-dlp or FFmpeg.

## What the suite exercises

- SQLite migrations and repository ownership checks.
- Session token hashing, expiry, CSRF and bootstrap rate limits.
- Cross-user isolation through API, SSE, files, ZIPs and signed tokens.
- Host, Origin, `Sec-Fetch-Site`, content-type and body-size checks.
- SSRF rejection and thumbnail host allow-listing.
- Signed-link tampering, wrong-track tokens and expiry.
- Global and per-user concurrency, cancellation, timeouts and recovery.
- Cleanup of expired jobs, files and sessions, including active-job skips.
- ZIP structure and streaming file delivery.
- Mock end-to-end downloads from create to saved file.
- Local-only endpoint rejection in cloud mode.

## Mock engine

`SNAGLY_MEDIA_ENGINE=mock` replaces yt-dlp and FFmpeg with a deterministic adapter.
It produces a three-track playlist for a playlist URL or one track for a video URL.
It implements the same progress, cancellation and error contract as the real
adapter.

```powershell
$env:SNAGLY_MEDIA_ENGINE='mock'
$env:SNAGLY_DATA_DIR='./data/dev'
node apps/server/src/main.js
```

```bash
SNAGLY_MEDIA_ENGINE=mock SNAGLY_DATA_DIR=./data/dev node apps/server/src/main.js
```

The mock engine is for tests and UI work. It does not prove that YouTube is
reachable or that the pinned yt-dlp version still works.

## Manual smoke tests

CI cannot test real downloads because they depend on YouTube and the network.
Before a release, run these manually.

### Local mode

1. Install Node 22.13+, yt-dlp and FFmpeg.
2. Run `node server.js` and open <http://localhost:4173>.
3. Preview a short public playlist.
4. Download one audio track.
5. Confirm the file exists in the chosen folder, plays, and has title, artist,
   album and cover art.
6. Open **Settings → Connections** and confirm all three tools are found.
7. Try **Open folder** and confirm Explorer opens the destination.

### Cloud mode

1. Start the container with `SNAGLY_MEDIA_ENGINE=real` and a real
   `SNAGLY_DOWNLOAD_SECRET`.
2. Open the public HTTPS URL.
3. Preview and download one short public track.
4. Save it to a folder in Chromium, then repeat with the ZIP download in another
   browser.
5. Open a private window and confirm it gets a separate, empty library.
6. Confirm `/privacy` renders and the retention label matches
   `SNAGLY_RETENTION_HOURS`.
7. Check `curl -fsS https://<host>/healthz`.
8. If `SNAGLY_COOKIES_FILE` is configured, confirm the file is writable by uid
   1000 and that a bot-check failure disappears.

Do not use private, age-restricted or members-only media for smoke tests.

## Docker and CI

The CI workflow has two jobs:

- **test:** the check/lint/typecheck/format/test matrix.
- **docker:** builds the image, then verifies it runs as a non-root user and that
  `yt-dlp` and `ffmpeg` are present.

To reproduce the Docker checks locally:

```bash
docker compose build
docker compose up -d
docker compose exec snagly id
docker compose exec snagly /usr/local/bin/yt-dlp --version
docker compose exec snagly ffmpeg -version | head -n 1
curl -fsS http://127.0.0.1:4174/healthz
```

## Adding tests

- Add a regression test when fixing a security issue; it should fail without the
  fix.
- Use the mock adapter for download paths.
- Use a temporary data directory and clean it up with `t.after(...)`.
- Do not require a real YouTube URL, network access or installed media tools.
- When changing the API shape, update `packages/contracts/contracts.ts`,
  `docs/API.md` and the relevant test fixture in the same change.
- When changing the schema, add a migration test that upgrades from the previous
  schema.

See [Contributing](../CONTRIBUTING.md) for the full review checklist.

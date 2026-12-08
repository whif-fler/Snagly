# Changelog

All notable changes to Snagly are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- A browser smoke test in CI that boots the cloud server with the mock engine,
  drives a download through the real UI, checks mobile overflow and the settings
  dialog, and fails on any uncaught page error.
- Optional cloud-side `cookies.txt` support through `SNAGLY_COOKIES_FILE`, for
  instances whose datacenter IP is challenged by YouTube. The file is configured
  by the operator, never uploaded by a browser, and is not available in Local
  mode.
- Runtime detection that waits for the server to identify itself before showing
  local-only controls, and reports a failed connection through the existing
  inline hint instead of a separate banner.
- The local save folder is shown in Settings and in the composer once it is
  known, so the destination no longer looks empty before the first download.
- Individual downloads can be removed straight from their library tile, with a
  confirmation that says whether the files stay on disk.
- Library selection mode: pick individual downloads, or all visible ones, and
  remove them together. Local mode also offers a bulk "Delete files" action; cloud
  mode removes only the server copies.
- Settings → Storage now shows and changes the local save folder. The folder is
  created if needed, and changing it only affects new downloads.
- iOS Safari and Chrome now download files and ZIP archives reliably: file links
  trigger a direct download instead of navigating the page, so downloads no longer
  error or show "unknown" size and time.
- A documentation set organized by task: getting started, user guide, runtime
  modes, configuration, testing and troubleshooting, alongside the existing
  architecture, API, deployment and security references.
- GitHub issue templates for bug reports and feature requests.
- `setup-local.bat` and `npm run setup:tools`, which download portable yt-dlp,
  FFmpeg and FFprobe into `tools/`, verify the published SHA-256 sums, and need no
  admin rights or `PATH` changes. `start.bat` offers the same download on first
  run, and Local mode checks that folder before `PATH` or an existing winget
  install.

### Removed

- YouTube cookie sign-in from local mode. Local mode is now guest-only: it no
  longer reads browser cookies or `cookies.txt`, and it has no cookie, password or
  OAuth controls.
- The completed 2.0 roadmap, one-off UX audit and their screenshot archive. The
  changelog, architecture docs and Git history retain the useful record.
- Tracked temporary process-ID files from the repository root.

### Changed

- The first screen now leads with one focused composition: a 720px column, a
  live waveform mark, and dependency-free download settings that are always
  visible instead of hidden behind an "Options" disclosure. Format and
  destination are shown together, the duplicate progress bar is gone, and
  retention is stated once. Library tiles lead with one primary action and move
  the rest into a quiet overflow menu, and touch targets reach 44px on mobile.
- Download activity now reads as a calm five-stage rail with numbered and checked
  markers, one reassuring status line, and a short "Ready" result that offers an
  Open library action before it clears.
- Folder-access helpers (IndexedDB handles, permission checks, reconnect flow)
  and the saved-file registry (saved markers and folder names) now live in
  `save-folders.js` and `saved-files.js` instead of the already large `app.js`.
  The build fingerprints every referenced script and stylesheet, not just
  `app.js` and `styles.css`.
- More browser code moved out of `app.js`: preferences, small UI helpers,
  notifications, quality-menu logic, selection helpers, history export, custom
  select menus and the library menu now live in their own files, each loaded
  before `app.js` and covered by the browser smoke test.
- Settings keeps one stable height, so switching tabs no longer resizes the
  dialog. Taller tabs scroll inside the panel while the footer stays put.
- Removed the `localBrowserCookies` capability and the local `useCookies` /
  `cookieSource` status fields.
- Opening the local download folder now awaits the Explorer launch before
  reporting success.
- Connection and privacy copy now distinguishes the browser session cookie from
  an optional server-side YouTube `cookies.txt`.
- History export now includes cloud track filenames and job IDs; previously cloud
  rows were skipped because they have no local path.
- README rewritten around the two actual runtimes, with the hosted Oracle Cloud
  instance disclosed and accurate setup, feature and limitations sections.

### Performance

- The container installs yt-dlp and yt-dlp-ejs from PyPI at pinned versions
  instead of the PyInstaller binary, so every download starts without unpacking
  ~50 MB and no JS component is fetched from GitHub at runtime.
- Format probes are cached per video and concurrent probes share one yt-dlp run,
  instead of spawning a new process for every tab or refresh.
- Fingerprinted JS and CSS are served as immutable for a year; HTML still
  revalidates so a deploy is visible immediately.
- Signed download links now live 60 minutes by default instead of 10, so a file
  no longer disappears while the user picks a folder.
- Stale PyInstaller unpack directories are removed on startup so the data volume
  does not grow after interrupted downloads.

### Fixed

- Multi-track downloads now save directly into the selected folder when Chrome
  rejects a playlist folder name, instead of failing every track with
  `getDirectoryHandle` and “Name is not allowed”.
- Folder and file names are normalized and stripped of path separators, control,
  bidi and zero-width characters before they reach the File System Access API,
  and are capped by UTF-8 byte length.
- A failed `/api/probe` request now returns `422`, `503` or `504` with a useful
  message instead of an opaque `500`.
- MP3 and M4A downloads now embed the YouTube thumbnail as cover art. The
  metadata rewrite uses stream copy, so the embedded image is preserved.
- MP3 tag rewrites stay on ID3v2.3 with a v1 fallback instead of FFmpeg's
  default v2.4, so cover art is readable by older players and car stereos.
- Artist tags now fall back to the `Artist - Title` shape when YouTube omits
  uploader metadata, and empty fields no longer overwrite tags yt-dlp embedded.
- yt-dlp now unpacks into the persistent data volume instead of the small
  `/tmp` tmpfs, so parallel downloads no longer fail with
  `Failed to extract entry`.

## [2.0.0] — 2026-11-27

### Added

- Self-hosted cloud application in `apps/server` with anonymous sessions, CSRF
  protection, per-user isolation, SQLite persistence and an in-process scheduler.
- npm workspace layout with shared `core`, `config`, `contracts`, `platform`,
  `storage`, `media`, `download-engine` and `library` packages.
- File System Access API folder saving in Chromium, plus standard individual and
  streaming ZIP downloads for every browser.
- HMAC-signed, expiring delivery URLs scoped to one user, job and track.
- Cloud capabilities endpoint and UI branches that hide local-only cookie,
  browse, open and path-based tag controls.
- Multi-stage Docker image, non-root runtime, read-only root filesystem, dropped
  capabilities, health check, graceful shutdown and Compose resource limits.
- Optional Cloudflare Tunnel profile.
- Backup/restore scripts for the persistent data volume.
- CI matrix across Linux, Windows and macOS with Node 22 and 24, plus a Docker
  build job.
- Dependabot configuration for npm, GitHub Actions and Docker.
- ESLint, Prettier, TypeScript contract checking and a syntax check script.
- Architecture, security, deployment, API, desktop-integration and ADR docs.
- Cloud test suite covering migrations, sessions, cross-user isolation, security
  regressions, cancellation, timeouts, cleanup, ZIP structure and mocked
  end-to-end downloads.

### Changed

- `public/` moved to `apps/web/public/`; the local server and start script point
  at the new location.
- `lib/util.js` now re-exports the shared core so local and cloud validation
  cannot drift.
- The local server keeps using `data/state.json`; no existing local data is
  migrated or deleted.
- Root `package.json` is an npm workspace and requires Node 22.13+.

### Security

- Host/Origin allow-lists, strict JSON bodies, prototype-pollution filtering,
  request size limits and rate limits.
- Strict CSP and security headers.
- Shell-free subprocess execution with timeout, output caps and tree kill.
- Thumbnail proxy restricted to YouTube image hosts without redirects.
- Filename/path sanitisation and containment checks.
- No server paths or cross-user data in API responses, SSE or delivery.
- Origin checks compare the full authority, including port, and unsafe requests
  require a JSON content type.
- In-memory preview and on-disk thumbnail caches are bounded, with oldest-first
  eviction, so repeated requests cannot exhaust memory or disk.
- Browser cookie extraction and arbitrary filesystem actions disabled in cloud
  mode.

### Known limitations

- Folder saving is Chromium-only; other browsers use standard/ZIP downloads.
- No account/password authentication; use Cloudflare Access for a public instance.
- Single-instance SQLite and scheduler; horizontal scaling is unsupported.
- Migrations are forward-only; back up before upgrading.
- Docker and Oracle Cloud deployment need operator verification of DNS, TLS,
  backup and restore; CI builds the image but does not deploy it.

## [1.0.0]

- Original local Windows app: YouTube playlists to tagged audio or video, live
  progress, filmstrip library, optional browser sign-in, JSON state.

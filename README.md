<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/assets/logo-dark.svg">
    <img src="apps/web/public/assets/logo-light.svg" alt="Snagly" width="280">
  </picture>
</p>

<p align="center">
  <strong>YouTube playlists → a tidy, tagged library.</strong><br>
  Run it on Windows, self-host it, or use the public instance hosted on Oracle Cloud.
</p>

<p align="center">
  <img alt="Node.js 22.13+" src="https://img.shields.io/badge/Node.js-22.13%2B-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="CI" src="https://github.com/whif-fler/Snagly/actions/workflows/ci.yml/badge.svg?branch=main">
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-1D1D1F">
  <img alt="Modes: local and cloud" src="https://img.shields.io/badge/modes-local%20%7C%20cloud-5E5CE6">
  <img alt="Hosted on Oracle Cloud" src="https://img.shields.io/badge/hosted-Oracle%20Cloud-C74634">
  <img alt="Storage: SQLite" src="https://img.shields.io/badge/storage-SQLite-003B57?logo=sqlite&logoColor=white">
</p>

<p align="center">
  <img src="docs/screenshot.png" alt="Snagly cloud interface showing the link composer and a library of downloaded playlists" width="880">
</p>

Snagly turns YouTube playlist and video links into properly named, tagged audio
files — or downloads them as MP4 video up to 4K. It keeps a searchable library
and saves finished files to your device.

There are two runtimes behind one interface:

- **Cloud mode** (`apps/server`) is a multi-user web application. Each browser
  gets an anonymous session, the server runs yt-dlp and FFmpeg, and finished
  files are stored temporarily for download. A public instance of Cloud mode is
  hosted on **Oracle Cloud**; you can also run your own with Docker Compose
  behind Cloudflare Tunnel.
- **Local mode** (`node server.js`) is the original single-user Windows
  application. It listens on `127.0.0.1`, processes media on your PC and writes
  directly into a folder you choose. It is a separate program you install and
  run yourself; the hosted website cannot browse or write to your computer.

Both runtimes share URL validation, naming, format and tag-sanitising rules from
`packages/core`. Local mode is guest-only for YouTube sign-in. Cloud mode is guest
by default; a cloud operator may optionally configure a server-side `cookies.txt`
to reduce YouTube bot checks. Snagly never reads cookies from your browser, and
Local mode never reads a `cookies.txt` file.

## Which setup do I want?

| If you want to…                        | Use               | Start here                                                                           |
| -------------------------------------- | ----------------- | ------------------------------------------------------------------------------------ |
| Try Snagly without installing anything | Hosted cloud      | Open the URL the project owner shared. Files expire after the retention window.      |
| Run your own server for a small group  | Self-hosted cloud | [Self-host with Docker](#self-host-the-cloud-app).                                   |
| Download on your own Windows PC        | Local mode        | [Run locally](#run-locally). Files go straight to a folder you choose.               |
| Change or audit the code               | Either runtime    | [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). |

Local mode is **not** available through the hosted website. It is a Windows
application that runs on the same machine as yt-dlp and FFmpeg.

## Features

**Downloading**

- Playlists and single videos, several links at a time
- Audio: MP3 320 kbps, MP3 V0 (VBR), FLAC, Opus, M4A/AAC, or best available
- Video: MP4 at 360p, 480p, 720p, 1080p, 1440p or 2160p (4K), or best quality,
  with quality ceilings so a 1080p source still downloads cleanly in a 4K batch
- Pick exactly which tracks to download — checkboxes, a range like `1-5, 8, 12`,
  per-playlist select-all, and a track filter
- Parallel downloads with global and per-user limits
- Pause, cancel, retry only failed tracks, and resume interrupted work after a
  restart
- Automatic cleanup after a configurable retention period

**Library**

- Every playlist becomes a folder named after the playlist title
- Tracks are numbered `01 - Title.mp3`; single videos keep `Title [id]`
- Cover art, title, artist and album embedded into each file
- Filmstrip library with MP3/Video labels, search, type/status filters and sorting
- Retry failed tracks, remove jobs, edit tags
- Export download history as CSV

**Delivery**

- **File System Access API** (Chromium): choose a folder once, override it for an
  individual download, then save finished files directly from the browser with a
  progress-aware fallback
- **Standard downloads** (all browsers): individual signed file URLs and a
  streaming ZIP of a whole job
- **Desktop-ready contract**: the same signed URLs and capability flags can back
  a future Electron shell (see [docs/DESKTOP-INTEGRATION.md](docs/DESKTOP-INTEGRATION.md))

**Operations**

- Single-origin deployment behind Cloudflare Tunnel
- SQLite with forward-only, versioned migrations
- Multi-stage Docker image, non-root user, read-only root filesystem, dropped
  capabilities, persistent volume, health check and graceful shutdown
- Structured JSON logs with request and error context
- Backup and restore scripts
- Unit, API, isolation, security-regression, cancellation, cleanup and mocked
  end-to-end tests

## Hosting, processing and storage

These are separate concerns, and the difference explains most of the behaviour
you see in the interface.

| Concern               | Hosted cloud (Oracle Cloud)                                    | Self-hosted cloud                     | Local mode                    |
| --------------------- | -------------------------------------------------------------- | ------------------------------------- | ----------------------------- |
| Who hosts the app     | The project owner's Oracle Cloud VM                            | You, on a Linux VM                    | You, on your Windows PC       |
| Who processes media   | The server's yt-dlp and FFmpeg                                 | Your server's yt-dlp and FFmpeg       | Your PC's yt-dlp and FFmpeg   |
| Where files are kept  | Server `/data`, deleted after expiry                           | Your server's `/data` volume          | The folder you choose         |
| Browser identity      | Anonymous `snagly_sid` session cookie                          | Anonymous `snagly_sid` session cookie | No cookie, no server session  |
| YouTube access        | Guest by default; operator may add a server-side `cookies.txt` | Same as hosted cloud                  | Guest-only                    |
| Saving to your device | Folder picker (Chromium), ZIP or individual files              | Same as hosted cloud                  | Direct write by the local app |

The hosted instance runs Cloud mode on Oracle Cloud with Docker Compose and a
Cloudflare Tunnel. It cannot access your local files or start Local mode on your
computer.

## Requirements

| Requirement | Local mode              | Cloud mode                                       |
| ----------- | ----------------------- | ------------------------------------------------ |
| Node.js     | 22.13+                  | 22.13+ (the container pins Node 24)              |
| OS          | Windows 10/11           | Linux (Docker Compose)                           |
| yt-dlp      | `setup-local.bat`       | pinned and checksum-verified in the image        |
| FFmpeg      | `setup-local.bat`       | installed into the image                         |
| Docker      | —                       | Docker Engine + Compose v2                       |
| Browser     | Chrome, Edge or Firefox | Any modern browser; folder saving needs Chromium |

Install the local tools on Windows by double-clicking **`setup-local.bat`**. It
downloads portable `yt-dlp`, FFmpeg and FFprobe into `tools/`, checks the
downloads against their published SHA-256 sums, and needs no admin rights or
`PATH` changes.

Or use the terminal:

```powershell
npm run setup:tools
```

System-wide `winget` installs still work if you prefer them.

## Run locally

Double-click `start.bat` (it offers to download the tools if they are missing), or
run:

```powershell
npm install
node server.js
```

Open <http://localhost:4173>. The local app uses `data/state.json` and the folder
you choose. It does not use SQLite, sessions or cookies.

See [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md) for the full setup and
[docs/USER-GUIDE.md](docs/USER-GUIDE.md) for the interface.

## Self-host the cloud app

```bash
cp .env.example .env
# Set SNAGLY_PUBLIC_ORIGIN, SNAGLY_ALLOWED_HOSTS and a generated secret.
openssl rand -base64 48

docker compose build
docker compose up -d
curl -fsS http://127.0.0.1:4174/healthz
```

The published host port is loopback-only. Put Cloudflare Tunnel in front of it:

```bash
# Add CLOUDFLARE_TUNNEL_TOKEN to .env, then:
docker compose --profile tunnel up -d
```

Full Oracle Cloud, DNS, backup, restore and rollback instructions are in
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Every setting is documented in
[docs/CONFIGURATION.md](docs/CONFIGURATION.md).

For local development without Docker:

```bash
npm install
npm run dev:web
# http://127.0.0.1:4174
```

Set `SNAGLY_MEDIA_ENGINE=mock` for deterministic downloads without yt-dlp or
FFmpeg. This is the engine used by the automated tests.

## Using Snagly

1. Paste one or more playlist or video links, one per line.
2. Choose **Audio** or **Video**, then pick a quality.
3. _Local mode:_ set **Save to**, or change it later in **Settings → Storage**.
   _Cloud mode:_ in Chromium, choose a save folder once; otherwise use the
   per-job ZIP or individual downloads.
4. Optionally open **Choose tracks** to preview the playlist and select a subset.
5. Press **Download**.
6. In cloud mode, finished files remain on the server for the retention period
   (24 hours by default). Save them to your device before they expire.

The full walkthrough, including library actions, settings and delivery, is in
[docs/USER-GUIDE.md](docs/USER-GUIDE.md).

## Documentation

| Document                                           | What it covers                                               |
| -------------------------------------------------- | ------------------------------------------------------------ |
| [Getting started](docs/GETTING-STARTED.md)         | Install Node, yt-dlp and FFmpeg, then run either runtime.    |
| [User guide](docs/USER-GUIDE.md)                   | Composer, track selection, library, settings and delivery.   |
| [Runtime modes](docs/RUNTIME-MODES.md)             | Local vs cloud, hosting vs processing, sessions and cookies. |
| [Configuration](docs/CONFIGURATION.md)             | Every environment variable, file and limit.                  |
| [Deployment](docs/DEPLOYMENT.md)                   | Oracle Cloud VM, Docker, Cloudflare Tunnel and operations.   |
| [Architecture](docs/ARCHITECTURE.md)               | Modules, data model, queue, isolation and delivery.          |
| [HTTP API](docs/API.md)                            | Versioned cloud API, capabilities, errors and events.        |
| [Testing](docs/TESTING.md)                         | Test suites, checks and manual smoke tests.                  |
| [Troubleshooting](docs/TROUBLESHOOTING.md)         | Common setup, network, download and deployment failures.     |
| [Security](SECURITY.md)                            | Threat model, controls, residual risks and reporting.        |
| [Privacy](PRIVACY.md)                              | What each runtime collects, stores and sends.                |
| [Contributing](CONTRIBUTING.md)                    | Setup, style, tests and review expectations.                 |
| [Changelog](CHANGELOG.md)                          | Released and unreleased changes.                             |
| [Desktop integration](docs/DESKTOP-INTEGRATION.md) | Future Electron contract; not implemented today.             |
| [Design notes](docs/DESIGN.md)                     | The visual language shared by both runtimes.                 |
| [Architecture decisions](docs/adr/)                | ADRs for sessions, storage, delivery and the scheduler.      |

## Configuration

All cloud settings come from environment variables. See
[`.env.example`](.env.example) for a copy-ready template and
[docs/CONFIGURATION.md](docs/CONFIGURATION.md) for defaults and constraints.

| Variable                                   | Purpose                                                   |
| ------------------------------------------ | --------------------------------------------------------- |
| `SNAGLY_PUBLIC_ORIGIN`                     | Public HTTPS origin, used for cookies and Origin checks   |
| `SNAGLY_ALLOWED_HOSTS`                     | Comma-separated accepted Host values                      |
| `SNAGLY_DOWNLOAD_SECRET`                   | HMAC key for expiring file/ZIP links                      |
| `SNAGLY_RETENTION_HOURS`                   | How long finished jobs and files are kept                 |
| `SNAGLY_COOKIES_FILE`                      | Optional server-side `cookies.txt` for YouTube bot checks |
| `SNAGLY_GLOBAL_CONCURRENCY`                | Total simultaneous downloads                              |
| `SNAGLY_USER_CONCURRENCY`                  | Simultaneous downloads per user                           |
| `SNAGLY_MAX_PLAYLIST_ENTRIES`              | Playlist preview cap                                      |
| `SNAGLY_MAX_FILE_MB` / `SNAGLY_MAX_JOB_MB` | File and archive size caps                                |
| `SNAGLY_MEDIA_ENGINE`                      | `real` (default) or `mock` for tests                      |
| `SNAGLY_TRUST_PROXY`                       | Trust `CF-Connecting-IP` / `X-Forwarded-For`              |
| `SNAGLY_SECURE_COOKIES`                    | Emit `Secure` cookies and HSTS                            |

## Architecture

```
Browser ──HTTPS/SSE──► apps/server ──► packages/library
                             │              │
                             │              ├── packages/download-engine
                             │              ├── packages/media
                             │              └── packages/storage ──► SQLite
                             │
                             └── packages/platform (process, signing, logs)

Local mode: server.js ──► engine.js ──► yt-dlp / FFmpeg
```

- `apps/server` — HTTP routing, sessions, CSRF, SSE, signed delivery, static UI.
- `apps/web/public` — shared vanilla interface, with capability-aware branches.
- `packages/core` — URL/thumbnail validation, sanitisation, format presets.
- `packages/config` — environment parsing and limits.
- `packages/contracts` — versioned API types and capability flags.
- `packages/storage` — SQLite migrations, repositories, per-user files, ZIP writer.
- `packages/download-engine` — yt-dlp/mock adapters, queue scheduler, recovery.
- `packages/media` — thumbnail proxy/cache and FFmpeg metadata rewriting.
- `packages/platform` — executable discovery, shell-free process runner, HMAC, logs.
- `server.js` / `engine.js` — the preserved local Windows application.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for data flow, schema and
isolation details, and [docs/API.md](docs/API.md) for the versioned HTTP API.

## Project layout

| Path                             | Purpose                                                                   |
| -------------------------------- | ------------------------------------------------------------------------- |
| `apps/server/`                   | Cloud entrypoint and HTTP layer                                           |
| `apps/web/public/`               | Shared static UI (local and cloud)                                        |
| `packages/`                      | Shared core, config, contracts, storage, media, engine, library, platform |
| `server.js`, `engine.js`, `lib/` | Original local application, preserved                                     |
| `tests/`                         | Cloud unit, API, isolation, security and end-to-end tests                 |
| `test/`                          | Original local-mode tests                                                 |
| `docs/`                          | Guides, architecture, API, deployment, ADRs and design notes              |
| `scripts/`                       | Syntax check, backup and restore                                          |
| `Dockerfile`, `compose.yaml`     | Production container and Compose stack                                    |

## Tests and tooling

```bash
npm test              # Node's built-in test runner, local + cloud suites
npm run test:coverage # text coverage report
npm run lint          # ESLint
npm run format:check  # Prettier
npm run typecheck     # TypeScript contract check
npm run check         # Syntax-check every JavaScript file
```

The suite uses a deterministic mock download adapter. It covers migrations,
session hashing/expiry, cross-user isolation, CSRF/Host/Origin/body limits, SSRF
rejection, signed-link tampering and expiry, global/per-user concurrency,
cancellation, timeouts, cleanup, ZIP structure and file delivery.

Real yt-dlp/FFmpeg downloads are not run in CI because they depend on YouTube and
network access. Run a manual smoke test against the real engine before a release.
See [docs/TESTING.md](docs/TESTING.md).

## Security and privacy

- Cloud mode uses anonymous, HttpOnly, SameSite=Lax session cookies with hashed
  tokens, CSRF tokens, Origin/Host checks, rate limits and strict security headers.
- Users are isolated by user ID in every query and every file path.
- Delivery URLs are HMAC-signed, scoped to one user/job/track and expire with the
  job. Server filesystem paths never appear in API responses.
- Snagly never reads cookies from your browser. Local mode never uses a
  `cookies.txt`. A cloud operator may opt in to a server-side `cookies.txt`; that
  file is a shared credential for the whole instance and must stay off Git.
- Native folder pickers, arbitrary server paths and local tag-edit-by-path
  endpoints are unavailable in cloud mode.
- Thumbnails are fetched only from an allow-list of YouTube image hosts, without
  redirects, with a size cap.
- The cloud app stores media on the server for the retention period. The server
  operator can access those files. Do not upload content you cannot legally store.

Report vulnerabilities using the process in [SECURITY.md](SECURITY.md). The data
policy is in [PRIVACY.md](PRIVACY.md) and in the app at `/privacy`.

## Known limitations

- Folder saving uses the File System Access API, so it is Chromium-only. Firefox
  and Safari use individual or ZIP downloads.
- The cloud app has no accounts or passwords; access is controlled by possession of
  the session cookie. Put it behind Cloudflare Access if you need authentication.
- Guest access can fail on age-restricted, private, members-only and bot-checked
  videos. A cloud operator can add a server-side `cookies.txt`, but that shares one
  YouTube identity across all users of the instance.
- SQLite and the in-process scheduler are intended for a single app instance. Do
  not scale the service horizontally.
- Migrations are forward-only. Back up the data volume before upgrading.
- The Docker image and Oracle Cloud deployment are documented and CI builds the
  image, but CI does not deploy it. Verify DNS, TLS, backup and restore on your
  own host before inviting users.

## Scope and disclaimer

Snagly is for media you own or have the rights to download. Downloading
copyrighted content may violate YouTube's Terms of Service and local copyright
law. The author takes no responsibility for how this tool is used. Cloud mode is
self-hosted software: you are the operator and are responsible for its users,
data, retention and legal compliance.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the
checks above, and keep the project small: vanilla HTML/CSS/JS, Node's standard
library, SQLite and a single container.

## License

[MIT](LICENSE). Built on [yt-dlp](https://github.com/yt-dlp/yt-dlp) and
[FFmpeg](https://ffmpeg.org/). Interface type is
[Inter](https://rsms.me/inter/).

# Getting started

Snagly has two runtimes. Pick the one that matches what you are trying to do.

| Goal                                        | Runtime           | Jump to                                   |
| ------------------------------------------- | ----------------- | ----------------------------------------- |
| Try the web app without installing anything | Hosted cloud      | [Use the hosted app](#use-the-hosted-app) |
| Download into a folder on this Windows PC   | Local mode        | [Run local mode](#run-local-mode)         |
| Run your own web instance for other people  | Self-hosted cloud | [Run cloud mode](#run-cloud-mode)         |
| Work on the code                            | Either            | [Development setup](#development-setup)   |

## Use the hosted app

A public instance of Cloud mode is hosted on Oracle Cloud. Open the URL provided
by the instance operator, paste a playlist or video link, choose a format and
press **Download**.

- No account or password is required. Your browser receives an anonymous session
  cookie that keeps your library separate from other visitors.
- The server downloads and stores the media. Save finished files to your device
  before the retention window ends (24 hours by default).
- The hosted site cannot access your computer, choose a folder on it, or run
  Local mode. Those controls belong to the separate Windows app.

If you are the operator and the public URL is not working, see
[Troubleshooting](TROUBLESHOOTING.md) and [Deployment](DEPLOYMENT.md).

## Run local mode

Local mode is the original single-user Windows application. It runs on your PC,
uses your own yt-dlp and FFmpeg, and writes files into a folder you choose.

### 1. Install Node.js

Install Node.js **22.13 or newer** from <https://nodejs.org/>. Verify it:

```powershell
node --version
npm --version
```

### 2. Install yt-dlp and FFmpeg

The easiest path is to skip this step: **`start.bat`** offers to download the tools
the first time they are missing. To download them up front, double-click
**`setup-local.bat`** in the Snagly folder.

Either way, `scripts/setup-local-tools.ps1` downloads the current `yt-dlp.exe`,
`ffmpeg.exe` and `ffprobe.exe` into `tools/`, verifies the downloads against their
published SHA-256 sums, and prints their versions. It needs no admin rights and
does not change `PATH`.

From a terminal:

```powershell
npm run setup:tools
```

That is about 135 MB on the first run. Run it again with `-Force` to refresh the
tools:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-local-tools.ps1 -Force
```

If you prefer system-wide installs, `winget` still works:

```powershell
winget install --id yt-dlp.yt-dlp -e
winget install --id yt-dlp.FFmpeg -e
```

Snagly looks in `tools/`, then `PATH`, then the winget package folder. It reports
missing tools in **Settings → Connections**.

### 3. Install and start Snagly

From the repository folder:

```powershell
npm install
node server.js
```

Or double-click `start.bat`.

Open <http://localhost:4173>. The local app:

- listens only on `127.0.0.1`;
- stores history and settings in `data/state.json`;
- writes downloads into the folder shown under **Save to**;
- sets no cookies and has no server-side session.

### 4. Download something

Paste a public YouTube playlist or video URL, choose **Audio** or **Video**, set
**Save to**, and press **Download**. The [User guide](USER-GUIDE.md) explains
track selection, the library and settings.

### Local mode requirements

| Item    | Requirement                                                |
| ------- | ---------------------------------------------------------- |
| Node.js | 22.13+                                                     |
| OS      | Windows 10 or 11                                           |
| Tools   | `setup-local.bat`, or yt-dlp/FFmpeg on `PATH`              |
| Browser | Any modern browser (Chrome, Edge or Firefox)               |
| Disk    | Enough space for the media you download plus `data/cache/` |

Local mode is guest-only. It does not read browser cookies or a `cookies.txt`
file. Age-restricted, private, members-only and bot-checked videos may fail.

## Run cloud mode

Cloud mode is a multi-user web application. It needs Linux, Docker Engine and
Compose v2. The container includes pinned yt-dlp and FFmpeg binaries.

```bash
cp .env.example .env
# Edit .env: set SNAGLY_PUBLIC_ORIGIN, SNAGLY_ALLOWED_HOSTS and
# SNAGLY_DOWNLOAD_SECRET (generate one with: openssl rand -base64 48)

docker compose build
docker compose up -d
curl -fsS http://127.0.0.1:4174/healthz
```

The service binds to `127.0.0.1:4174`. For a public site, put Cloudflare Tunnel
in front:

```bash
# Add CLOUDFLARE_TUNNEL_TOKEN to .env first.
docker compose --profile tunnel up -d
```

For the complete Oracle Cloud VM, DNS, TLS, backup, update and rollback
procedure, read [Deployment](DEPLOYMENT.md). For every environment variable, read
[Configuration](CONFIGURATION.md).

### Cloud mode at a glance

| Item      | Behaviour                                                          |
| --------- | ------------------------------------------------------------------ |
| Identity  | Anonymous `snagly_sid` cookie; no account or password              |
| Storage   | SQLite plus per-user files in the `/data` volume                   |
| Retention | Finished jobs and files expire after `SNAGLY_RETENTION_HOURS` (24) |
| Delivery  | Signed individual files, streaming ZIP, optional folder saving     |
| Isolation | Every query and file path is scoped to the session's user ID       |
| YouTube   | Guest by default; operator may set `SNAGLY_COOKIES_FILE`           |

## Development setup

Use the mock media engine for UI work and tests. It does not touch YouTube,
yt-dlp or FFmpeg.

```bash
npm install
npm run dev:web
# http://127.0.0.1:4174
```

The default cloud engine is `real`. To force the mock engine:

```powershell
$env:SNAGLY_MEDIA_ENGINE='mock'
$env:SNAGLY_DATA_DIR='./data/dev'
node apps/server/src/main.js
```

```bash
SNAGLY_MEDIA_ENGINE=mock SNAGLY_DATA_DIR=./data/dev node apps/server/src/main.js
```

Run the same checks as CI:

```bash
npm run check
npm run lint
npm run typecheck
npm run format:check
npm test
```

See [Testing](TESTING.md) and [Contributing](../CONTRIBUTING.md).

## Where to go next

- [Runtime modes](RUNTIME-MODES.md) — what runs where, and what the cookies mean.
- [User guide](USER-GUIDE.md) — the interface and library.
- [Configuration](CONFIGURATION.md) — ports, limits, secrets and optional cookies.
- [Troubleshooting](TROUBLESHOOTING.md) — when something does not work.

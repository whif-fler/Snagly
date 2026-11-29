# Configuration

Cloud mode reads configuration from environment variables. Local mode has a much
smaller set. Invalid integers, an invalid public origin, or a short download
secret make startup fail loudly rather than running with a partial configuration.

Copy the template before editing:

```bash
cp .env.example .env
chmod 600 .env
```

`.env` is gitignored. Never commit it, and never paste its secrets into an issue,
chat or screenshot.

## Core runtime

| Variable               | Default                     | Notes                                                         |
| ---------------------- | --------------------------- | ------------------------------------------------------------- |
| `SNAGLY_MODE`          | `cloud`                     | Capability flags; `local` is for tests/development only.      |
| `SNAGLY_HOST`          | `127.0.0.1`                 | Compose sets `0.0.0.0` inside the container.                  |
| `SNAGLY_PORT` / `PORT` | `4174`                      | Integer `1..65535`.                                           |
| `SNAGLY_DATA_DIR`      | `./data/cloud`              | Absolute or relative; resolved to an absolute path.           |
| `SNAGLY_WEB_DIR`       | `apps/web/public`           | Static UI directory.                                          |
| `SNAGLY_PUBLIC_ORIGIN` | empty                       | Public origin such as `https://snagly.example.com`, no path.  |
| `SNAGLY_ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]` | Comma-separated Host values. The public origin host is added. |

`SNAGLY_PUBLIC_ORIGIN` is used for Host/Origin checks, secure-cookie defaults and
absolute Open Graph URLs. It must be an origin, not a URL with a path.

## Network and cookies

| Variable                 | Default                         | Notes                                                         |
| ------------------------ | ------------------------------- | ------------------------------------------------------------- |
| `SNAGLY_TRUST_PROXY`     | `true`                          | Trust `CF-Connecting-IP` / `X-Forwarded-For` for client IPs.  |
| `SNAGLY_SECURE_COOKIES`  | `true` when the origin is HTTPS | Adds `Secure` to cookies and HSTS.                            |
| `SNAGLY_DOWNLOAD_SECRET` | empty                           | HMAC key for file/ZIP links. If empty, a secret is generated. |
| `SNAGLY_MAX_SSE`         | `3`                             | SSE connections per user (`1..20`).                           |
| `SNAGLY_MAX_BODY_BYTES`  | `65536`                         | JSON request body cap (`1024..1048576`).                      |

If `SNAGLY_DOWNLOAD_SECRET` is empty, Snagly creates `<data>/.download-secret`
with a random value. Changing the secret invalidates outstanding download links;
it does not invalidate sessions.

Set `SNAGLY_TRUST_PROXY=false` if the app is exposed directly without a trusted
proxy. Otherwise a client could spoof `CF-Connecting-IP` and evade IP rate limits.

## Storage and retention

| Variable                        | Default | Range      | Notes                                            |
| ------------------------------- | ------- | ---------- | ------------------------------------------------ |
| `SNAGLY_RETENTION_HOURS`        | `24`    | `1..720`   | Lifetime of finished jobs and files.             |
| `SNAGLY_SESSION_TTL_DAYS`       | `30`    | `1..365`   | Anonymous session lifetime.                      |
| `SNAGLY_CLEANUP_MINUTES`        | `10`    | `1..1440`  | Interval for expiry cleanup and session pruning. |
| `SNAGLY_THUMB_CACHE_MB`         | `256`   | `16..4096` | On-disk thumbnail cache size.                    |
| `SNAGLY_PREVIEW_CACHE_MINUTES`  | `15`    | `1..240`   | In-memory preview cache TTL.                     |
| `SNAGLY_PREVIEW_CACHE_ENTRIES`  | `500`   | `50..5000` | Preview cache entries.                           |
| `SNAGLY_DOWNLOAD_TOKEN_MINUTES` | `10`    | `1..120`   | Signed download link lifetime.                   |

Files live under:

```
<data>/snagly.sqlite              SQLite database
<data>/.download-secret           generated signing secret (if not set)
<data>/users/<userId>/<jobId>/    per-user media
<data>/cache/thumbs/              thumbnail cache
```

Back up the whole data volume, not just the database.

## Concurrency and limits

| Variable                      | Default | Range       | Notes                                   |
| ----------------------------- | ------- | ----------- | --------------------------------------- |
| `SNAGLY_GLOBAL_CONCURRENCY`   | `4`     | `1..32`     | Total simultaneous media jobs.          |
| `SNAGLY_USER_CONCURRENCY`     | `2`     | `1..16`     | Simultaneous jobs per user.             |
| `SNAGLY_MAX_LINKS`            | `20`    | `1..100`    | Links per create/preview request.       |
| `SNAGLY_MAX_PLAYLIST_ENTRIES` | `500`   | `1..5000`   | Entries returned by a playlist preview. |
| `SNAGLY_MAX_TRACKS_PER_JOB`   | `500`   | `1..5000`   | Tracks in one job.                      |
| `SNAGLY_MAX_JOBS_PER_USER`    | `100`   | `1..1000`   | Stored jobs per user.                   |
| `SNAGLY_MAX_QUEUED_TRACKS`    | `300`   | `1..5000`   | Queued tracks per user.                 |
| `SNAGLY_MAX_FILE_MB`          | `4096`  | `1..65536`  | Individual file cap.                    |
| `SNAGLY_MAX_JOB_MB`           | `8192`  | `1..131072` | Job/archive cap.                        |
| `SNAGLY_MAX_JOB_MINUTES`      | `30`    | `1..240`    | Per-track worker timeout.               |

Keep `SNAGLY_USER_CONCURRENCY` at or below the global limit. Raise limits only
after checking CPU, disk and bandwidth.

## Media engine and tools

| Variable                             | Default            | Notes                                                      |
| ------------------------------------ | ------------------ | ---------------------------------------------------------- |
| `SNAGLY_MEDIA_ENGINE`                | `real`             | `mock` runs deterministic downloads without yt-dlp/FFmpeg. |
| `SNAGLY_MOCK_STEP_MS`                | `25`               | Mock progress step (`0..5000`).                            |
| `SNAGLY_TOOLS_DIR`                   | `<repo>/tools`     | Portable Local mode tools downloaded by `setup-local.bat`. |
| `SNAGLY_YTDLP_PATH` / `YTDLP_PATH`   | discovered         | Explicit yt-dlp binary.                                    |
| `SNAGLY_FFMPEG_PATH` / `FFMPEG_PATH` | discovered         | Explicit FFmpeg binary.                                    |
| `SNAGLY_JS_RUNTIME_PATH`             | `process.execPath` | JS runtime passed to yt-dlp for YouTube challenges.        |
| `SNAGLY_COOKIES_FILE`                | empty              | Optional Netscape `cookies.txt`; see below.                |
| `SNAGLY_LOG_LEVEL`                   | `info`             | `debug`, `info`, `warn`, `error`.                          |

Snagly resolves yt-dlp, FFmpeg and FFprobe in this order: explicit path, the
`tools/` folder (including `bin/` and `ffmpeg/bin/`), `PATH`, then the per-user
winget package folder. The Docker image sets the tool paths, engine and data
directory explicitly. You normally only override them for development or a custom
image.

## YouTube cookies

`SNAGLY_COOKIES_FILE` is an **optional cloud-only** setting. It points at a
Netscape-format `cookies.txt` exported from a signed-in YouTube account. It exists
because YouTube often challenges datacenter IPs with “Sign in to confirm you're not
a bot”.

It is **not** a browser feature:

- Local mode never reads a `cookies.txt`.
- The browser never uploads cookies or a Google account.
- The file is configured by the operator and shared by every user of that
  instance.

Example with the provided Compose mount:

```dotenv
# .env
SNAGLY_COOKIES_FILE=/run/secrets/cookies.txt
```

```bash
mkdir -p secrets
# Put the exported Netscape cookies.txt at secrets/cookies.txt
sudo chown 1000:1000 secrets/cookies.txt
chmod 600 secrets/cookies.txt
docker compose up -d
```

`compose.yaml` mounts `./secrets` at `/run/secrets`. The mount is read-write
because yt-dlp refreshes cookies in place; a read-only file makes yt-dlp exit with
a permission error.

Operational notes:

- The file is a live login credential. Never commit it, copy it into an image, or
  attach it to an issue.
- Cookies expire. Re-export when previews start failing again.
- All users share that YouTube identity and its recommendations/history.
- If the account is banned or challenged, every user of the instance is affected.
- Removing `SNAGLY_COOKIES_FILE` and recreating the container returns the instance
  to guest access.

## Compose-only settings

These are read by `compose.yaml`, not by the Node process directly.

| Variable                  | Default      | Notes                                           |
| ------------------------- | ------------ | ----------------------------------------------- |
| `SNAGLY_HOST_PORT`        | `4174`       | Host loopback port mapped to container `4174`.  |
| `SNAGLY_MEM_LIMIT`        | `1g`         | Container memory limit.                         |
| `SNAGLY_CPUS`             | `1.5`        | Container CPU limit.                            |
| `SNAGLY_TMP_SIZE`         | `512m`       | tmpfs size for `/tmp` (needs `exec`).           |
| `SNAGLY_VERSION`          | `2.0.0`      | Local image tag.                                |
| `YTDLP_VERSION`           | `2026.11.23` | Pinned yt-dlp release downloaded at build time. |
| `CLOUDFLARE_TUNNEL_TOKEN` | empty        | Required only for `--profile tunnel`.           |

## Local mode settings

Local mode is configured by files and a few environment variables, not by
`.env`.

| Variable          | Default  | Notes                                  |
| ----------------- | -------- | -------------------------------------- |
| `REEL_PORT`       | `4173`   | Local HTTP port.                       |
| `SNAGLY_DATA_DIR` | `./data` | Where `state.json` and the cache live. |
| `SNAGLY_DEBUG`    | unset    | Enables extra local debug output.      |

The save folder is stored in `data/state.json` and can be changed in
**Settings → Storage** or with **Save to** in the composer.

## Checking a configuration

```bash
# Start with your environment and watch for validation errors:
docker compose up -d
docker compose logs --tail=100 snagly

# Confirm the public host and database:
curl -fsS https://snagly.example.com/healthz
docker compose exec snagly ls -la /data
```

If an integer is out of range, startup fails with a message naming the variable
and its accepted range. For runtime failures, see [Troubleshooting](TROUBLESHOOTING.md).

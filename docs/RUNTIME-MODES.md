# Runtime modes

Snagly has two runtimes, and Cloud mode can be deployed in more than one place.
This document separates the pieces that are easy to confuse: who hosts the app,
who processes the media, where files are stored, and which cookies are involved.

## The short version

| Question                         | Local mode            | Cloud mode                                                      |
| -------------------------------- | --------------------- | --------------------------------------------------------------- |
| Where does the app run?          | Your Windows PC       | A Linux server or container                                     |
| Where does yt-dlp/FFmpeg run?    | Your PC               | The server                                                      |
| Where are files kept?            | The folder you choose | The server's `/data` volume, until expiry                       |
| Is there a server session?       | No                    | Yes, an anonymous `snagly_sid` session                          |
| Does the browser send cookies?   | No                    | Yes, the session cookie                                         |
| Does yt-dlp use YouTube cookies? | No, guest-only        | No by default; the operator may add a server-side `cookies.txt` |
| Who can read stored files?       | You                   | The server operator                                             |
| Who can use it?                  | One person on that PC | Anyone who can reach the site (unless fronted by an auth proxy) |

The public web app is a **Cloud mode** instance hosted on Oracle Cloud. It is not
a remote control for Local mode: it cannot see your computer, choose a folder on
it, or start a download there.

## Local mode

Local mode is the original Snagly application.

```
Browser (localhost) ──► server.js ──► engine.js ──► yt-dlp / FFmpeg
                                │
                                └──► data/state.json
                                └──► your chosen save folder
```

- It binds to `127.0.0.1` (port 4173 by default). Do not expose it to a network.
- It keeps history and settings in `data/state.json` and cached metadata and
  thumbnails in `data/cache/`.
- It writes media directly into the folder shown under **Save to**.
- It sets no cookies and has no server-side session.
- It is guest-only: it does not read browser cookies or a `cookies.txt` file.
- There is no retention timer. Files remain until you delete them; history remains
  until you clear it or delete `data/`.

Local mode shares URL validation, naming, format and tag-sanitising rules with
Cloud mode through `packages/core`, but it does not use SQLite, sessions or signed
delivery URLs.

## Cloud mode

Cloud mode is a single-origin web application.

```
Browser ──HTTPS/SSE──► apps/server ──► packages/library
                            │              ├── download-engine ──► yt-dlp / FFmpeg
                            │              ├── media
                            │              └── storage ──► SQLite + /data/users
                            └── sessions, CSRF, signed delivery, static UI
```

- The Compose stack publishes `127.0.0.1:4174`; inside the container the app
  listens on `0.0.0.0:4174`. A Cloudflare Tunnel or reverse proxy provides public
  TLS.
- Every browser gets an anonymous user and session. There are no accounts,
  passwords, email addresses or OAuth flows.
- Jobs, settings and ownership live in SQLite. Media lives under
  `<data>/users/<userId>/<jobId>/`.
- Finished jobs and files expire after `SNAGLY_RETENTION_HOURS` (24 by default).
- Delivery uses HMAC-signed, expiring URLs, or a session cookie plus an ownership
  check. Server paths never appear in API responses.
- The operator can read the database, media, logs and backups.

### Hosted vs self-hosted

“Cloud mode” describes the software, not one particular server.

| Deployment        | Who runs it   | Who processes media | Where files live               |
| ----------------- | ------------- | ------------------- | ------------------------------ |
| Hosted instance   | Project owner | Oracle Cloud VM     | Oracle Cloud VM, until expiry  |
| Self-hosted cloud | You           | Your Linux VM       | Your VM's `snagly-data` volume |
| Local mode        | You           | Your Windows PC     | Your chosen folder             |

A hosted instance is convenient, but it is still somebody else's server. If you
are not the operator, ask them about access, retention and backups. If you need
control, self-host with [Deployment](DEPLOYMENT.md) or use Local mode.

## Hosting, processing and storage

These are independent choices in Cloud mode:

- **Hosting** is the machine and network that serve the HTML, API and SSE stream.
- **Processing** is where yt-dlp downloads and where FFmpeg converts and tags.
- **Storage** is where the finished media waits for you to save it.

In the current design all three are the same server. This keeps the security model
simple: one origin, one filesystem boundary, one retention policy. A future
desktop shell could process locally while using cloud delivery, but that is a
design contract, not an implemented feature. See
[Desktop integration](DESKTOP-INTEGRATION.md).

## Cookies, sessions and YouTube access

There are two completely different kinds of cookie in this project.

### 1. The browser session cookie

Cloud mode sets one cookie named `snagly_sid`.

- It contains a random session token, not personal information.
- It is `HttpOnly`, `SameSite=Lax`, and `Secure` when HTTPS is configured.
- The database stores only a SHA-256 hash of the token.
- It separates your library from other visitors. Clearing site data starts a new,
  empty library.
- It is not a YouTube cookie and grants no Google access.

Local mode sets no cookies.

### 2. YouTube cookies (`cookies.txt`)

YouTube sometimes answers datacenter IPs with “Sign in to confirm you're not a
bot”. Cloud operators can optionally point `SNAGLY_COOKIES_FILE` at a
Netscape-format `cookies.txt` exported from a signed-in YouTube account.

- This is **off by default**.
- It is configured on the server, never uploaded by a browser user.
- The file is a live login credential. It must be writable by the container user
  because yt-dlp refreshes tokens, and it must never be committed or shared.
- Every user of that instance then downloads through the same YouTube identity.
  Treat that as a shared trust boundary, not as per-user sign-in.
- Local mode has no equivalent option and remains guest-only.

Snagly never reads your browser's cookie store, never asks for a Google password,
and never uses Google OAuth. See [Configuration](CONFIGURATION.md#youtube-cookies)
for the exact setting.

## Guest access limits

Public videos work without a YouTube account. These may fail in either mode:

- age-restricted videos;
- private videos;
- members-only videos;
- videos behind a bot check or CAPTCHA;
- region-locked videos;
- videos YouTube rate-limits from the server's IP.

Snagly reports the failure instead of silently falling back to a signed-in session.
A cloud operator can add a server-side cookie file to reduce bot checks, but that
does not grant rights to private or restricted content.

## Retention and deletion

### Local mode

| Data                | Lifetime                                        |
| ------------------- | ----------------------------------------------- |
| Downloaded media    | Until you delete it                             |
| `data/state.json`   | Until you clear the library or delete `data/`   |
| `data/cache/`       | Until **Clear cache** or deletion               |
| Browser preferences | Until you clear site data for the local address |

### Cloud mode

| Data                    | Lifetime                                               |
| ----------------------- | ------------------------------------------------------ |
| Finished jobs and files | `SNAGLY_RETENTION_HOURS` (24 by default), then cleanup |
| Sessions                | `SNAGLY_SESSION_TTL_DAYS` (30 by default)              |
| Removed jobs            | Deleted immediately when you use **Remove**            |
| Backups                 | Until the operator rotates them                        |

Cleanup skips jobs with active workers or in-flight deliveries. The operator can
delete the whole data volume; that is irreversible.

## Privacy boundary

- Local mode sends requests only to YouTube/Google for links you paste and to
  YouTube image hosts for thumbnails. Nothing goes to the developer.
- Hosted Cloud mode adds the hosting provider and Cloudflare to the network path.
  The operator can read stored metadata and media.
- Self-hosted Cloud mode keeps the server and storage boundary under your control.
- Neither runtime contains advertising scripts.

Read [Privacy](../PRIVACY.md) for the full data tables and [Security](../SECURITY.md)
for the threat model.

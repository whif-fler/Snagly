# Troubleshooting

Start with the runtime you are using. If a command fails, include the exact error
and the relevant log lines when asking for help.

## Local mode

### “Node.js is not installed” or the version is too old

Install Node.js 22.13 or newer. Check:

```powershell
node --version
```

If `node` is not recognised, reopen the terminal after installing, or add Node's
install folder to `PATH`.

### yt-dlp or FFmpeg is missing

Double-click **`setup-local.bat`** in the Snagly folder. It downloads portable
`yt-dlp.exe`, `ffmpeg.exe` and `ffprobe.exe` into `tools/`, verifies the
downloads against their published checksums, and prints the versions. It needs no
admin rights and does not change `PATH`.

From a terminal:

```powershell
npm run setup:tools
```

If you prefer system-wide installs, `winget` still works:

```powershell
winget install --id yt-dlp.yt-dlp -e
winget install --id yt-dlp.FFmpeg -e
```

Reopen the terminal after a `winget` install, then verify both:

```powershell
yt-dlp --version
ffmpeg -version
```

In the app, open **Settings → Connections** and press **Check again**. Snagly looks
in `tools/`, then `PATH`, then the winget package folder. It also checks FFprobe;
it normally ships with FFmpeg.

### The app does not start, or the port is in use

Local mode uses `127.0.0.1:4173` by default. If another process owns the port:

```powershell
netstat -ano | findstr :4173
```

Close the conflicting process. To use another port:

```powershell
$env:REEL_PORT='4180'
node server.js
```

Then open `http://localhost:4180`.

### The save folder is rejected

Use an absolute Windows path (`C:\Users\you\Music`). Avoid paths on a disconnected
network drive, inside a protected system folder, or inside the Snagly `data/`
directory. The folder is created if it does not exist.

### A download fails immediately

Common messages and what they mean:

| Message / symptom                     | Likely cause                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------- |
| “Sign in to confirm you're not a bot” | YouTube challenged your IP. Update yt-dlp; Local mode cannot use a `cookies.txt`. |
| “Private video”, “members-only”       | The video is not publicly available.                                              |
| “Video unavailable”                   | Removed, region-locked or malformed link.                                         |
| “Unsupported URL”                     | Not a YouTube link, or a link type Snagly does not accept.                        |
| FFmpeg conversion error               | Missing/old FFmpeg, corrupt download, or unsupported codec.                       |
| Disk full                             | Free space in the save folder and in `data/cache/`.                               |

Update yt-dlp regularly. YouTube changes its challenge and signature handling
frequently.

### The library shows a job but the file is gone

If you moved or deleted the file outside Snagly, the library entry remains. Remove
the entry, or download the item again. In Local mode, **Remove** asks whether the
files should stay on disk.

### History export contains my username

That is expected in Local mode: the CSV includes full file paths. Review it before
sharing. Cloud exports contain filenames and job IDs instead.

## Cloud mode

### The container is unhealthy

```bash
docker compose ps
docker compose logs --tail=200 snagly
docker compose exec snagly ls -la /data
```

Common causes:

- an invalid integer or malformed `SNAGLY_PUBLIC_ORIGIN` in `.env`;
- `/data` not writable by uid 1000;
- the host port already in use;
- the process was killed by the memory limit.

Fix the setting and recreate the container:

```bash
docker compose up -d
```

### `Host not allowed` (HTTP 421)

`SNAGLY_ALLOWED_HOSTS` or `SNAGLY_PUBLIC_ORIGIN` does not match the hostname in
the browser's address bar. Both should use the public hostname without a path:

```dotenv
SNAGLY_PUBLIC_ORIGIN=https://snagly.example.com
SNAGLY_ALLOWED_HOSTS=snagly.example.com
```

Recreate the container after editing `.env`.

### Cloudflare returns 502 or 1033

The tunnel cannot reach `snagly:4174`.

```bash
docker compose ps
docker compose logs --tail=100 cloudflared
```

Confirm the tunnel's public hostname service is `http://snagly:4174`, the
`snagly` container is healthy, and both services are on the same Compose network.

### The session resets on every request

`SNAGLY_SECURE_COOKIES=true` requires HTTPS. If you are testing over plain HTTP on
a remote host, use an SSH tunnel or a local origin. Set it to `false` only for
local testing.

Also check that `SNAGLY_PUBLIC_ORIGIN` matches the scheme and host the browser
actually uses.

### “Sign in to confirm you're not a bot”

The server's IP is being challenged. Options, in order:

1. Update the pinned `YTDLP_VERSION` and rebuild.
2. Try a different egress IP or host region.
3. Configure the optional `SNAGLY_COOKIES_FILE` as described in
   [Configuration](CONFIGURATION.md#youtube-cookies).

A server-side cookie file is a shared login credential. Understand the trade-off
before adding one, and never commit it.

### Downloads work but saving does nothing in Firefox or Safari

Folder saving uses the File System Access API, which is Chromium-only. Use Chrome
or Edge for folder saving, or use **Download ZIP** / individual file downloads in
any browser.

### The “Reconnect” button appears after a browser restart

Browsers revoke folder permission when they restart or when the handle is old.
Press **Reconnect** and grant access again. If the handle is gone, choose the
folder again. Existing files are not deleted.

### A playlist save says “Name is not allowed”

Snagly cleans folder and file names before writing. If the browser still rejects
a playlist folder, it saves the tracks directly into the folder you chose rather
than failing the whole playlist. Update to the current version if you still see
this error. If it persists, choose a simple local folder such as
`C:\Users\you\Music` and try again.

### A signed download link returns 403 or 410

- `403`: the token is for a different job/track, was tampered with, or the signing
  secret changed.
- `410`: the job expired or its files were removed.

Download the file again while the job is still in the retention window.

### Disk fills up

```bash
docker compose exec snagly du -sh /data/*
docker compose exec snagly du -sh /data/users/*
```

Lower `SNAGLY_RETENTION_HOURS`, reduce `SNAGLY_MAX_FILE_MB` or
`SNAGLY_MAX_JOB_MB`, and check for failed jobs with partial files. Cleanup skips
active jobs by design.

### The container restarts during a job

Interrupted tracks are queued again on startup. Check for OOM kills:

```bash
docker compose logs --tail=200 snagly
```

Raise `SNAGLY_MEM_LIMIT` or lower concurrency.

### How do I revoke every session?

```bash
docker compose exec snagly node -e "
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync('/data/snagly.sqlite');
  db.exec('DELETE FROM sessions');
  db.close();
  console.log('all sessions revoked');
"
```

This logs everyone out but keeps jobs and media.

### Backups and restore

See [Deployment](DEPLOYMENT.md#9-backups). A restore replaces all cloud data.

## Getting more detail

- Local mode: set `SNAGLY_DEBUG=1` before `node server.js`.
- Cloud mode: set `SNAGLY_LOG_LEVEL=debug`, recreate the container, then read
  `docker compose logs --tail=200 snagly`.
- Health check: `curl -fsS http://127.0.0.1:4174/healthz` from the host, or the
  public URL through the tunnel.

Remove secrets, cookies, signed URLs and personal media before sharing logs.

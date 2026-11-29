# User guide

This guide describes the interface shared by Local mode and Cloud mode. Where a
control exists in only one runtime, it says so.

## Start a download

1. **Paste links.** Put one playlist or video URL per line in the **Links**
   box. YouTube watch, playlist, `youtu.be` and YouTube Music links are accepted.
   The cloud default allows 20 links per request; playlists are capped separately.
2. **Choose a format.** Use the **MP3 / Video** switch in the composer.
3. **Pick a quality** under **Options**:
   - Audio: MP3 320 kbps, MP3 V0 (VBR), FLAC, Opus, M4A/AAC, or best available.
   - Video: 2160p (4K), 1440p, 1080p, 720p, 480p, 360p, or best quality. A
     lower-resolution source downloads at its own resolution instead of failing.
4. **Set the destination.**
   - **Local mode:** type or browse to a Windows folder. New downloads are written
     there directly.
   - **Cloud mode:** in Chromium, optionally choose a browser folder for automatic
     saving. You can also skip this and save each job from the library later.
5. **Press Download.**

The **Choose tracks** disclosure previews the links before anything downloads.
Use it when you want only part of a playlist.

## Choose tracks

**Choose tracks** fetches playlist metadata and shows a checkbox for each entry.

- Toggle individual tracks.
- Use **Select by number** for a range such as `1-5, 8, 12`.
- Use the filter box to narrow a long playlist.
- Use the per-playlist select-all checkbox for multi-link batches.
- Press **Download** in the selection panel to start only the checked tracks.

Previews need network access and count against the instance's playlist cap. If
YouTube blocks the request, Snagly explains the failure instead of silently
downloading a different set of tracks.

## Watch progress

The activity card shows a waveform, the current track, and a stage rail:

```
Queued → Fetching info → Downloading → Converting & tagging → Ready
```

- **Pause** stops starting new tracks. Running tracks are allowed to finish.
- **Cancel all** aborts running workers and cancels queued tracks.
- A failed track keeps its error message and can be retried from the library.
- Interrupted work is recovered when the server restarts: tracks that were
  running are queued again, subject to the attempt limit.

Cloud mode processes several tracks in parallel, bounded by the global and
per-user concurrency settings. Local mode uses its own worker count.

## Library

Each playlist becomes one library item. Its tracks are stored inside a folder
named after the playlist.

### Filters and sorting

Use the search box, the status filter and the sort menu:

| Filter             | Shows                                               |
| ------------------ | --------------------------------------------------- |
| All                | Every job                                           |
| MP3 only           | Audio downloads                                     |
| Video only         | Video downloads                                     |
| Finished           | Jobs with no remaining work                         |
| Ready to save      | Cloud jobs whose files are still on the server      |
| Saved to device    | Cloud jobs this browser has marked as saved         |
| Expired            | Cloud jobs whose server copies have been deleted    |
| Partially finished | Jobs with a mix of done and failed/cancelled tracks |
| Failed             | Jobs with failures                                  |
| Cancelled          | Jobs you cancelled                                  |
| Queued or running  | Active work                                         |

Sort by newest, oldest, name, or track count.

### Item actions

Open a library item to see its tracks and per-track actions. Depending on the
runtime and job state you can:

- retry failed or cancelled tracks;
- edit title, artist and album tags on a completed file;
- save individual files or the whole job as a ZIP (cloud);
- remove a job, optionally deleting its files;
- reveal the folder in Explorer (local);
- inspect an error or warning from the download.

### Selection mode

**Library actions → Select downloads** lets you select several items or every
visible item.

- **Remove** deletes the library entry. In Local mode you choose whether the files
  stay on disk. In Cloud mode it deletes the server copy.
- **Delete files** is available in Local mode and removes the media files as well
  as the entry.
- **Done** leaves selection mode.

### History export

**Library actions → Export history** creates a CSV of completed tracks in this
browser. In Local mode it includes full file paths, which can reveal your Windows
username and folder layout. In Cloud mode it contains filenames and job IDs.
Review the file before sharing it.

### Clear and delete

- **Clear library** removes library entries. Read the confirmation carefully: in
  Local mode it asks whether to delete files too.
- **Delete all downloads** (Local mode) removes the downloads Snagly tracks,
  optionally including files on disk.
- **Clear preview cache** forgets cached playlist metadata; it does not delete
  media.

These actions cannot be undone. Cloud copies also disappear automatically when
their retention window ends.

## Settings

Settings save as you change them. The available tabs depend on the runtime.

### General

- **Theme:** Light, Dark or System.
- **Finish notifications:** a browser notification when a batch finishes in the
  background. The browser must grant notification permission.

### Downloads

- Default format for new downloads.
- What to do with a duplicate link: always ask, or skip it.

Quality remains a per-download choice because sources offer different formats.

### Storage

Cloud mode:

- Choose separate audio and video folders using the File System Access API
  (Chromium only). A finished download's tile can also use a different folder
  without changing the defaults.
- **Save automatically** copies new finished tracks into the matching folder.
- **Reconnect** restores permission after a browser restart.
- **Forget** removes the stored folder handle.
- **Server copies** shows the retention window. Save files before they expire.

Local mode:

- Shows and changes the save folder. The folder is created if needed.
- Changing it affects new downloads; existing files stay where they are.

Browsers without folder access can still use ZIP and individual downloads from
the library.

### Connections (Local mode)

The Connections tab is shown in Local mode. Cloud mode hides it because there are
no local tools or server paths to inspect.

- **Download tools:** shows whether yt-dlp, FFmpeg and FFprobe were found, with a
  **Check again** button.
- **This session:** shows the runtime and where downloads run.

In Cloud mode, YouTube access details appear in the access notice and on the
Privacy page. A cloud operator may configure a server-side `cookies.txt`, but the
browser never supplies cookies or a Google account.

If YouTube rejects a preview or download, the interface shows an access notice.
Age-restricted, private, members-only and bot-checked videos may require a
server-side cookie file configured by the operator, or may remain unavailable.

### Privacy

- Where processing happens (this computer or the server).
- The server retention window in Cloud mode.
- That YouTube sign-in is not used by this browser.
- A button to forget saved-file markers. This only resets the “saved to device”
  labels; it does not delete files.
- A link to the full privacy policy at `/privacy`.

## Delivery in Cloud mode

Cloud mode never exposes a server path. Finished files are delivered in one of
three ways:

1. **Folder saving.** In Chromium, choose a folder once. Snagly streams each
   signed file URL into a new file and records the track as saved in this
   browser. Auto-save repeats this for new tracks.
2. **Individual downloads.** Each completed track has a signed, expiring URL.
   Your browser or download manager can fetch it directly.
3. **ZIP archive.** Download a whole job as a streaming ZIP.

The “saved to device” marker is stored in this browser's `localStorage`. It is not
a server-side claim, and it does not follow you to another browser or device.

Signed URLs are bearer capabilities. Anyone who has one can use it until it
expires, so do not post them publicly.

## Delivery in Local mode

The local server writes files directly into the save folder:

```
<save folder>/<Playlist title>/01 - Track title.mp3
```

Single videos keep a `Title [video-id]` name. Cover art, title, artist and album
are embedded during processing.

**Open folder** reveals the destination in Explorer. The browser is a client for
the local server; folder access stays on the same machine.

## Related reading

- [Runtime modes](RUNTIME-MODES.md) — why Cloud and Local behave differently.
- [Troubleshooting](TROUBLESHOOTING.md) — failed downloads, missing tools, cookies.
- [Privacy](../PRIVACY.md) — what is stored and for how long.

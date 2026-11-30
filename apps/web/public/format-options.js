'use strict';

// Quality-menu constants and the helpers that trim those menus to what the
// pasted links actually offer. app.js calls them after probes finish.

let sourceAudio = null;

const VIDEO_LADDER = [2160, 1440, 1080, 720, 480, 360];
const VIDEO_LABELS = {
  2160: '4K MP4 (2160p)',
  1440: '1440p MP4',
  1080: '1080p MP4',
  720: '720p MP4',
  480: '480p MP4',
  360: '360p MP4'
};

// What each audio preset actually asks the encoder for. FLAC is lossless, so
// any lossy source is below it by definition.
const AUDIO_TARGET_KBPS = { mp3: 320, mp3v0: 245, m4a: 256, opus: 160, flac: Infinity, best: 0 };

function updateAudioHint() {
  if (!sourceAudio) {
    ui.audioQualityHint.textContent = 'Quality follows the source';
    ui.audioQualityHint.removeAttribute('title');
    return;
  }
  const target = AUDIO_TARGET_KBPS[ui.formatSelect.value] ?? 0;
  ui.audioQualityHint.textContent =
    target > sourceAudio.kbps
      ? `Source is ${sourceAudio.codec} ${sourceAudio.kbps} kbps. Higher bitrates only make larger files.`
      : `Source audio: ${sourceAudio.codec} ${sourceAudio.kbps} kbps`;
  ui.audioQualityHint.title =
    sourceAudio.kbps < 320
      ? 'This is the source ceiling. Higher bitrates are upsampled, not more detailed.'
      : 'This is the best audio these links offer.';
}

// Trim the quality menus to what the pasted links actually offer.
function applySourceFormats(sources) {
  const probes = (sources || []).map((s) => s.formats).filter(Boolean);
  if (!probes.length) {
    ui.videoQualityHint.textContent = 'Video + audio, source quality';
    sourceAudio = null;
    updateAudioHint();
    return;
  }

  // Video is a ceiling, so every rung up to the tallest source is usable.
  const maxHeight = Math.max(...probes.map((p) => p.maxHeight || 0));
  const heights = VIDEO_LADDER.filter((h) => h <= maxHeight);
  if (heights.length) {
    const current = Number(String(ui.videoFormatSelect.value || '').replace('p', ''));
    const fallback = heights.includes(1080) ? 1080 : heights.find((h) => h < 1080) || heights[0];
    const keep = heights.includes(current) ? current : fallback;
    ui.videoFormatSelect.innerHTML = heights
      .map((h) => `<option value="${h}p">${VIDEO_LABELS[h]}</option>`)
      .join('');
    ui.videoFormatSelect.value = `${keep}p`;
    ui.videoFormatSelect._syncMenu?.();
  } else if (maxHeight > 0) {
    // 240p and below: no ladder rung fits, so name the real ceiling instead
    // of leaving the full menu on screen.
    ui.videoFormatSelect.innerHTML = `<option value="source">Source quality (${maxHeight}p)</option>`;
    ui.videoFormatSelect.value = 'source';
    ui.videoFormatSelect._syncMenu?.();
  }
  ui.videoQualityHint.textContent = heights.length
    ? `Video + audio, up to ${maxHeight >= 2160 ? '4K' : `${maxHeight}p`}`
    : maxHeight > 0
      ? `Video + audio, source quality (${maxHeight}p)`
      : 'Video + audio, source quality';

  const audio = probes.map((p) => p.audio).filter((a) => a && a.kbps);
  const bestAudio = audio.sort((a, b) => b.kbps - a.kbps)[0];
  const bestOption = ui.formatSelect.querySelector('option[value="best"]');
  if (bestOption) {
    bestOption.textContent = bestAudio
      ? `Best available (${bestAudio.codec} ${bestAudio.kbps} kbps)`
      : 'Best available (original)';
    ui.formatSelect._syncMenu?.();
  }
  sourceAudio = bestAudio || null;
  updateAudioHint();
}

function resetSourceFormats() {
  ui.videoQualityHint.textContent = 'Video + audio, source quality';
  sourceAudio = null;
  updateAudioHint();
  // Rebuild from the cached lists synchronously. Fetching here let a slow
  // response overwrite the trimmed list a completed probe had just applied.
  if (videoFormatList) renderVideoFormatList(videoFormatList);
  else loadVideoFormats();
  if (audioFormatList) renderAudioFormatList(audioFormatList);
  else loadFormats();
}

window.updateAudioHint = updateAudioHint;
window.applySourceFormats = applySourceFormats;
window.resetSourceFormats = resetSourceFormats;
window.SnaglyFormatOptions = { VIDEO_LADDER, VIDEO_LABELS, AUDIO_TARGET_KBPS };

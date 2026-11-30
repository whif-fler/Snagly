# syntax=docker/dockerfile:1.7
# Multi-stage image: no build tools or npm caches in the runtime layer.
FROM node:24-bookworm-slim AS deps

WORKDIR /app
ENV NODE_ENV=production

# Copy only workspace manifests first so dependency installation is cacheable.
COPY package.json package-lock.json ./
COPY apps/server/package.json apps/server/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/core/package.json packages/core/package.json
COPY packages/download-engine/package.json packages/download-engine/package.json
COPY packages/library/package.json packages/library/package.json
COPY packages/media/package.json packages/media/package.json
COPY packages/platform/package.json packages/platform/package.json
COPY packages/storage/package.json packages/storage/package.json

# There are no runtime npm dependencies today; this keeps the lockfile honest
# and installs workspace links if any are added later.
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

FROM node:24-bookworm-slim AS runtime

# yt-dlp is installed as a pinned Python package instead of the PyInstaller
# binary. The binary re-extracts ~50 MB into a temporary directory on every
# launch, which slowed parallel downloads and previously exhausted /tmp. The
# separate yt-dlp-ejs package supplies the YouTube JS challenge code, so no
# component is fetched from GitHub while a download is running.
ARG YTDLP_VERSION=2026.11.23
ARG YTDLP_EJS_VERSION=0.8.0

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates ffmpeg tini python3 python3-venv \
  && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/ytdlp \
  && /opt/ytdlp/bin/pip install --no-cache-dir --disable-pip-version-check \
    "yt-dlp==${YTDLP_VERSION}" "yt-dlp-ejs==${YTDLP_EJS_VERSION}" \
  && /opt/ytdlp/bin/yt-dlp --version \
  && /opt/ytdlp/bin/python -c "import yt_dlp, yt_dlp_ejs"

COPY --from=deps /app/node_modules ./node_modules

WORKDIR /app
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages

# Fingerprint the web assets so a deploy can never pair a fresh index.html
# with a stale cached app.js/styles.css. Only the hashed names are cached.
RUN set -eu; \
  cd /app/apps/web/public; \
  JS_HASH=$(sha256sum app.js | cut -c1-12); \
  CSS_HASH=$(sha256sum styles.css | cut -c1-12); \
  mv app.js "app.${JS_HASH}.js"; \
  mv styles.css "styles.${CSS_HASH}.css"; \
  for page in index.html privacy.html; do \
    sed -i "s|href=\"/styles.css\"|href=\"/styles.${CSS_HASH}.css\"|; s|src=\"/app.js\"|src=\"/app.${JS_HASH}.js\"|" "$page"; \
    grep -q "styles.${CSS_HASH}.css" "$page"; \
  done; \
  grep -q "app.${JS_HASH}.js" index.html; \
  ! grep -q 'href="/styles.css"' privacy.html

ENV NODE_ENV=production \
  SNAGLY_MODE=cloud \
  SNAGLY_HOST=0.0.0.0 \
  SNAGLY_PORT=4174 \
  SNAGLY_DATA_DIR=/data \
  SNAGLY_WEB_DIR=/app/apps/web/public \
  SNAGLY_MEDIA_ENGINE=real \
  SNAGLY_YTDLP_PATH=/opt/ytdlp/bin/yt-dlp \
  SNAGLY_FFMPEG_PATH=/usr/bin/ffmpeg \
  HOME=/tmp

# Keep the venv first so `yt-dlp` and `python3` resolve inside the container.
ENV PATH="/opt/ytdlp/bin:${PATH}"

RUN mkdir -p /data \
  && chown -R node:node /data /app

USER node

EXPOSE 4174
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4174/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "apps/server/src/main.js"]

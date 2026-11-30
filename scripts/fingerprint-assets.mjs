'use strict';

/**
 * Fingerprints every script and stylesheet that the HTML pages reference by a
 * plain name. Run inside the Docker image build: each file is renamed to
 * <name>.<hash>.<ext> and every reference is rewritten, so a deploy can never
 * pair fresh HTML with a stale cached asset. The server marks hashed names as
 * immutable for a year and keeps HTML revalidating.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const webDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'apps', 'web', 'public');
const pages = ['index.html', 'privacy.html'];

const REF_RE = /(src|href)="\/([A-Za-z0-9_-]+\.(?:js|css))"/g;
const HASHED_RE = /\.[0-9a-f]{12}\.(?:js|css)$/;

const files = pages.map((name) => path.join(webDir, name)).filter((file) => fs.existsSync(file));
if (!files.length) throw new Error('fingerprint: no HTML pages found');

// Collect asset name -> pages that reference it, before anything is renamed.
const assets = new Map();
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(REF_RE)) {
    const name = match[2];
    if (HASHED_RE.test(name)) continue;
    if (!assets.has(name)) assets.set(name, new Set());
    assets.get(name).add(file);
  }
}

for (const [name, referencing] of assets) {
  const source = path.join(webDir, name);
  if (!fs.existsSync(source)) {
    throw new Error(`fingerprint: ${name} is referenced but missing from ${webDir}`);
  }
  const hash = crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex').slice(0, 12);
  const hashed = name.replace(/(\.(?:js|css))$/, `.${hash}$1`);
  fs.renameSync(source, path.join(webDir, hashed));
  for (const file of referencing) {
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes(`/${name}"`)) {
      throw new Error(`fingerprint: ${file} lost its reference to /${name}`);
    }
    fs.writeFileSync(file, html.split(`/${name}"`).join(`/${hashed}"`));
  }
  console.log(`${name} -> ${hashed}`);
}

// A plain-name reference left behind would be cached for only an hour and can
// go stale against the hashed files, so the build must fail on one.
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const leftover = [...html.matchAll(REF_RE)]
    .map((match) => match[2])
    .filter((name) => !HASHED_RE.test(name));
  if (leftover.length) {
    throw new Error(`fingerprint: unhashed refs remain in ${path.basename(file)}: ${leftover.join(', ')}`);
  }
}

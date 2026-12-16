import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { VitePWA } from 'vite-plugin-pwa';
import '../vite.config.ts';
import { verifyOfflineBuild } from './verifyOfflineBuild.mjs';

// Capture the options passed by the real config without generating a service worker.
vi.mock('vite-plugin-pwa', () => ({ VitePWA: vi.fn(() => []) }));

const entry = 'assets/index-abc12345.js';
const lazy = 'assets/town-abc12345.js';
const css = 'assets/index-abc12345.css';
const files = {
  'index.html': `<script type="module" src="./${entry}"></script>
    <script src="./registerSW.js"></script><link rel="stylesheet" href="./${css}">`,
  'registerSW.js': readFileSync('public/registerSW.js', 'utf8'),
  'manifest.webmanifest': '{}',
  'data/v1/sa-pack.json': '{}',
  [entry]: 'export default 1;',
  [lazy]: 'export default 2;',
  [css]: 'body{}',
};
const manifest = Object.entries(files).map(([url, data]) => ({
  url, revision: url.startsWith('assets/') ? null : createHash('md5').update(data).digest('hex'),
}));

let dir: string;
function worker(entries = manifest) {
  // The audit must parse the generated call without executing worker code.
  writeFileSync(join(dir, 'sw.js'), `throw Error('do not run'); w.precacheAndRoute(${JSON.stringify(entries)}, {});`);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vocab-offline-'));
  mkdirSync(join(dir, 'assets'));
  mkdirSync(join(dir, 'data/v1'), { recursive: true });
  for (const [file, data] of Object.entries(files)) writeFileSync(join(dir, file), data);
  worker();
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

it('accepts a complete shell and identical repeated manifest entries', async () => {
  worker([...manifest, manifest[0]]);
  expect(await verifyOfflineBuild(dir)).toMatchObject({ entry, urls: manifest.length });
});

it.each(Object.keys(files))('rejects an omitted precache URL for %s', async path => {
  worker(manifest.filter(row => row.url !== path));
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(path);
});

it('detects a stale revision even if the URL has not changed', async () => {
  writeFileSync(join(dir, 'data/v1/sa-pack.json'), '{"new":true}');
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/revision.*sa-pack/);
});

it('rejects conflicting revisions and invalid paths', async () => {
  worker([...manifest, { ...manifest[0], revision: 'different' }]);
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/conflict/i);
  worker([...manifest, { url: '../elsewhere', revision: null }]);
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/path/i);
});

it('rejects an old entry referenced by the new HTML even with a fresh HTML revision', async () => {
  const page = files['index.html'].replace(entry, 'assets/index-old12345.js');
  writeFileSync(join(dir, 'index.html'), page);
  worker(manifest.map(row => row.url === 'index.html'
    ? { ...row, revision: createHash('md5').update(page).digest('hex') } : row));
  await expect(verifyOfflineBuild(dir)).rejects.toThrow('index-old12345.js');
});

it('rejects replacing the custom progress-safe updater with a generated stub', async () => {
  const stub = 'navigator.serviceWorker.register("./sw.js");';
  writeFileSync(join(dir, 'registerSW.js'), stub);
  worker(manifest.map(row => row.url === 'registerSW.js'
    ? { ...row, revision: createHash('md5').update(stub).digest('hex') } : row));
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/registerSW.js/);
});

it('rejects a missing lazy chunk and a changed worker format', async () => {
  rmSync(join(dir, lazy));
  await expect(verifyOfflineBuild(dir)).rejects.toThrow('town-abc12345.js');
  writeFileSync(join(dir, 'sw.js'), 'w.precacheAndRoute(buildEntries());');
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/precacheAndRoute/);
});

it('enforces the same per-file limit as the Workbox build at both sides of the boundary', async () => {
  expect(VitePWA).toHaveBeenCalledOnce();
  const limit = vi.mocked(VitePWA).mock.calls[0][0]?.workbox?.maximumFileSizeToCacheInBytes ?? 0;
  expect(limit).toBe(13 * 1024 * 1024);
  truncateSync(join(dir, entry), limit);
  await expect(verifyOfflineBuild(dir)).resolves.toMatchObject({ headroomBytes: 0 });
  truncateSync(join(dir, entry), limit + 1);
  await expect(verifyOfflineBuild(dir)).rejects.toThrow(/exceeds 13 MiB/);
});

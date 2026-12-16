import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Window } from 'happy-dom';
import ts from 'typescript';

// Inspect the generated Workbox call as syntax, never by evaluating the worker.
function precacheEntries(worker) {
  const source = ts.createSourceFile('sw.js', worker, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const calls = [];
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
        && node.expression.name.text === 'precacheAndRoute') calls.push(node);
    ts.forEachChild(node, visit);
  }
  visit(source);
  const entries = calls[0]?.arguments[0];
  if (source.parseDiagnostics.length || calls.length !== 1 || !entries || !ts.isArrayLiteralExpression(entries)) {
    throw new Error('Expected one precacheAndRoute call with a literal manifest');
  }

  const urls = new Map();
  for (const row of entries.elements) {
    if (!ts.isObjectLiteralExpression(row)) throw new Error('Invalid precache entry');
    const fields = new Map();
    for (const prop of row.properties) {
      if (!ts.isPropertyAssignment(prop) || !prop.name.text || fields.has(prop.name.text)) {
        throw new Error('Invalid precache property');
      }
      fields.set(prop.name.text, prop.initializer);
    }
    const key = fields.get('url');
    const rev = fields.get('revision');
    if (!key || !ts.isStringLiteral(key) || !rev || !(ts.isStringLiteral(rev) || rev.kind === ts.SyntaxKind.NullKeyword)) {
      throw new Error('Expected literal precache URL and revision');
    }
    const url = key.text;
    if (!/^[\w./-]+$/.test(url) || url.split('/').some(part => !part || part === '.' || part === '..')) {
      throw new Error('Invalid precache path: ' + url);
    }
    const revision = ts.isStringLiteral(rev) ? rev.text : null;
    if (urls.has(url) && urls.get(url) !== revision) throw new Error('Conflicting revisions: ' + url);
    urls.set(url, revision);
  }
  return urls;
}

export async function verifyOfflineBuild(dir = 'dist') {
  const read = file => readFileSync(join(dir, file));
  const urls = precacheEntries(read('sw.js').toString());
  const requireCached = path => {
    if (!urls.has(path)) throw new Error('Not precached: ' + path);
  };
  for (const path of ['index.html', 'registerSW.js', 'manifest.webmanifest', 'data/v1/sa-pack.json']) {
    requireCached(path);
  }
  for (const [path, revision] of urls) {
    if (revision === null) {
      if (!/^assets\/.+-[\w-]{8,}\.\w+$/.test(path) || !statSync(join(dir, path)).isFile()) {
        throw new Error('Expected fingerprinted asset: ' + path);
      }
    } else if (createHash('md5').update(read(path)).digest('hex') !== revision) {
      // Match Workbox's cache invalidation key for stable URLs.
      throw new Error('Stale precache revision: ' + path);
    }
  }
  if (!read('registerSW.js').equals(readFileSync('public/registerSW.js'))) {
    throw new Error('Built registerSW.js differs from the custom updater');
  }

  // A lazy chunk may not be mentioned by index.html but must still be available offline.
  const budget = 13 * 1024 * 1024;
  for (const name of readdirSync(join(dir, 'assets'))) {
    if (!/\.(js|css)$/.test(name)) continue;
    const path = 'assets/' + name;
    requireCached(path);
    if (statSync(join(dir, path)).size > budget) throw new Error('Offline file exceeds 13 MiB: ' + path);
  }

  const window = new Window({ settings: {
    disableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true,
  } });
  try {
    const doc = new window.DOMParser().parseFromString(read('index.html').toString(), 'text/html');
    const modules = doc.querySelectorAll('script[type="module"][src]');
    if (modules.length !== 1 || !doc.querySelector('script[src="./registerSW.js"]')) {
      throw new Error('Expected one module entry and the stable registerSW.js');
    }
    const entry = modules[0].getAttribute('src').replace(/^\.\//, '');
    if (!/^assets\/.+\.js$/.test(entry)) throw new Error('Invalid module entry: ' + entry);
    requireCached(entry);
    const styles = doc.querySelectorAll('link[rel="stylesheet"][href]');
    if (!styles.length) throw new Error('Missing shell stylesheet');
    for (const link of styles) {
      requireCached(link.getAttribute('href').replace(/^\.\//, ''));
    }
    const entryBytes = statSync(join(dir, entry)).size;
    return { urls: urls.size, entry, entryBytes, headroomBytes: budget - entryBytes };
  } finally {
    await window.happyDOM.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(await verifyOfflineBuild(process.argv[2]));
}

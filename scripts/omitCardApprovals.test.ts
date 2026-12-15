import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'vite';
import { expect, it } from 'vitest';
import { omitCardApprovals } from './omitCardApprovals.ts';

const directory = resolve('src/features/vocabulary');
const read = (file: string) => readFileSync(resolve(directory, file), 'utf8');

it('keeps every registry row and all fields except top-level approval', () => {
  const plugin = omitCardApprovals();
  const files = readdirSync(directory).filter(file => file.endsWith('Cards.json'));
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    const original = read(file);
    const cards = JSON.parse(original);
    const id = resolve(directory, file).replaceAll('\\', '/');
    const projected = JSON.parse(plugin.transform(original, id)!.code);
    for (const card of cards) delete card.approval;
    expect(projected).toEqual(cards);
  }
});

it('only transforms card arrays at the vocabulary root during builds', () => {
  const plugin = omitCardApprovals();
  expect(plugin.apply).toBe('build');
  const input = '[{"approval":{"reply":"private"},"nested":{"approval":1}},{"other":true}]';
  const id = resolve(directory, 'sampleCards.json');
  expect(JSON.parse(plugin.transform(input, id)!.code)).toEqual([
    { nested: { approval: 1 } }, { other: true },
  ]);
  for (const other of [
    id + '?url', id + '?raw', resolve(directory, 'other.json'),
    resolve(directory, 'nested/sampleCards.json'), resolve('docs/sampleCards.json'),
    resolve('other/src/features/vocabulary/sampleCards.json'),
  ]) expect(plugin.transform(input, other)).toBeUndefined();
  expect(() => plugin.transform('{}', id)).toThrow();
  expect(() => plugin.transform('[null]', id)).toThrow();
});

it('removes evidence before Vite compiles JSON and preserves the source for audits', async () => {
  const file = 'decemberPrimaryD194Cards.json';
  const source = read(file);
  const result = await build({
    configFile: false, publicDir: false, logLevel: 'silent',
    plugins: [omitCardApprovals()],
    build: {
      write: false,
      lib: { entry: resolve(directory, file), formats: ['es'] },
    },
  });
  const built = Array.isArray(result) ? result[0] : result;
  if (!('output' in built)) throw new Error('Expected build output');
  const entry = built.output.find(chunk => chunk.type === 'chunk' && chunk.isEntry);
  if (entry?.type !== 'chunk') throw new Error('Missing registry entry');
  const code = entry.code;
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  const compiled = (await import(/* @vite-ignore */ url)).default;
  const original = JSON.parse(source);
  expect(original[0].approval).toHaveProperty('reply');
  for (const card of original) delete card.approval;
  expect(compiled).toEqual(original);
  expect(read(file)).toBe(source);
});

// Use real Vite output, including a lazy import, without creating source files.
function compileRegistry(name: string, lazy: boolean, rows: unknown[]) {
  const entry = resolve(directory, 'probe.ts').replaceAll('\\', '/');
  const data = resolve(directory, name).replaceAll('\\', '/');
  return build({
    configFile: false, publicDir: false, logLevel: 'silent',
    plugins: [omitCardApprovals(), {
      name: 'fixture-registry', enforce: 'pre',
      resolveId(id) {
        const path = id.replaceAll('\\', '/');
        if (path === entry || path === data) return path;
      },
      load(id) {
        if (id === data) return JSON.stringify(rows);
        if (id === entry) return lazy
          ? `export const load = () => import(${JSON.stringify(data)})`
          : `export { default } from ${JSON.stringify(data)}`;
      },
    }],
    build: { write: false, lib: { entry, formats: ['es'] } },
  });
}

it('rejects card evidence in a renamed registry or lazy subdirectory import', async () => {
  const rows = [{ approval: { pairApproved: true, reply: 'synthetic' } }];
  await expect(compileRegistry('renamed.json', false, rows)).rejects.toThrow(/pairApproved/);
  await expect(compileRegistry('nested/newCards.json', true, rows)).rejects.toThrow(/pairApproved/);
});

it('detects large serialized payloads but permits unrelated curriculum metadata', async () => {
  const rows = [{ approval: { pairApproved: false, reply: 'x'.repeat(15000) } }];
  await expect(compileRegistry('renamed.json', false, rows)).rejects.toThrow(/pairApproved/);
  await expect(compileRegistry('curriculum.json', true, [
    { approval: { approvalSource: 'source', reviewId: 'R1' }, word: 'pairApproved' },
  ])).resolves.toBeDefined();
});

import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

const script = readFileSync('public/registerSW.js', 'utf8');
function deferredUpdate() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}
async function setup(controlled = true, offline = false, initialCheck?: Promise<void>) {
  const swEvents: Record<string, () => void> = {};
  const windowEvents: Record<string, () => void> = {};
  const elements: { textContent?: string; onclick?: () => void; children: unknown[] }[] = [];
  const reload = vi.fn();
  const update = offline ? vi.fn().mockRejectedValue(new Error('offline')) : vi.fn().mockResolvedValue(undefined);
  if (initialCheck) update.mockReturnValueOnce(initialCheck);
  const register = vi.fn().mockResolvedValue({ update });
  runInNewContext(script, {
    navigator: { serviceWorker: { controller: controlled ? {} : null, register, addEventListener: (event: string, fn: () => void) => { swEvents[event] = fn; } } },
    document: {
      body: { append: vi.fn() }, addEventListener: vi.fn(),
      createTextNode: (text: string) => text,
      createElement: () => {
        const element = { children: [] as unknown[], style: {}, setAttribute: vi.fn(), remove: vi.fn(),
          replaceChildren(...children: unknown[]) { this.children = children; },
          append(child: unknown) { this.children.push(child); } };
        elements.push(element); return element;
      },
    },
    window: { addEventListener: (event: string, fn: () => void) => { windowEvents[event] = fn; } },
    location: { reload }, Date,
  });
  await new Promise(resolve => setTimeout(resolve, 0));
  return { swEvents, windowEvents, elements, reload, register, update };
}
it('offers reload after an existing installation updates, without interrupting an answer', async () => {
  const app = await setup();
  expect(app.register).toHaveBeenCalledWith('./sw.js', { scope: './', updateViaCache: 'none' });
  app.swEvents.controllerchange();
  expect(app.reload).not.toHaveBeenCalled();
  const button = app.elements.find(element => element.textContent === '更新版本');
  expect(button).toBeDefined();
  button!.onclick!();
  expect(app.reload).toHaveBeenCalledOnce();
});
it('does not prompt a first-time installation to reload', async () => {
  const app = await setup(false);
  app.swEvents.controllerchange();
  expect(app.elements).toHaveLength(0);
});
it('reports a manual offline check without reloading or touching stored progress', async () => {
  const app = await setup(true, true);
  app.windowEvents['vocab-check-update']();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(app.elements[0].children[0]).toContain('暫時無法取得更新');
  expect(app.reload).not.toHaveBeenCalled();
});

it('reports a manual request during a background check without starting another one', async () => {
  const pending = deferredUpdate();
  const app = await setup(true, false, pending.promise);
  app.windowEvents['vocab-check-update']();
  app.windowEvents['vocab-check-update']();
  expect(app.update).toHaveBeenCalledOnce();
  expect(app.elements[0].children[0]).toContain('正在檢查更新');
  pending.resolve();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(app.elements[0].children[0]).toContain('目前沒有待更新版本');
  expect(app.reload).not.toHaveBeenCalled();
});

it('reports a failed shared check and allows a new manual attempt', async () => {
  const pending = deferredUpdate();
  const app = await setup(true, false, pending.promise);
  app.windowEvents['vocab-check-update']();
  pending.reject(new Error('offline'));
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(app.elements[0].children[0]).toContain('暫時無法取得更新');
  app.windowEvents['vocab-check-update']();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(app.update).toHaveBeenCalledTimes(2);
  expect(app.elements[0].children[0]).toContain('目前沒有待更新版本');
  expect(app.reload).not.toHaveBeenCalled();
});

it('keeps the ready notice when a manual check fails after a controller change', async () => {
  const app = await setup();
  const pending = deferredUpdate();
  app.update.mockReturnValueOnce(pending.promise);
  app.windowEvents['vocab-check-update']();
  app.swEvents.controllerchange();
  pending.reject(new Error('late failure'));
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(app.elements[0].children[0]).toContain('新版已備妥');
  expect(app.reload).not.toHaveBeenCalled();
});

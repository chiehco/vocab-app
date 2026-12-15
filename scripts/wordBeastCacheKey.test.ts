import { afterEach, expect, it, vi } from 'vitest';
import { WORD_BEAST_IMAGE_CACHE } from '../src/features/wordbeast/prefetchTodayImages';
import { wordBeastCacheKey } from './wordBeastCacheKey.ts';

const path = 'https://example.test/vocab-app/wordbeast/s/W000001.webp';
const image = (query = '') => new Request(path + query);
const read = (request: Request) => wordBeastCacheKey({ mode: 'read', request });
function stored(...requests: Request[]) {
  const keys = vi.fn(async () => requests);
  const open = vi.fn(async () => ({ keys }));
  vi.stubGlobal('caches', { open });
  return { open, keys };
}
afterEach(() => vi.unstubAllGlobals());

it('uses the exact cached revision even when an older copy was stored first', async () => {
  const request = image('?v=current');
  const { open, keys } = stored(image('?v=old'), request, image('?v=another'));
  expect((await read(request)).url).toBe(request.url);
  expect(open).toHaveBeenCalledWith(WORD_BEAST_IMAGE_CACHE);
  expect(keys).toHaveBeenCalledWith(request, { ignoreSearch: true });
});

it('falls back to the last stored revision when offline after an update', async () => {
  const latest = image('?v=second');
  stored(image('?v=first'), latest);
  expect((await read(image('?v=third'))).url).toBe(latest.url);
  expect((await read(image())).url).toBe(latest.url);
  stored(image());
  expect((await read(image('?v=third'))).url).toBe(path);
});

it('does not borrow entries that differ by more than the version', async () => {
  const large = image('?size=large&v=one');
  stored(large, image('?v=two&size=small'));
  expect((await read(image('?v=three&size=large'))).url).toBe(large.url);
  const plain = image('?v=three');
  expect(await read(plain)).toBe(plain);
});

it('preserves the original network key for unseen images and writes', async () => {
  const { keys } = stored();
  const request = image('?v=new');
  expect(await read(request)).toBe(request);
  expect(await wordBeastCacheKey({ mode: 'write', request })).toBe(request);
  expect(keys).toHaveBeenCalledOnce();
});

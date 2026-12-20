import { afterEach, describe, expect, it, vi } from "vitest";
import { withStartupTimeout } from "./startup";

afterEach(() => vi.useRealTimers());

describe("startup timeout", () => {
  it("returns a completed startup task", async () => {
    await expect(withStartupTimeout(Promise.resolve("ready"), 10)).resolves.toBe("ready");
  });

  it("reports browsers whose storage never responds", async () => {
    vi.useFakeTimers();
    const result = expect(withStartupTimeout(new Promise(() => undefined), 10))
      .rejects.toThrow("改用 Chrome 或 Safari");
    await vi.advanceTimersByTimeAsync(10);
    await result;
  });
});

it("lets a slow installation finish after the download deadline", async () => {
  vi.useFakeTimers();
  const ready = withStartupTimeout(begin => new Promise<string>(resolve => {
    setTimeout(begin, 8);
    setTimeout(() => resolve("ready"), 18);
  }), 10, 15);
  await vi.advanceTimersByTimeAsync(18);
  await expect(ready).resolves.toBe("ready");
  expect(vi.getTimerCount()).toBe(0);
});

it("limits a stuck installation even when a fallback starts again", async () => {
  vi.useFakeTimers();
  const work = withStartupTimeout(begin => new Promise(() => {
    begin();
    setTimeout(begin, 9);
  }), 5, 10);
  const failed = expect(work).rejects.toThrow("字典安裝逾時");
  await vi.advanceTimersByTimeAsync(10);
  await failed;
  expect(vi.getTimerCount()).toBe(0);
});

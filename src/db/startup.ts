// Only a validated dictionary earns a separate installation window. A stalled
// download still times out normally, and retries cannot keep extending the timer.
export async function withStartupTimeout<T>(
  task: Promise<T> | ((beginInstall: () => void) => Promise<T>),
  timeoutMs = 10_000,
  installMs = 90_000,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let installing = false;
  let fail!: (error: Error) => void;
  const timeout = new Promise<never>((_, reject) => { fail = reject; });
  timer = setTimeout(() => {
    fail(new Error("資料載入逾時。請檢查網路後重試，或改用 Chrome 或 Safari 開啟。"));
  }, timeoutMs);
  function beginInstall() {
    if (timer === undefined || installing) return;
    installing = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fail(new Error("字典安裝逾時。請確認裝置有可用儲存空間，再重新嘗試。"));
    }, installMs);
  }
  try {
    const work = typeof task === "function" ? task(beginInstall) : task;
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
    timer = undefined;
  }
}

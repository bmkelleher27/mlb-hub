type Entry<T> = { value: T; expiresAt: number };

const store = new Map<string, Entry<unknown>>();
const pending = new Map<string, Promise<unknown>>();

/**
 * Fetches `fn()` at most once per `ttlMs` per key, and collapses concurrent
 * callers for the same key into a single in-flight request. Keeps us from
 * hammering statsapi.mlb.com when many browser tabs poll the same endpoint.
 */
export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = store.get(key) as Entry<T> | undefined;
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  const inFlight = pending.get(key) as Promise<T> | undefined;
  if (inFlight) return inFlight;

  const promise = fn()
    .then((value) => {
      store.set(key, { value, expiresAt: Date.now() + ttlMs });
      return value;
    })
    .finally(() => {
      pending.delete(key);
    });

  pending.set(key, promise);
  return promise;
}

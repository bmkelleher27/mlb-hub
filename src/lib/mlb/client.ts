import { cached } from "@/lib/cache";

const BASE = "https://statsapi.mlb.com";

export class MlbApiError extends Error {
  constructor(
    public status: number,
    public path: string,
  ) {
    super(`MLB API ${status} for ${path}`);
  }
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new MlbApiError(res.status, path);
  return res.json() as Promise<T>;
}

/** GET a statsapi.mlb.com path, cached in-process for `ttlMs`. */
export function mlbGet<T>(path: string, ttlMs: number): Promise<T> {
  return cached(path, ttlMs, () => fetchJson<T>(path));
}

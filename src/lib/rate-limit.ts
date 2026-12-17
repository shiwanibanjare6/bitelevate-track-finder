type Entry = { count: number; resetAt: number };
const windows = new Map<string, Entry>();

/** Process-local throttle; serverless instances each maintain their own counters. */
export function rateLimit(key: string, maxRequests: number, windowMs: number, now = Date.now()) {
  for (const [entryKey, entry] of windows) if (entry.resetAt <= now) windows.delete(entryKey);
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) return false;
  current.count += 1;
  return true;
}

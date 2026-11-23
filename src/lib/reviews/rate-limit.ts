interface LimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimitGlobal {
  mangaefReviewLimits?: Map<string, LimitBucket>;
}

const globalForLimits = globalThis as typeof globalThis & RateLimitGlobal;
const buckets = globalForLimits.mangaefReviewLimits ?? new Map<string, LimitBucket>();
globalForLimits.mangaefReviewLimits = buckets;
const allowedScopes = new Set([
  "public-review-read",
  "public-review-submit",
  "admin-login",
]);
const MAX_BUCKETS = allowedScopes.size;

/**
 * Limitador em memória por tipo de ação e processo. Não usa cabeçalhos IP encaminhados:
 * o contrato do proxy não garante que sejam confiáveis, e scope é sempre constante no código.
 */
export function allowRateLimitedAction(
  scope: string,
  limit: number,
  windowMs: number,
): boolean {
  if (
    !allowedScopes.has(scope) ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    !Number.isSafeInteger(windowMs) ||
    windowMs < 1
  ) {
    return false;
  }

  const now = Date.now();
  const current = buckets.get(scope);
  if (current && current.resetAt > now) {
    if (current.count >= limit) return false;
    current.count += 1;
    return true;
  }

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (!buckets.has(scope) && buckets.size >= MAX_BUCKETS) return false;

  buckets.set(scope, { count: 1, resetAt: now + windowMs });
  return true;
}

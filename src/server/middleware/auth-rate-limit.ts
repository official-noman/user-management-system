const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_MAX_ATTEMPTS = 5;

export const TOO_MANY_ATTEMPTS_MSG = 'Too many login attempts. Please try again later.';

const parsePositiveInt = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) || parsed <= 0 ? fallback : parsed;
};

const windowMs = parsePositiveInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, DEFAULT_WINDOW_MS);
const maxAttempts = parsePositiveInt(process.env.LOGIN_RATE_LIMIT_MAX_ATTEMPTS, DEFAULT_MAX_ATTEMPTS);

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export const getRateLimitKey = (request: Request, username: unknown) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown-ip';
  const user = typeof username === 'string' && username.trim() ? username.trim().toLowerCase() : 'unknown-user';
  return `${ip}:${user}`;
};

export const isRateLimited = (key: string) => {
  const entry = failedAttempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failedAttempts.delete(key);
    return false;
  }
  return entry.count >= maxAttempts;
};

export const recordFailedLogin = (key: string) => {
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: Date.now() + windowMs });
    return;
  }
  entry.count += 1;
};

export const clearFailedLogins = (key: string) => {
  failedAttempts.delete(key);
};

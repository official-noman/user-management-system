import { NextResponse } from 'next/server';
import type { CreateSessionResponse, ErrorResponse } from '@/generated/api/api-types';
import { ROUTES } from '../config/constants';
import { TOKEN_COOKIE_NAME } from '../middleware/auth';
import {
  TOO_MANY_ATTEMPTS_MSG,
  clearFailedLogins,
  getRateLimitKey,
  isRateLimited,
  recordFailedLogin,
} from '../middleware/auth-rate-limit';
import { verifyUser } from '../services/auth';
import { signToken } from '../services/jwt';

const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: ROUTES.HOME,
});

const createSession = (response: NextResponse, user: { name: string; email: string }) => {
  const token = signToken({ email: user.email, name: user.name });
  response.cookies.set(TOKEN_COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_MAX_AGE_SECONDS });
  return response;
};

const tooManyAttempts = () => new NextResponse(TOO_MANY_ATTEMPTS_MSG, { status: 429 });

const login = (request: Request, username: unknown, password: unknown) => {
  const key = getRateLimitKey(request, username);
  if (isRateLimited(key)) return { limited: true, user: null };

  const user = typeof username === 'string' && typeof password === 'string'
    ? verifyUser(username, password)
    : null;

  if (user) clearFailedLogins(key);
  else recordFailedLogin(key);
  return { limited: false, user };
};

export const postLogin = async (request: Request) => {
  const form = await request.formData();
  const { limited, user } = login(request, form.get('username'), form.get('password'));
  if (limited) return tooManyAttempts();
  if (!user) return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url), 302);
  return createSession(NextResponse.redirect(new URL(ROUTES.PRODUCT, request.url), 302), user);
};

export const postSession = async (request: Request) => {
  const body = (await request.json().catch(() => ({}))) as { username?: unknown; password?: unknown };
  const { limited, user } = login(request, body.username, body.password);
  if (limited) return tooManyAttempts();

  if (!user) {
    const payload: ErrorResponse = {
      code: 'INVALID_CREDENTIALS',
      message: 'Incorrect username or password.',
      status: 401,
    };
    return NextResponse.json(payload, { status: 401 });
  }

  const payload: CreateSessionResponse = { user: { email: user.email, name: user.name } };
  return createSession(NextResponse.json(payload, { status: 201 }), user);
};

export const deleteSession = () => {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(TOKEN_COOKIE_NAME, '', { ...cookieOptions(), maxAge: 0 });
  return response;
};

export const getLogout = (request: Request) => {
  const response = NextResponse.redirect(new URL(ROUTES.HOME, request.url), 302);
  response.cookies.set(TOKEN_COOKIE_NAME, '', { ...cookieOptions(), maxAge: 0 });
  return response;
};

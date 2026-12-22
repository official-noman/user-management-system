import { NextResponse, type NextRequest } from 'next/server';
import { API_ERRORS } from '@/server/config/api-error';
import { ROUTES } from '@/server/config/constants';
import { getRedirectRule } from '@/server/config/redirects';
import { getSessionUser } from '@/server/middleware/auth';
import { isCsrfValid, setCsrfCookie } from '@/server/middleware/csrf';

export const proxy = async (request: NextRequest) => {
  const { pathname, search } = request.nextUrl;

  const redirectRule = getRedirectRule(pathname);
  if (redirectRule) {
    return NextResponse.redirect(new URL(`${redirectRule.to}${search}`, request.url), redirectRule.status);
  }

  if (!(await isCsrfValid(request))) {
    const error = API_ERRORS.forbidden('CSRF token validation failed');
    return NextResponse.json(error, { status: error.status });
  }

  if (pathname === ROUTES.PRODUCT && !getSessionUser(request)) {
    return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url));
  }

  const response = NextResponse.next();
  setCsrfCookie(request, response);
  return response;
};

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon|js/).*)'],
};

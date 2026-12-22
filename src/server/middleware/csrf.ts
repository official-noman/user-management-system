import type { NextRequest, NextResponse } from 'next/server';
import { ROUTES } from '../config/constants';

const CSRF_COOKIE_NAME = 'csrf-token';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_FIELD_NAME = '_csrf';
const UNSAFE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

const readSubmittedToken = async (request: NextRequest) => {
  const headerToken = request.headers.get(CSRF_HEADER_NAME);
  if (headerToken) return headerToken;

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/x-www-form-urlencoded')) return null;

  const form = await request.clone().formData();
  const fieldToken = form.get(CSRF_FIELD_NAME);
  return typeof fieldToken === 'string' ? fieldToken : null;
};

export const isCsrfValid = async (request: NextRequest) => {
  if (!UNSAFE_METHODS.includes(request.method)) return true;
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const submittedToken = await readSubmittedToken(request);
  return Boolean(cookieToken) && cookieToken === submittedToken;
};

export const setCsrfCookie = (request: NextRequest, response: NextResponse) => {
  if (request.cookies.has(CSRF_COOKIE_NAME)) return;
  response.cookies.set(CSRF_COOKIE_NAME, crypto.randomUUID(), {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: ROUTES.HOME,
  });
};

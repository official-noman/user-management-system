import type { NextRequest } from 'next/server';
import { verifyToken } from '../services/jwt';

export const TOKEN_COOKIE_NAME = 'token';

export const getSessionUser = (request: NextRequest) => {
  const token = request.cookies.get(TOKEN_COOKIE_NAME)?.value;
  return token ? verifyToken(token) : null;
};

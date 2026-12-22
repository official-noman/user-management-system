export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  PRODUCT: '/product',
  ABOUT: '/about',
  POLICIES: '/policies',
  LOGOUT: '/logout',
  SITEMAP: '/sitemap.xml',
  USERS: '/users',
} as const;

export const API_PATHS = {
  LOGIN: '/login/password',
  LOGOUT: '/logout',
  SESSION: '/api/session',
  KEY: '/api/key',
  USERS: '/api/users',
} as const;

export const ITERATIONS = 100000;
export const KEY_LENGTH = 64;
export const DIGEST = 'sha512';

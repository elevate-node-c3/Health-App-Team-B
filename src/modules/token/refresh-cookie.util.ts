import { Response, Request } from 'express';

const COOKIE_NAME = 'refresh_token';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days

export function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/auth/refresh',
    maxAge: MAX_AGE,
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: '/auth/refresh' });
}

export function getRefreshCookie(req: Request): string | undefined {
  return req.cookies?.[COOKIE_NAME];
}



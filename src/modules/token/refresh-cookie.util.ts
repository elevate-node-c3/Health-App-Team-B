import { Response, Request } from 'express';

const COOKIE_NAME = 'refresh_token';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days

export function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // Prevents JavaScript access to the cookie, enhancing security against XSS attacks
    secure: true, // Ensures the cookie is only sent over HTTPS, protecting it from being intercepted in transit
    sameSite: 'strict', // Restricts the cookie to be sent only in a first-party context, mitigating CSRF attacks
    path: '/auth/refresh', // Specifies the path for which the cookie is valid, limiting its scope to the refresh endpoint
    maxAge: MAX_AGE, // Sets the cookie's expiration time to 30 days, after which it will be automatically deleted by the browser
  });
}

// Clears the refresh token cookie from the response, effectively logging the user out by removing their session token.
export function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: '/auth/refresh' });
}


// Retrieves the refresh token from the request's cookies, allowing the server to validate and issue a new access token if the refresh token is valid.
export function getRefreshCookie(req: Request): string | undefined {
  return req.cookies?.[COOKIE_NAME];
}



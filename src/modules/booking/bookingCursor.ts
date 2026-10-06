import { BadRequestException } from '@nestjs/common';

export interface BookingCursor {
  d: string;
  t: string;
  id: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}:\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function encodeCursor(c: BookingCursor): string {
  return Buffer.from(JSON.stringify(c)).toString('base64url');
}

export function decodeCursor(raw: string): BookingCursor {
  try {
    const c = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (DATE_RE.test(c?.d) && TIME_RE.test(c?.t) && UUID_RE.test(c?.id)) return c;
  } catch {}
  throw new BadRequestException('Invalid cursor');
}
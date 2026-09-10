import { SetMetadata } from '@nestjs/common';

export type AccessLevel = 'guest' | 'unverified' | 'verified';
export const ACCESS_LEVEL_KEY = 'access_level';

export const RequireAccessLevel = (...levels: AccessLevel[]) => 
  SetMetadata(ACCESS_LEVEL_KEY, levels);

export const REQUIRE_ACCESS_LEVEL_KEY = 'require_access_level';
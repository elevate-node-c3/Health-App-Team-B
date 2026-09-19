import { SetMetadata } from '@nestjs/common';

export const IS_GUEST_ALLOWED_KEY = 'isGuestAllowed';
export const AllowGuest = () => SetMetadata(IS_GUEST_ALLOWED_KEY, true);

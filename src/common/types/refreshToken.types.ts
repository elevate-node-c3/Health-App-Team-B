export interface RefreshToken {
  jti: string;
  userId: string;
  revoked: boolean;
  expiresAt: Date;
  updatedAt?: Date;
  createdAt?: Date;
}

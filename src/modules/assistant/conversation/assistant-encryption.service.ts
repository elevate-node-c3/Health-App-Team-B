import { Injectable } from '@nestjs/common';
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from 'crypto';

@Injectable()
export class AssistantEncryptionService {
  private readonly algorithm = 'aes-256-gcm';

  private getKey(): Buffer {
    const key = process.env.ASSISTANT_ENCRYPTION_KEY;

    if (!key) {
      throw new Error(
        'ASSISTANT_ENCRYPTION_KEY is not configured',
      );
    }

    const buffer = Buffer.from(key, 'hex');

    if (buffer.length !== 32) {
      throw new Error(
        'ASSISTANT_ENCRYPTION_KEY must be 32 bytes',
      );
    }

    return buffer;
  }

  encrypt(text: string) {
    const iv = randomBytes(12);

    const cipher = createCipheriv(
      this.algorithm,
      this.getKey(),
      iv,
    );

    const encrypted = Buffer.concat([
      cipher.update(text, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return {
      encryptedContent: encrypted.toString('hex'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
    };
  }

  decrypt(
    encryptedContent: string,
    iv: string,
    authTag: string,
  ): string {
    const decipher = createDecipheriv(
      this.algorithm,
      this.getKey(),
      Buffer.from(iv, 'hex'),
    );

    decipher.setAuthTag(
      Buffer.from(authTag, 'hex'),
    );

    const decrypted = Buffer.concat([
      decipher.update(
        Buffer.from(encryptedContent, 'hex'),
      ),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  }
}
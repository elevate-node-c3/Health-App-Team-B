import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import { resolve, sep } from 'path';
import { Readable } from 'stream';

export const PRESCRIPTION_STORAGE = Symbol('PRESCRIPTION_STORAGE');

export interface StoredFile {
  stream: Readable;
  size: number;
}
export interface PrescriptionStorage {
  open(key: string): Promise<StoredFile | null>;
}

@Injectable()
export class LocalPrescriptionStorage implements PrescriptionStorage {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.getOrThrow<string>('PRESCRIPTION_DIR'));
  }

  async open(key: string): Promise<StoredFile | null> {
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) return null; // "../../etc/passwd" style keys are refused
    try {
      const info = await stat(full);
      if (!info.isFile()) return null;
      return { stream: createReadStream(full), size: info.size };
    } catch {
      return null;
    }
  }
}
import fs from 'fs';
import path from 'path';
import { config } from '../config/env';

export interface StorageAdapter {
  save(filename: string, stream: NodeJS.ReadableStream): Promise<string>;
  delete(relativePath: string): Promise<void>;
  exists(relativePath: string): boolean;
  getPublicPath(relativePath: string): string;
}

class LocalStorageAdapter implements StorageAdapter {
  constructor(private baseDir: string) {
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
  }

  async save(filename: string, stream: NodeJS.ReadableStream): Promise<string> {
    const filePath = path.join(this.baseDir, filename);
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    await new Promise<void>((resolve, reject) => {
      const writeStream = fs.createWriteStream(filePath);\n      stream.pipe(writeStream);
      stream.on('end', () => resolve());
      stream.on('error', reject);
      writeStream.on('error', reject);
    });

    return filename;
  }

  async delete(relativePath: string): Promise<void> {
    const filePath = path.join(this.baseDir, relativePath);
    if (fs.existsSync(filePath)) {
      fs.rmSync(filePath, { recursive: true });
    }
  }

  exists(relativePath: string): boolean {
    return fs.existsSync(path.join(this.baseDir, relativePath));
  }

  getPublicPath(relativePath: string): string {
    return `/media/${relativePath}`;
  }
}

export const storage: StorageAdapter = new LocalStorageAdapter(config.upload.dir);

import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { FileType, TempFile, CreateTempFileOptions } from "./types";
import { generateBaseBuffer, getDefaultFilename } from "./file-generators";

export { FileType, TempFile, CreateTempFileOptions };

export function createTempFile(options: CreateTempFileOptions): TempFile;
export function createTempFile(type: FileType, sizeInMB?: number): TempFile;
export function createTempFile(
  optionsOrType: CreateTempFileOptions | FileType,
  sizeInMB?: number
): TempFile {
  let options: CreateTempFileOptions;
  
  if (typeof optionsOrType === "string") {
    options = {
      type: optionsOrType,
      sizeInMB: sizeInMB || 0.1,
    };
  } else {
    options = optionsOrType;
  }

  const { type, sizeInMB: size = 0.1, content, filename } = options;
  const targetSize = size * 1024 * 1024;
  
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "temp-file-creator-"));
  const fileName = filename || getDefaultFilename(type);
  const filePath = path.join(tempDir, fileName);

  let buffer: Buffer;

  if (content) {
    buffer = Buffer.isBuffer(content) ? content : 
            content instanceof Uint8Array ? Buffer.from(content) :
            Buffer.from(content);
  } else {
    const baseBuffer = generateBaseBuffer(type);
    
    if (targetSize > baseBuffer.length) {
      buffer = Buffer.alloc(targetSize);
      const repeatCount = Math.ceil(targetSize / baseBuffer.length);
      
      for (let i = 0; i < repeatCount; i++) {
        const start = i * baseBuffer.length;
        const end = Math.min(start + baseBuffer.length, targetSize);
        Buffer.from(baseBuffer).copy(buffer, start, 0, end - start);
      }
    } else {
      buffer = Buffer.from(baseBuffer);
    }
  }

  fs.writeFileSync(filePath, buffer);

  return {
    path: filePath,
    cleanup: () => {
      try {
        if (fs.existsSync(filePath)) {
          fs.rmSync(filePath);
        }
        if (fs.existsSync(tempDir)) {
          fs.rmdirSync(tempDir);
        }
      } catch (error) {
        console.warn(`Failed to cleanup temp file: ${error}`);
      }
    },
  };
}

export function createTempFiles(configs: CreateTempFileOptions[]): TempFile[] {
  return configs.map(config => createTempFile(config));
}

export class TempFileManager {
  private files: TempFile[] = [];

  create(options: CreateTempFileOptions): TempFile;
  create(type: FileType, sizeInMB?: number): TempFile;
  create(optionsOrType: CreateTempFileOptions | FileType, sizeInMB?: number): TempFile {
    const file = createTempFile(optionsOrType as any, sizeInMB);
    this.files.push(file);
    return file;
  }

  cleanupAll(): void {
    for (const file of this.files) {
      file.cleanup();
    }
    this.files = [];
  }

  get count(): number {
    return this.files.length;
  }
}
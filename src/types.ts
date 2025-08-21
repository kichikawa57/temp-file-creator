export type FileType = 
  | "pdf" 
  | "png" 
  | "jpeg" 
  | "jpg"
  | "gif"
  | "bmp"
  | "txt" 
  | "json"
  | "xml"
  | "html"
  | "css"
  | "js"
  | "csv"
  | "zip";

export interface TempFile {
  path: string;
  cleanup: () => void;
}

export interface CreateTempFileOptions {
  type: FileType;
  sizeInMB?: number;
  content?: string | Uint8Array;
  filename?: string;
}
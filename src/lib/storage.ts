// src/lib/storage.ts
// File storage service.
// NOTE: This implementation uses a mock/local strategy suitable for development.
// For production, replace with real S3/GCS integration using @aws-sdk/client-s3.

import { randomUUID } from 'crypto';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? 'public/uploads';
const BASE_URL   = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';

// Allowed MIME types (TC_NSP_019)
export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
]);

export const ALLOWED_EXTENSIONS = new Set(['pdf', 'docx', 'pptx', 'png', 'jpg', 'jpeg']);
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export function validateMimeType(mime: string): boolean {
  return ALLOWED_MIME_TYPES.has(mime);
}

export function validateExtension(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  return ALLOWED_EXTENSIONS.has(ext);
}

export function validateFileSize(sizeBytes: number): boolean {
  return sizeBytes <= MAX_FILE_SIZE_BYTES;
}

export interface UploadResult {
  key: string;
  url: string;
}

export async function uploadFile(
  buffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<UploadResult> {
  const ext = originalName.split('.').pop() ?? 'bin';
  const key = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), UPLOAD_DIR);

  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, key), buffer);

  return {
    key,
    url: `${BASE_URL}/uploads/${key}`,
  };
}

export async function deleteFile(key: string): Promise<void> {
  try {
    const filePath = path.join(process.cwd(), UPLOAD_DIR, key);
    await unlink(filePath);
  } catch {
    // File may not exist; non-fatal
  }
}

// Returns a URL valid for serving the file.
// In production this would be a presigned S3 URL with TTL.
export async function getPresignedDownloadUrl(key: string, _ttlSeconds = 900): Promise<string> {
  return `${BASE_URL}/uploads/${key}`;
}

export async function getPresignedPreviewUrl(key: string): Promise<string> {
  return `${BASE_URL}/uploads/${key}`;
}

/**
 * Upload Service — R2 presigned URL generation.
 */
import { generatePresignedUpload, ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_SIZE_BYTES, isR2Configured } from '@/backend/config/storage.config';

export { isR2Configured, ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_SIZE_BYTES };

export async function getUploadUrl(userId: string, filename: string, contentType: string, size?: number) {
  if (!isR2Configured()) {
    return { error: 'File upload is not configured. Please set R2 environment variables or use a URL instead.', statusCode: 503 };
  }

  if (!filename || !contentType) {
    return { error: 'filename and contentType are required', statusCode: 400 };
  }

  if (!ALLOWED_UPLOAD_TYPES.includes(contentType)) {
    return { error: `File type not allowed. Allowed: ${ALLOWED_UPLOAD_TYPES.join(', ')}`, statusCode: 400 };
  }

  if (size && size > MAX_UPLOAD_SIZE_BYTES) {
    return { error: 'File too large. Max 10 MB.', statusCode: 400 };
  }

  return generatePresignedUpload(userId, filename, contentType);
}

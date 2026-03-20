/**
 * Cloudflare R2 / S3 storage configuration
 * Extracted from upload route handler.
 */
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { env, isR2Configured } from './env';

export const ALLOWED_UPLOAD_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'video/mp4', 'video/webm',
];
export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getR2Client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${env.r2AccountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.r2AccessKeyId!,
      secretAccessKey: env.r2SecretAccessKey!,
    },
  });
}

export async function generatePresignedUpload(
  userId: string,
  filename: string,
  contentType: string,
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const ext = filename.split('.').pop() ?? 'bin';
  const key = `vendors/${userId}/${randomUUID()}.${ext}`;

  const s3 = getR2Client();
  const command = new PutObjectCommand({
    Bucket: env.r2BucketName!,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  const publicUrl = env.r2PublicUrl
    ? `${env.r2PublicUrl.replace(/\/$/, '')}/${key}`
    : `https://${env.r2BucketName}.${env.r2AccountId}.r2.cloudflarestorage.com/${key}`;

  return { uploadUrl, publicUrl, key };
}

export { isR2Configured };

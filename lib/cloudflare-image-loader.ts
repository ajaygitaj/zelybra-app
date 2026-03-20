/**
 * Cloudflare Images loader for Next.js.
 * Transforms image URLs to use Cloudflare's /cdn-cgi/image/* optimization pipeline.
 *
 * Works automatically in production when deployed to Cloudflare Workers.
 * See: https://developers.cloudflare.com/images/transform-images/
 */
export default function cloudflareImageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  const params = [
    `width=${width}`,
    `quality=${quality ?? 75}`,
    'format=auto',
  ].join(',');

  return `/cdn-cgi/image/${params}/${src}`;
}

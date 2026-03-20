import { auth } from '@/backend/config/auth.config';
import { toNextJsHandler } from 'better-auth/next-js';

const { POST: originalPost, GET: originalGet } = toNextJsHandler(auth);

export const GET = async (req: Request) => {
  const res = await originalGet(req);
  if (res.status === 500) {
    const text = await res.clone().text();
    console.error('BETTER-AUTH 500 GET:', text);
  }
  return res;
};

export const POST = async (req: Request) => {
  const res = await originalPost(req);
  if (res.status === 500) {
    const text = await res.clone().text();
    console.error('BETTER-AUTH 500 POST:', text);
  }
  return res;
};

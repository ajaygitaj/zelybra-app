import { NextResponse } from 'next/server';

export const GET = async () => {
  try {
    const { auth } = await import('@/backend/config/auth.config');
    return NextResponse.json({ ok: !!auth });
  } catch (err: any) {
    return NextResponse.json({ error: err.message, stack: err.stack }, { status: 500 });
  }
};

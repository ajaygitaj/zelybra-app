import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Vendor portal — require authenticated user with role='vendor'
  if (pathname.startsWith('/vendor')) {
    try {
      const session = await auth.api.getSession({ headers: request.headers });

      if (!session) {
        const loginUrl = new URL('/', request.url);
        loginUrl.searchParams.set('auth', 'login');
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }

      const userRole = (session.user as { role?: string }).role;
      if (userRole !== 'vendor' && userRole !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Admin portal — require admin role (bypass in dev preview mode)
  if (pathname.startsWith('/admin')) {
    if (process.env.ADMIN_DEV_PREVIEW === 'true') {
      return NextResponse.next();
    }
    try {
      const session = await auth.api.getSession({ headers: request.headers });

      if (!session) {
        return NextResponse.redirect(new URL('/', request.url));
      }

      const userRole = (session.user as { role?: string }).role;
      if (userRole !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Only run middleware on vendor and admin routes
  matcher: ['/vendor/:path*', '/admin/:path*'],
};

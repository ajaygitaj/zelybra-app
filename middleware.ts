import { NextResponse, type NextRequest } from 'next/server';

// Vendor portal session cookie (zelybra-vendor.session_token)
const VENDOR_SESSION_TOKEN = 'zelybra-vendor.session_token';
const SECURE_VENDOR_SESSION_TOKEN = `__Secure-${VENDOR_SESSION_TOKEN}`;

// Admin portal session cookie (zelybra-admin.session_token) — separate from vendor
const ADMIN_SESSION_TOKEN = 'zelybra-admin.session_token';
const SECURE_ADMIN_SESSION_TOKEN = `__Secure-${ADMIN_SESSION_TOKEN}`;

function hasVendorSession(request: NextRequest): boolean {
  return !!(
    request.cookies.get(VENDOR_SESSION_TOKEN)?.value ??
    request.cookies.get(SECURE_VENDOR_SESSION_TOKEN)?.value
  );
}

function hasAdminSession(request: NextRequest): boolean {
  return !!(
    request.cookies.get(ADMIN_SESSION_TOKEN)?.value ??
    request.cookies.get(SECURE_ADMIN_SESSION_TOKEN)?.value
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') ?? '';

  // ─── Subdomain routing: vendor.zelybra.com → /vendor/* ───────────────────
  const isVendorSubdomain =
    hostname.startsWith('vendor.') && !hostname.startsWith('localhost');

  if (isVendorSubdomain) {
    const rewrittenPath = pathname === '/' ? '/vendor/dashboard' : `/vendor${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = rewrittenPath;
    return NextResponse.rewrite(url);
  }

  // ─── Vendor portal ────────────────────────────────────────────────────────
  if (pathname.startsWith('/vendor')) {
    if (pathname === '/vendor/login' || pathname === '/vendor/signup') {
      return NextResponse.next();
    }

    if (process.env.VENDOR_DEV_PREVIEW === 'true') {
      return NextResponse.next();
    }

    if (!hasVendorSession(request)) {
      return NextResponse.redirect(new URL('/vendor/login', request.url));
    }
  }

  // ─── Admin portal ─────────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin-login') {
      return NextResponse.next();
    }

    if (process.env.ADMIN_DEV_PREVIEW === 'true') {
      return NextResponse.next();
    }

    if (!hasAdminSession(request)) {
      return NextResponse.redirect(new URL('/admin-login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/vendor/:path*', '/admin/:path*', '/admin-login'],
};

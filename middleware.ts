import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = req.cookies.get('sb-access-token')?.value;
    if (!token) return NextResponse.redirect(new URL('/admin/login', req.url));
  }
  return createMiddleware(routing)(req);
}
export const config = { matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'] };

import { ROUTES, STORAGE_KEYS } from '@/constants';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define protected routes and their required roles
const protectedRoutes = {
  '/dashboard': ['ADMIN', 'SELLER', 'USER'],
  '/dashboard/admin': ['ADMIN'],
  '/dashboard/products/create': ['ADMIN', 'SELLER'],
  '/dashboard/products/manage': ['ADMIN', 'SELLER'],
  '/dashboard/orders': ['ADMIN', 'SELLER', 'USER'],
  '/profile': ['ADMIN', 'SELLER', 'USER'],
} as const;

const publicRoutes = [
  '/',
  '/products',
  '/auth/login',
  '/auth/register',
  '/api/auth/login',
  '/api/auth/register',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Allow static files and API routes (except auth)
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // Get token from cookies or headers
  const token =
    request.cookies.get(STORAGE_KEYS.AUTH_TOKEN)?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '');

  // Check if route requires authentication
  const isProtectedRoute = Object.keys(protectedRoutes).some((route) => pathname.startsWith(route));

  if (isProtectedRoute && !token) {
    // Redirect to login if no token
    const loginUrl = new URL(ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // TODO: Add role-based access control
  // This would require decoding the JWT token to get user role
  // For now, we just check if user is authenticated

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

import { NextRequest, NextResponse } from 'next/server';
import { getJWTFromRequestEdge } from './lib/edge-auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  console.log(`🔍 Middleware checking: ${pathname}`);

  // Define protected routes
  const protectedRoutes = ['/dashboard', '/actions', '/connect', '/2fa'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtectedRoute) {
    console.log(`🔒 Protected route detected: ${pathname}`);
    
    // Debug cookie information
    const authToken = request.cookies.get('auth_token');
    console.log(`🍪 Auth token cookie:`, authToken ? `Found (${authToken.value.substring(0, 20)}...)` : 'Not found');
    console.log(`🍪 All cookies:`, request.cookies.getAll().map(c => c.name).join(', '));
    
    const user = await getJWTFromRequestEdge(request);
    console.log(`🔍 JWT user found:`, user ? `${user.email} (${user.userId})` : 'null');
    
    if (!user) {
      console.log(`❌ No authentication found, redirecting to login`);
      // Redirect to login if not authenticated
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    console.log(`✅ Authentication verified for ${pathname}`);
  }

  // Allow public routes and authenticated protected routes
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

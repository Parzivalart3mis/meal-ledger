import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Check for auth cookie/session
  const hasSession = request.cookies.has('sb-access-token') || request.cookies.has('sb-refresh-token')
  
  // Protected routes that require authentication
  const protectedRoutes = ['/add', '/edit', '/my-recipes']
  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  if (isProtectedRoute && !hasSession) {
    // Redirect to login if accessing protected route without auth
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/add', '/edit/:path*', '/my-recipes'],
}

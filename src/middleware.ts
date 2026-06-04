import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // We check if the route is a protected route: /student/*, /teacher/*, /class/*
  const isProtected = 
    path.startsWith('/student') || 
    path.startsWith('/teacher') || 
    path.startsWith('/class');

  if (isProtected) {
    // We create a temporary supabase client to check auth status in the middleware
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll() {
            // Read-only inside middleware auth checks
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();

    // If there is no user session, redirect unauthenticated users to /auth/login
    if (!user) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', path);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Always refresh session cookie to maintain active auth state
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all protected routes and API calls except static files:
     */
    '/student/:path*',
    '/teacher/:path*',
    '/class/:path*',
  ],
};

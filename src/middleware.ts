import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require auth
  const publicRoutes = ["/login", "/signup", "/forgot-password", "/reset-password"];
  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  // API routes handle their own auth
  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // Check auth status using JWT
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET
  });
  const isLoggedIn = !!token;

  // If on public route and logged in, redirect to dashboard
  if (isPublicRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If on protected route and not logged in, redirect to login
  if (!isPublicRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Role-based route guards
  if (isLoggedIn && token?.role) {
    const researcherOnlyRoutes = ["/dashboard/projects", "/dashboard/instruments", "/dashboard/student-portal"];
    const studentOnlyRoutes: string[] = [];
    const adminOnlyRoutes = ["/dashboard/admin"];
    const instituteOnlyRoutes = ["/dashboard/institute"];

    const isResearcherRoute = researcherOnlyRoutes.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    );
    const isStudentRoute = studentOnlyRoutes.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    );
    const isAdminRoute = adminOnlyRoutes.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    );
    const isInstituteRoute = instituteOnlyRoutes.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    );

    // Non-admin users cannot access admin routes
    if (isAdminRoute && token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }

    // Non-institute users cannot access institute routes
    if (isInstituteRoute && token.role !== "INSTITUTE") {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }

    // Admin users can only access admin routes
    if (token.role === "ADMIN" && pathname.startsWith("/dashboard") && !isAdminRoute && pathname !== "/dashboard") {
      return NextResponse.redirect(new URL("/dashboard/admin", request.url));
    }

    // Institute users can only access institute routes
    if (token.role === "INSTITUTE" && pathname.startsWith("/dashboard") && !isInstituteRoute && pathname !== "/dashboard") {
      return NextResponse.redirect(new URL("/dashboard/institute", request.url));
    }

    if (isResearcherRoute && token.role !== "RESEARCHER") {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }
    if (isStudentRoute && token.role !== "STUDENT") {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

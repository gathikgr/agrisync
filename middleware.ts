import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Public routes that don't require auth
const publicRoutes = ["/", "/language", "/auth/login", "/auth/signup", "/auth/pending"];

// Role → allowed route prefixes
const roleRoutes: Record<string, string[]> = {
  farmer: ["/dashboard/farmer", "/dashboard/profile"],
  buyer: ["/dashboard/buyer", "/dashboard/profile"],
  transporter: ["/dashboard/transporter", "/dashboard/profile"],
  storage_provider: ["/dashboard/storage-provider", "/dashboard/profile"],
  admin: ["/dashboard"], // Admin can access all dashboard routes
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicRoutes.some((r) => pathname.startsWith(r))) {
    return NextResponse.next();
  }

  // Create Supabase server client
  const response = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value; },
        set(name: string, value: string, options: any) { response.cookies.set({ name, value, ...options }); },
        remove(name: string, options: any) { response.cookies.set({ name, value: "", ...options }); },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  // Not authenticated → redirect to login
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Fetch user role
  const { data: user } = await supabase
    .from("users")
    .select("role, status")
    .eq("id", session.user.id)
    .single();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Pending users can only see the pending page
  if (user.status === "pending" && pathname !== "/auth/pending") {
    return NextResponse.redirect(new URL("/auth/pending", request.url));
  }

  // Check role access
  const allowed = roleRoutes[user.role] || [];
  const hasAccess = allowed.some((prefix) => pathname.startsWith(prefix));

  if (!hasAccess && pathname.startsWith("/dashboard")) {
    // Redirect to their own dashboard
    const roleRoute = user.role.replace("_", "-");
    return NextResponse.redirect(new URL(`/dashboard/${roleRoute}`, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|textures/).*)",
  ],
};

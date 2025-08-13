import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const path = request.nextUrl.pathname;

  // Determine if the path is public
  const isPublicPath =
    path === "/signin" ||
    path === "/signup" ||
    path.startsWith("/verify");

  if (isPublicPath && token) {
    // Redirect signed-in users trying to access public pages
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  if (!isPublicPath && !token) {
    // Redirect non-authenticated users trying to access private pages
    const url = new URL("/signup", request.nextUrl);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname); // Preserve intended destination
    return NextResponse.redirect(url);
  }

  return NextResponse.next(); // Continue if no issues
}

export const config = {
  matcher: ["/signin", "/signup", "/dashboard/:path*", "/verify/:path*"],
};

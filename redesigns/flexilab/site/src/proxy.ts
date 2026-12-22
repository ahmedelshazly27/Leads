import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Everything under /workspace and the Microsoft 365 API needs a signed-in user.
export default auth((req) => {
  if (req.auth?.user) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const url = new URL("/signin", req.nextUrl.origin);
  url.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/workspace", "/workspace/((?!demo).*)", "/api/m365/:path*"],
};

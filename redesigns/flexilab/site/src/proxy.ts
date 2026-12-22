import { NextResponse } from "next/server";
import { auth } from "@/auth";

const APP_HOST = "app.afterwave.org";

// The public site lives on www.afterwave.org; the workspace on app.afterwave.org.
// Everything under /workspace (except the demo) and the Microsoft 365 API needs a signed-in user.
export default auth((req) => {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const { pathname, search } = req.nextUrl;
  const isWorkspacePath = pathname === "/signin" || (pathname.startsWith("/workspace") && !pathname.startsWith("/workspace/demo"));

  if (host.endsWith("afterwave.org") && host !== APP_HOST && isWorkspacePath) {
    return NextResponse.redirect(`https://${APP_HOST}${pathname}${search}`);
  }
  if (host === APP_HOST && pathname === "/") return NextResponse.redirect(new URL("/workspace", req.nextUrl.origin));

  const protectedPath = pathname.startsWith("/api/m365") || (pathname.startsWith("/workspace") && !pathname.startsWith("/workspace/demo"));
  if (!protectedPath || req.auth?.user) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const url = new URL("/signin", req.nextUrl.origin);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/", "/signin", "/workspace/:path*", "/api/m365/:path*"],
};

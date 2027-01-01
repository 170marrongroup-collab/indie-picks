import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!site) return NextResponse.next();

  const host = request.nextUrl.host;
  const siteHost = (() => {
    try {
      return new URL(site).host;
    } catch {
      return "";
    }
  })();
  if (
    host === "indie-picks.vercel.app" &&
    siteHost &&
    siteHost !== "indie-picks.vercel.app"
  ) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, site);
    return NextResponse.redirect(target, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

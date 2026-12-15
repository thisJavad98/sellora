import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = `/fa${pathname.slice(3)}`;
    return NextResponse.redirect(url, 308);
  }
  return handleI18n(request);
}

export const config = {
  matcher: ["/((?!api|backend|_next|assets|.*\\..*).*)"],
};

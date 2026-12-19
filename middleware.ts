import { NextResponse, type NextRequest } from "next/server";
import { IMAGE_TOOL_IDS, PDF_TOOL_IDS } from "./client/lib/catalog-ids";

const locales = ["de", "en", "es", "fr", "id", "it", "nl", "pt", "tr"];
const defaultLocale = "en";
const localeCookie = "techtools-locale";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  let locale = defaultLocale;
  let hasLocalePrefix = false;

  if (locales.includes(firstSegment)) {
    hasLocalePrefix = true;
    locale = firstSegment;
    const pathWithoutLocale = "/" + segments.slice(1).join("/");
    request.nextUrl.pathname = pathWithoutLocale || "/";
  }

  // Un-prefixed URLs (/, /hash-text) duplicate the canonical /en/... address.
  // Redirect to the prefixed URL in ONE hop, with no trailing slash, so Google
  // indexes one address per page. Crawlers carry no cookie, so they always land
  // on /en... ; a visitor who picked a language earlier is sent to that one.
  // The choice depends on a cookie, so the redirect must not be cached forever:
  // "/" always gets a temporary (307) redirect, other paths get a permanent
  // (308) one only when no cookie decided the target.
  // Set NEXT_PUBLIC_CANONICAL_REDIRECT="false" to keep the old behaviour.
  if (!hasLocalePrefix && process.env.NEXT_PUBLIC_CANONICAL_REDIRECT !== "false") {
    const cookieLocale = request.cookies.get(localeCookie)?.value;
    const hasSavedLocale = locales.includes(cookieLocale || "");
    const target = hasSavedLocale ? (cookieLocale as string) : defaultLocale;
    const redirectUrl = new URL(request.nextUrl);
    redirectUrl.pathname = pathname === "/" ? `/${target}` : `/${target}${pathname}`;
    return NextResponse.redirect(redirectUrl, pathname === "/" || hasSavedLocale ? 307 : 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);
  // Exposed so the root layout can build breadcrumb structured data.
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  // /ilovepdf/<unknown> and /iloveimg/<unknown>: the page itself cannot return a
  // 404 status because the response has already started streaming, so the
  // unknown name is rejected here by rewriting to a path that matches no route.
  const catalogMatch = request.nextUrl.pathname.match(/^\/(ilovepdf|iloveimg)\/([^/]+)\/?$/);
  let rewriteTarget = request.nextUrl;
  if (catalogMatch) {
    const knownIds = catalogMatch[1] === "ilovepdf" ? PDF_TOOL_IDS : IMAGE_TOOL_IDS;
    if (!knownIds.includes(catalogMatch[2])) {
      rewriteTarget = request.nextUrl.clone();
      rewriteTarget.pathname = "/not-a-real-page";
    }
  }

  // The language cookie is no longer set here. Setting a cookie on every page
  // response keeps pages from being cached and is not needed: the cookie is
  // written only when a visitor switches language (see setLocale in
  // client/lib/locale.tsx).
  return NextResponse.rewrite(rewriteTarget, { request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|robots.txt|sitemap.xml|llms.txt|[a-f0-9]{32}\\.txt).*)",
  ],
};

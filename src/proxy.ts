import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const publicExact = new Set(["/", "/about", "/contact", "/founder", "/team", "/partner", "/partner/thanks", "/login", "/terms", "/privacy", "/book", "/my-rides", "/account"]);

function isPublicPath(pathname: string) {
  // /track/<token>: live trip links riders send to family (no sign-in).
  // /ride/<id>: a passenger's own ride; the page loads it in the browser with their token.
  return publicExact.has(pathname) || pathname.startsWith("/track/") || pathname.startsWith("/ride/");
}

// Refreshes the Supabase session cookie on every navigation. Marketing pages stay
// public. Signed-out visitors are sent to /login only for the admin desk.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const pathname = request.nextUrl.pathname;
  const isPublic = isPublicPath(pathname);

  if (!url || !key) {
    if (isPublic) return response;
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isPublic) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const personal = ["/book", "/my-rides", "/account"].includes(pathname) || pathname.startsWith("/ride/");
  if (!isPublic || personal) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.(?:png|svg|ico|jpg|jpeg|webp)$).*)"],
};

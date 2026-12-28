import { NextRequest, NextResponse } from "next/server";
import { createAuthorization, getConfiguredProviders, isOAuthProvider } from "@/lib/oauth";
import { sanitizeNextPath } from "@/lib/safeRedirect";
import { setOAuthCookies } from "./cookies";

/**
 * GET /api/auth/oauth/:provider?next=/invite/xxx
 * Google / GitHub のログイン画面へ送り出す。
 * state(CSRF対策)と PKCE の検証値は httpOnly Cookie に入れて、戻ってきたときに照合する。
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const origin = req.nextUrl.origin;

  if (!isOAuthProvider(provider) || !getConfiguredProviders()[provider]) {
    return NextResponse.redirect(new URL("/login?error=oauth_unavailable", origin));
  }

  const next = sanitizeNextPath(req.nextUrl.searchParams.get("next"));
  const { url, state, codeVerifier } = createAuthorization(provider, origin);

  const res = NextResponse.redirect(url);
  setOAuthCookies(res, { state, codeVerifier, next });
  return res;
}

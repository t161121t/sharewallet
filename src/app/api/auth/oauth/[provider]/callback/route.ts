import { NextRequest, NextResponse } from "next/server";
import { createToken, issueRefreshToken, setAuthCookies } from "@/lib/auth";
import { fetchOAuthProfile, getConfiguredProviders, isOAuthProvider } from "@/lib/oauth";
import { OAuthEmailRequiredError, findOrCreateOAuthUser } from "@/lib/oauthUser";
import { consumeRateLimit, getClientIp } from "@/lib/rateLimit";
import { sanitizeNextPath } from "@/lib/safeRedirect";
import {
  OAUTH_NEXT_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  clearOAuthCookies,
} from "../cookies";

// IP単位: コールバックへの大量アクセス(認可コードの総当たりなど)を制限
const IP_LIMIT = { windowMs: 15 * 60 * 1000, max: 30 };

/**
 * GET /api/auth/oauth/:provider/callback?code=...&state=...
 * Google / GitHub から戻ってきたところ。state を照合し、認可コードをトークンに交換して、
 * 対応するユーザーでログインさせる(通常のログインと同じアクセストークン・リフレッシュトークンを発行)。
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const origin = req.nextUrl.origin;

  const fail = (reason: string) => {
    const res = NextResponse.redirect(new URL(`/login?error=${reason}`, origin));
    clearOAuthCookies(res);
    return res;
  };

  if (!isOAuthProvider(provider) || !getConfiguredProviders()[provider]) return fail("oauth_unavailable");

  const ipCheck = await consumeRateLimit(`oauth:ip:${getClientIp(req)}`, IP_LIMIT);
  if (!ipCheck.allowed) return fail("oauth_rate_limited");

  const search = req.nextUrl.searchParams;
  // 利用者が Google / GitHub の画面で「キャンセル」した場合など
  if (search.get("error")) return fail("oauth_cancelled");

  const code = search.get("code");
  const state = search.get("state");
  const savedState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  // state が一致しない = このブラウザで始めたログインではない(CSRF の可能性)
  if (!code || !state || !savedState || state !== savedState) return fail("oauth_failed");

  try {
    const profile = await fetchOAuthProfile(
      provider,
      origin,
      code,
      req.cookies.get(OAUTH_VERIFIER_COOKIE)?.value ?? null,
    );
    const { user } = await findOrCreateOAuthUser(profile);

    const accessToken = await createToken(user.id);
    const refreshToken = await issueRefreshToken(user.id);

    // 画面側は localStorage にユーザー情報をキャッシュして使うため、
    // いったん /auth/complete でプロフィールを読み込んでから元の画面へ移動する
    const next = sanitizeNextPath(req.cookies.get(OAUTH_NEXT_COOKIE)?.value);
    const res = NextResponse.redirect(new URL(`/auth/complete?next=${encodeURIComponent(next)}`, origin));
    setAuthCookies(res, accessToken, refreshToken);
    clearOAuthCookies(res);
    return res;
  } catch (e) {
    if (e instanceof OAuthEmailRequiredError) return fail("oauth_email_required");
    console.error("OAuth callback failed", provider, e instanceof Error ? e.message : e);
    return fail("oauth_failed");
  }
}

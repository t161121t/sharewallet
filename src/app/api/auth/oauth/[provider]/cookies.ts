import type { NextResponse } from "next/server";

/** 認可画面へ送り出してから戻ってくるまでの間だけ使う一時Cookie */
export const OAUTH_STATE_COOKIE = "sharewallet_oauth_state";
export const OAUTH_VERIFIER_COOKIE = "sharewallet_oauth_verifier";
export const OAUTH_NEXT_COOKIE = "sharewallet_oauth_next";

const OAUTH_COOKIE_PATH = "/api/auth/oauth";
const OAUTH_COOKIE_MAX_AGE = 60 * 10; // 10分

function options() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // Google / GitHub からのリダイレクト(別サイトからのトップレベル遷移)でも送られるよう lax
    sameSite: "lax" as const,
    path: OAUTH_COOKIE_PATH,
    maxAge: OAUTH_COOKIE_MAX_AGE,
  };
}

export function setOAuthCookies(
  res: NextResponse,
  values: { state: string; codeVerifier: string | null; next: string },
) {
  res.cookies.set(OAUTH_STATE_COOKIE, values.state, options());
  if (values.codeVerifier) res.cookies.set(OAUTH_VERIFIER_COOKIE, values.codeVerifier, options());
  res.cookies.set(OAUTH_NEXT_COOKIE, values.next, options());
}

export function clearOAuthCookies(res: NextResponse) {
  for (const name of [OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE, OAUTH_NEXT_COOKIE]) {
    res.cookies.set(name, "", { ...options(), maxAge: 0 });
  }
}

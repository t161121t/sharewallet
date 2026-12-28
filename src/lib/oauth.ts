import { GitHub, Google, decodeIdToken, generateCodeVerifier, generateState } from "arctic";

/**
 * Google・GitHub ログイン(OAuth 2.0 / OpenID Connect)の設定とプロフィール取得。
 * 認可URLの作成・トークン交換・PKCE は arctic に任せ、ここでは
 * 「どのプロバイダが使えるか」「外部アカウントの情報をどう取り出すか」だけを扱う。
 */

export const OAUTH_PROVIDERS = ["google", "github"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

const ENV_KEYS: Record<OAuthProvider, { id: string; secret: string }> = {
  google: { id: "GOOGLE_CLIENT_ID", secret: "GOOGLE_CLIENT_SECRET" },
  github: { id: "GITHUB_CLIENT_ID", secret: "GITHUB_CLIENT_SECRET" },
};

function credentials(provider: OAuthProvider) {
  const keys = ENV_KEYS[provider];
  const clientId = process.env[keys.id];
  const clientSecret = process.env[keys.secret];
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/** 環境変数(クライアントID・シークレット)が設定されているプロバイダだけを true にする */
export function getConfiguredProviders(): Record<OAuthProvider, boolean> {
  return { google: credentials("google") !== null, github: credentials("github") !== null };
}

/**
 * コールバックURL。Google Cloud・GitHub に登録したものと完全に一致させる必要があるため、
 * 本番では APP_URL(例: https://sharewallet.example.com)を設定する。未設定ならリクエストの origin。
 */
export function getRedirectUri(provider: OAuthProvider, requestOrigin: string): string {
  const base = (process.env.APP_URL ?? requestOrigin).replace(/\/+$/, "");
  return `${base}/api/auth/oauth/${provider}/callback`;
}

function client(provider: OAuthProvider, requestOrigin: string) {
  const creds = credentials(provider);
  if (!creds) throw new Error("OAUTH_NOT_CONFIGURED");
  const redirectUri = getRedirectUri(provider, requestOrigin);
  return provider === "google"
    ? new Google(creds.clientId, creds.clientSecret, redirectUri)
    : new GitHub(creds.clientId, creds.clientSecret, redirectUri);
}

export type OAuthAuthorization = {
  url: URL;
  state: string;
  /** PKCE の検証用の値。Google だけで使う(GitHub の OAuth Apps は state で十分) */
  codeVerifier: string | null;
};

/** 認可画面(Google / GitHub のログイン画面)へのURLを作る */
export function createAuthorization(provider: OAuthProvider, requestOrigin: string): OAuthAuthorization {
  const state = generateState();
  if (provider === "google") {
    const codeVerifier = generateCodeVerifier();
    const url = (client("google", requestOrigin) as Google).createAuthorizationURL(state, codeVerifier, [
      "openid",
      "email",
      "profile",
    ]);
    url.searchParams.set("prompt", "select_account");
    return { url, state, codeVerifier };
  }
  const url = (client("github", requestOrigin) as GitHub).createAuthorizationURL(state, ["read:user", "user:email"]);
  return { url, state, codeVerifier: null };
}

/** 外部アカウントから取り出した、ShareWallet で使う情報 */
export type OAuthProfile = {
  provider: OAuthProvider;
  /** プロバイダ内で変わらない利用者ID(Google の sub、GitHub の数値ID) */
  providerAccountId: string;
  /** 確認済みのメールアドレス。確認済みのものが無ければ null */
  email: string | null;
  name: string;
};

type GoogleClaims = { sub: string; email?: string; email_verified?: boolean; name?: string };
type GitHubUser = { id: number; login: string; name: string | null };
type GitHubEmail = { email: string; primary: boolean; verified: boolean };

const GITHUB_HEADERS = (accessToken: string) => ({
  Authorization: `Bearer ${accessToken}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "ShareWallet",
});

/** 認可コードをトークンに交換し、外部アカウントの情報を取り出す */
export async function fetchOAuthProfile(
  provider: OAuthProvider,
  requestOrigin: string,
  code: string,
  codeVerifier: string | null,
): Promise<OAuthProfile> {
  if (provider === "google") {
    if (!codeVerifier) throw new Error("OAUTH_MISSING_VERIFIER");
    const tokens = await (client("google", requestOrigin) as Google).validateAuthorizationCode(code, codeVerifier);
    // IDトークンは Google のトークンエンドポイントから TLS で直接受け取ったものなので、
    // 署名検証なしで中身を読んでよい(OpenID Connect Core 3.1.3.7)
    const claims = decodeIdToken(tokens.idToken()) as GoogleClaims;
    const email = claims.email && claims.email_verified ? claims.email : null;
    return {
      provider,
      providerAccountId: claims.sub,
      email,
      name: claims.name?.trim() || email?.split("@")[0] || "ユーザー",
    };
  }

  const tokens = await (client("github", requestOrigin) as GitHub).validateAuthorizationCode(code);
  const headers = GITHUB_HEADERS(tokens.accessToken());
  const [userRes, emailsRes] = await Promise.all([
    fetch("https://api.github.com/user", { headers }),
    fetch("https://api.github.com/user/emails", { headers }),
  ]);
  if (!userRes.ok) throw new Error("OAUTH_PROFILE_FAILED");
  const user = (await userRes.json()) as GitHubUser;
  const emails = emailsRes.ok ? ((await emailsRes.json()) as GitHubEmail[]) : [];
  // 確認済みのメールアドレスのうち、主アドレスを優先する
  const verified = emails.filter((e) => e.verified);
  const email = (verified.find((e) => e.primary) ?? verified[0])?.email ?? null;
  return {
    provider,
    providerAccountId: String(user.id),
    email,
    name: user.name?.trim() || user.login,
  };
}

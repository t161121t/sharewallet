import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { routeParams } from "@/test/helpers";
import { GET } from "./route";

function start(provider: string, query = "") {
  return GET(new NextRequest(`http://localhost/api/auth/oauth/${provider}${query}`), routeParams({ provider }));
}

describe("GET /api/auth/oauth/:provider", () => {
  beforeEach(() => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "google-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-secret");
    vi.stubEnv("GITHUB_CLIENT_ID", "");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("Google の認可画面へ、state と PKCE 付きで送り出す", async () => {
    const res = await start("google", "?next=/invite/abc");
    const location = new URL(res.headers.get("location")!);

    expect(location.origin).toBe("https://accounts.google.com");
    expect(location.searchParams.get("client_id")).toBe("google-id");
    expect(location.searchParams.get("redirect_uri")).toBe("http://localhost/api/auth/oauth/google/callback");
    expect(location.searchParams.get("code_challenge_method")).toBe("S256");
    expect(location.searchParams.get("state")).toBe(res.cookies.get("sharewallet_oauth_state")?.value);
    expect(res.cookies.get("sharewallet_oauth_verifier")?.value).toBeTruthy();
    expect(res.cookies.get("sharewallet_oauth_next")?.value).toBe("/invite/abc");
  });

  it("移動先が別サイトなら /dashboard として保存する", async () => {
    const res = await start("google", "?next=https://evil.example.com");

    expect(res.cookies.get("sharewallet_oauth_next")?.value).toBe("/dashboard");
  });

  it("設定されていないプロバイダはログイン画面へ戻す", async () => {
    const res = await start("github");

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_unavailable");
  });

  it("知らないプロバイダはログイン画面へ戻す", async () => {
    const res = await start("twitter");

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_unavailable");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { routeParams } from "@/test/helpers";

const {
  mockFetchOAuthProfile,
  mockFindOrCreateOAuthUser,
  mockCreateToken,
  mockIssueRefreshToken,
  mockSetAuthCookies,
  mockConsumeRateLimit,
} = vi.hoisted(() => ({
  mockFetchOAuthProfile: vi.fn(),
  mockFindOrCreateOAuthUser: vi.fn(),
  mockCreateToken: vi.fn(),
  mockIssueRefreshToken: vi.fn(),
  mockSetAuthCookies: vi.fn(),
  mockConsumeRateLimit: vi.fn(),
}));

vi.mock("@/lib/oauth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/oauth")>("@/lib/oauth");
  return {
    ...actual,
    getConfiguredProviders: () => ({ google: true, github: true }),
    fetchOAuthProfile: mockFetchOAuthProfile,
  };
});

vi.mock("@/lib/oauthUser", async () => {
  const actual = await vi.importActual<typeof import("@/lib/oauthUser")>("@/lib/oauthUser");
  return { ...actual, findOrCreateOAuthUser: mockFindOrCreateOAuthUser };
});

vi.mock("@/lib/auth", () => ({
  createToken: mockCreateToken,
  issueRefreshToken: mockIssueRefreshToken,
  setAuthCookies: mockSetAuthCookies,
}));

vi.mock("@/lib/rateLimit", () => ({
  consumeRateLimit: mockConsumeRateLimit,
  getClientIp: () => "127.0.0.1",
}));

import { OAuthEmailRequiredError } from "@/lib/oauthUser";
import { GET } from "./route";

function callback(query: string, cookies: Record<string, string> = {}) {
  const req = new NextRequest(`http://localhost/api/auth/oauth/google/callback?${query}`);
  for (const [k, v] of Object.entries(cookies)) req.cookies.set(k, v);
  return GET(req, routeParams({ provider: "google" }));
}

const COOKIES = {
  sharewallet_oauth_state: "state-1",
  sharewallet_oauth_verifier: "verifier-1",
  sharewallet_oauth_next: "/invite/abc",
};

describe("GET /api/auth/oauth/:provider/callback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConsumeRateLimit.mockResolvedValue({ allowed: true });
    mockFetchOAuthProfile.mockResolvedValue({ provider: "google", providerAccountId: "sub", email: "a@b.c", name: "A" });
    mockFindOrCreateOAuthUser.mockResolvedValue({ user: { id: "user-1" }, created: false });
    mockCreateToken.mockResolvedValue("access");
    mockIssueRefreshToken.mockResolvedValue("refresh");
  });

  it("state がCookieと一致しなければログインさせない(CSRF対策)", async () => {
    const res = await callback("code=c&state=other", COOKIES);

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_failed");
    expect(mockFetchOAuthProfile).not.toHaveBeenCalled();
    expect(mockSetAuthCookies).not.toHaveBeenCalled();
  });

  it("state のCookieが無ければログインさせない", async () => {
    const res = await callback("code=c&state=state-1");

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_failed");
    expect(mockSetAuthCookies).not.toHaveBeenCalled();
  });

  it("利用者がキャンセルしたら、ログイン画面にキャンセルを伝える", async () => {
    const res = await callback("error=access_denied&state=state-1", COOKIES);

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_cancelled");
  });

  it("成功したら認証Cookieを発行し、元の画面へ戻る準備ページへ移動する", async () => {
    const res = await callback("code=c&state=state-1", COOKIES);

    expect(mockFetchOAuthProfile).toHaveBeenCalledWith("google", "http://localhost", "c", "verifier-1");
    expect(mockSetAuthCookies).toHaveBeenCalledWith(expect.anything(), "access", "refresh");
    expect(res.headers.get("location")).toBe("http://localhost/auth/complete?next=%2Finvite%2Fabc");
    // 一時Cookieは消す
    expect(res.cookies.get("sharewallet_oauth_state")?.value).toBe("");
  });

  it("移動先が別サイトを指していたら /dashboard にする", async () => {
    const res = await callback("code=c&state=state-1", { ...COOKIES, sharewallet_oauth_next: "//evil.example.com" });

    expect(res.headers.get("location")).toBe("http://localhost/auth/complete?next=%2Fdashboard");
  });

  it("確認済みメールアドレスが無いアカウントは、理由を付けてログイン画面へ戻す", async () => {
    mockFindOrCreateOAuthUser.mockRejectedValue(new OAuthEmailRequiredError());

    const res = await callback("code=c&state=state-1", COOKIES);

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_email_required");
    expect(mockSetAuthCookies).not.toHaveBeenCalled();
  });

  it("トークン交換などで失敗したら、ログイン画面へ戻す", async () => {
    mockFetchOAuthProfile.mockRejectedValue(new Error("network"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await callback("code=c&state=state-1", COOKIES);

    expect(res.headers.get("location")).toBe("http://localhost/login?error=oauth_failed");
  });
});

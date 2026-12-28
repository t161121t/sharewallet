import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockAccountFindUnique, mockAccountCreate, mockUserFindFirst, mockUserCreate } = vi.hoisted(() => ({
  mockAccountFindUnique: vi.fn(),
  mockAccountCreate: vi.fn(),
  mockUserFindFirst: vi.fn(),
  mockUserCreate: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    oAuthAccount: { findUnique: mockAccountFindUnique, create: mockAccountCreate },
    user: { findFirst: mockUserFindFirst, create: mockUserCreate },
  },
}));

import { OAuthEmailRequiredError, findOrCreateOAuthUser } from "./oauthUser";

const PROFILE = {
  provider: "google" as const,
  providerAccountId: "google-sub-1",
  email: "taro@example.com",
  name: "山田 太郎",
};
const USER = { id: "user-1", name: "太郎", email: "taro@example.com" };

describe("findOrCreateOAuthUser", () => {
  beforeEach(() => vi.clearAllMocks());

  it("紐付け済みの外部アカウントなら、そのユーザーを返す(メールアドレスでは探さない)", async () => {
    mockAccountFindUnique.mockResolvedValue({ user: USER });

    await expect(findOrCreateOAuthUser(PROFILE)).resolves.toEqual({ user: USER, created: false });
    expect(mockUserFindFirst).not.toHaveBeenCalled();
    expect(mockUserCreate).not.toHaveBeenCalled();
  });

  it("未紐付けで、確認済みメールアドレスが既存ユーザーと一致すれば紐付ける", async () => {
    mockAccountFindUnique.mockResolvedValue(null);
    mockUserFindFirst.mockResolvedValue(USER);

    await expect(findOrCreateOAuthUser(PROFILE)).resolves.toEqual({ user: USER, created: false });
    expect(mockUserFindFirst).toHaveBeenCalledWith({
      where: { email: { equals: "taro@example.com", mode: "insensitive" } },
    });
    expect(mockAccountCreate).toHaveBeenCalledWith({
      data: { userId: "user-1", provider: "google", providerAccountId: "google-sub-1" },
    });
    expect(mockUserCreate).not.toHaveBeenCalled();
  });

  it("どちらにも当たらなければ、パスワードなしのユーザーを作る", async () => {
    mockAccountFindUnique.mockResolvedValue(null);
    mockUserFindFirst.mockResolvedValue(null);
    mockUserCreate.mockResolvedValue({ ...USER, id: "user-2" });

    const result = await findOrCreateOAuthUser(PROFILE);

    expect(result.created).toBe(true);
    expect(mockUserCreate).toHaveBeenCalledWith({
      data: {
        name: "山田 太郎",
        email: "taro@example.com",
        passwordHash: null,
        oauthAccounts: { create: { provider: "google", providerAccountId: "google-sub-1" } },
      },
    });
  });

  it("確認済みのメールアドレスが無い外部アカウントは、紐付けも作成もしない(乗っ取り対策)", async () => {
    mockAccountFindUnique.mockResolvedValue(null);

    await expect(findOrCreateOAuthUser({ ...PROFILE, email: null })).rejects.toBeInstanceOf(OAuthEmailRequiredError);
    expect(mockUserFindFirst).not.toHaveBeenCalled();
    expect(mockAccountCreate).not.toHaveBeenCalled();
    expect(mockUserCreate).not.toHaveBeenCalled();
  });
});

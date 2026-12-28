import { prisma } from "@/lib/prisma";
import type { OAuthProfile } from "@/lib/oauth";

export class OAuthEmailRequiredError extends Error {
  constructor() {
    super("OAUTH_EMAIL_REQUIRED");
  }
}

/**
 * 外部アカウントに対応する ShareWallet のユーザーを探す。無ければ作る。
 *
 * 1. すでに紐付け済み(provider + providerAccountId)ならそのユーザー
 * 2. 未紐付けで、確認済みメールアドレスが既存ユーザーと一致すれば、そのユーザーに紐付ける
 *    (メールとパスワードで登録済みの人が、あとから Google でもログインできるようにするため)
 * 3. どちらでもなければ、パスワードなしのユーザーを新しく作る
 *
 * 2 と 3 は「プロバイダがメールアドレスの持ち主だと確認済み」の場合だけ行う。
 * 未確認のメールアドレスで紐付けると、他人のメールアドレスを名乗ったアカウントで
 * 既存ユーザーを乗っ取れてしまうため。
 */
export async function findOrCreateOAuthUser(profile: OAuthProfile) {
  const linked = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerAccountId: {
        provider: profile.provider,
        providerAccountId: profile.providerAccountId,
      },
    },
    include: { user: true },
  });
  if (linked) return { user: linked.user, created: false };

  if (!profile.email) throw new OAuthEmailRequiredError();

  const existing = await prisma.user.findFirst({
    where: { email: { equals: profile.email, mode: "insensitive" } },
  });
  if (existing) {
    await prisma.oAuthAccount.create({
      data: {
        userId: existing.id,
        provider: profile.provider,
        providerAccountId: profile.providerAccountId,
      },
    });
    return { user: existing, created: false };
  }

  const user = await prisma.user.create({
    data: {
      name: profile.name.slice(0, 50),
      email: profile.email,
      passwordHash: null,
      oauthAccounts: {
        create: { provider: profile.provider, providerAccountId: profile.providerAccountId },
      },
    },
  });
  return { user, created: true };
}

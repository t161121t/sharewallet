# 45. GoogleとGitHubでのログイン対応まとめ

## これは何のドキュメント？

メールアドレスとパスワードに加えて、**Googleアカウント・GitHubアカウントでもログイン・新規登録できる**ようにした記録です。

- 作業ブランチ: `oauth-login`(`design-polish` の上に積んだPR)
- 前のドキュメント: [36-JWTリフレッシュトークン実装まとめ](./36-JWTリフレッシュトークン実装まとめ.md)(今回のログインも、このとき作ったアクセストークン・リフレッシュトークンの仕組みにそのまま乗せています)、[44-売れる水準へのデザイン磨き込みまとめ](./44-売れる水準へのデザイン磨き込みまとめ.md)

---

## まず結論（今回できたこと）

- ログイン画面・新規登録画面に「Googleで続ける」「GitHubで続ける」ボタンを追加した
- 初めての人はそのままアカウントが作られ、メールアドレスで登録済みの人は同じアカウントに紐付く
- 招待リンクから来た人は、Google・GitHubでログインしたあと招待画面に戻る
- Google・GitHubだけで登録した人も、マイページからあとでパスワードを設定できる
- ボタンは、サーバーにクライアントID・シークレットを設定したサービスの分だけ表示される(未設定なら今までどおりの画面)

**まだ使えない理由**: Google Cloud・GitHub側で「OAuthアプリ」を作り、クライアントIDとシークレットを環境変数に入れる必要があります(下の「動かすための準備」)。また、DBに新しいテーブルを作るマイグレーションの適用が必要です。

---

## 背景 — なぜこの変更が必要だったか

新しく使う人にとって、メールアドレスとパスワードを決めて登録するのは大きな手間です。普段使っているGoogleアカウントで1タップで始められると、登録の途中でやめてしまう人を減らせます。収益化に向けて利用者を増やすうえで、効果の大きい改善です。ユーザーから「認証をGoogleとGitHubも用意して欲しい」と依頼がありました。

---

## 選択肢の比較

| 方法 | メリット | デメリット | 採用 |
| --- | --- | --- | --- |
| Clerk などの認証サービスに乗り換える | ログイン画面・ソーシャルログインがすぐ使える | 今の自前の認証(JWT・リフレッシュトークン・レート制限・パスワード変更)を全部作り直し、既存ユーザーの移行が必要。月額費用がかかる | |
| Better Auth / Auth.js に乗り換える | 自分のDBで完結する | 同じく、今のセッションの仕組みを置き換える大きな変更になる | |
| **今の認証のまま、OAuthの入り口だけを足す(arctic を使用)** | 既存ユーザー・既存のセッション処理はそのまま。変更が小さい。arctic が PKCE やトークン交換を正しく実装している | 外部アカウントの紐付けは自分で書く | ✅ |

`arctic` は、各サービスのOAuth 2.0の手順(認可URLの作成・PKCE・認可コードのトークン交換)だけを提供する小さなライブラリです。セッションの管理は持たないので、今のJWTの仕組みと組み合わせやすいです。

---

## 目的

**主目的**: Google・GitHubのアカウントで、安全にログイン・新規登録できるようにする。

**あえてやらなかったこと**

| やらなかったこと | 理由 |
| --- | --- |
| 認証サービス(Clerk など)への乗り換え | 上の比較のとおり。既存の仕組みを活かす |
| Googleのアイコンをプロフィールのアバターにする | アバターは今 Data URL で保存している。外部URLの画像を表示する設定(`next/image` の許可ドメイン)が必要になるため、別途 |
| マイページでの「連携の解除」 | 解除すると、パスワード未設定の人がログインできなくなる。安全な解除の条件を決めてから作る |
| LINE・Appleログイン | 依頼はGoogleとGitHub。同じ仕組みで後から足せる |

---

## 何を実装したか

### ログインの流れ

```
[ログイン画面] 「Googleで続ける」
   ↓ /api/auth/oauth/google?next=/invite/abc
[サーバー] state(合言葉)と PKCE の値を作り、httpOnly Cookie に保存して Google へ送り出す
   ↓
[Googleのログイン画面] アカウントを選ぶ
   ↓ /api/auth/oauth/google/callback?code=...&state=...
[サーバー] state がCookieと一致するか確認 → code をトークンに交換 → 利用者の情報を取得
          → ShareWallet のユーザーを探す/作る → いつものアクセストークン・リフレッシュトークンを発行
   ↓ /auth/complete?next=/invite/abc
[画面] プロフィールを読み込んで localStorage にキャッシュ → /invite/abc へ
```

### 1. DB — `prisma/schema.prisma`、`prisma/migrations/20261228000000_add_oauth_accounts/`

```prisma
model User {
  /// Google・GitHubだけで登録した人はパスワードを持たないので null
  passwordHash String?  @map("password_hash")
  oauthAccounts OAuthAccount[]
  ...
}

model OAuthAccount {
  id                String   @id @default(cuid())
  userId            String   @map("user_id")
  provider          String              // "google" | "github"
  providerAccountId String   @map("provider_account_id")
  createdAt         DateTime @default(now()) @map("created_at")
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
  @@map("oauth_accounts")
}
```

2回目以降のログインは、メールアドレスではなく `provider + providerAccountId`(Googleの `sub`、GitHubの数値ID)で照合します。メールアドレスは外部サービス側で変更できるためです。

### 2. OAuthの設定とプロフィール取得 — `src/lib/oauth.ts`

- `getConfiguredProviders()`: 環境変数がそろっているサービスだけ `true`
- `createAuthorization()`: 認可URLを作る。Googleは PKCE(`code_challenge_method=S256`)付き、`prompt=select_account` でアカウントを選ばせる
- `fetchOAuthProfile()`: 認可コードをトークンに交換し、利用者の情報を取り出す
  - Google: IDトークンの `sub`・`email`・`email_verified`・`name`
  - GitHub: `/user` と `/user/emails`。**確認済み(verified)** のメールアドレスのうち、主アドレスを優先

### 3. ユーザーを探す/作る — `src/lib/oauthUser.ts`

```ts
// 1. 紐付け済みならそのユーザー
const linked = await prisma.oAuthAccount.findUnique({ where: { provider_providerAccountId: {...} }, include: { user: true } });
if (linked) return { user: linked.user, created: false };

// 確認済みのメールアドレスが無ければ、ここで止める
if (!profile.email) throw new OAuthEmailRequiredError();

// 2. 同じメールアドレスの既存ユーザーがいれば紐付ける
const existing = await prisma.user.findFirst({ where: { email: { equals: profile.email, mode: "insensitive" } } });
if (existing) { await prisma.oAuthAccount.create({...}); return { user: existing, created: false }; }

// 3. いなければパスワードなしで作る
const user = await prisma.user.create({ data: { name, email, passwordHash: null, oauthAccounts: { create: {...} } } });
```

**紐付けは「確認済みのメールアドレス」のときだけ** 行います。未確認のメールアドレスで紐付けると、他人のメールアドレスを名乗ったGitHubアカウントを作るだけで、その人のShareWalletアカウントに入れてしまうためです。

### 4. API — `src/app/api/auth/`

| ルート | 役割 |
| --- | --- |
| `GET /api/auth/providers` | 使えるサービス(`{ google: true, github: false }` など)。ボタンの表示に使う |
| `GET /api/auth/oauth/[provider]` | 認可画面へ送り出す。state・PKCEの値・戻り先を10分だけ有効な httpOnly Cookie に保存 |
| `GET /api/auth/oauth/[provider]/callback` | state の照合、トークン交換、ユーザーの検索/作成、ログイン。失敗時は `/login?error=...` |

安全のための工夫:

- **state の照合**(CSRF対策): このブラウザで始めたログインでなければ受け付けない
- **PKCE**(Google): 認可コードが途中で盗まれても、それだけではトークンに交換できない
- **戻り先の検査**(`src/lib/safeRedirect.ts` の `sanitizeNextPath`): `/` で始まる自サイト内のパスだけを許可し、`//evil.com` などは `/dashboard` にする(オープンリダイレクト対策)。既存のログイン画面の `?redirect=` にも同じ検査を入れた
- **レート制限**: コールバックはIPごとに15分で30回まで
- 一時Cookieは `path=/api/auth/oauth`・`SameSite=Lax`・10分。終わったら消す

### 5. 画面

- `src/components/ui/SocialLoginButtons.tsx`: `/api/auth/providers` を見て、使えるサービスのボタンだけを出す。1つも無ければ何も出さない
- ログイン・新規登録画面: ボタンを上に置き、「または」でメールアドレスのフォームと区切る。`?error=` があれば理由を表示(キャンセルした、確認済みメールアドレスが無い、など)
- `src/app/auth/complete/page.tsx`: ログイン直後にプロフィールを読み込んでキャッシュし、元の画面へ移動
- マイページ: パスワード未設定の人には「パスワード設定」として、現在のパスワード欄なしで出す

### 6. パスワードが無いユーザーへの対応

| 場所 | 変更 |
| --- | --- |
| `POST /api/auth/login` | `passwordHash` が null なら常に失敗(bcrypt の照合もしない) |
| `GET /api/users/me` | `hasPassword` を返す |
| `PUT /api/users/me/password` | パスワード未設定なら、現在のパスワードなしで設定できる。設定済みなら今までどおり必須 |

---

## 動かすための準備

### 1. Google

1. Google Cloud Console → 「APIとサービス」→「認証情報」→「OAuth クライアント ID を作成」(種類: ウェブアプリケーション)
2. 「承認済みのリダイレクト URI」に追加
   - 開発: `http://localhost:3000/api/auth/oauth/google/callback`
   - 本番: `https://<本番ドメイン>/api/auth/oauth/google/callback`
3. 「OAuth 同意画面」でアプリ名などを設定(公開前は「テストユーザー」に自分を追加)

### 2. GitHub

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
2. 「Authorization callback URL」: `https://<本番ドメイン>/api/auth/oauth/github/callback`(GitHubは1アプリにつき1つなので、開発用は別のアプリを作る)

### 3. 環境変数(`.env`、Vercelでは Project Settings → Environment Variables)

```env
APP_URL="https://<本番ドメイン>"   # 開発では http://localhost:3000(未設定ならリクエストのURL)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
```

### 4. DBのマイグレーション

```bash
npx prisma migrate deploy
```

`users.password_hash` の NOT NULL を外し、`oauth_accounts` テーブルを作ります。既存のデータは変わりません。

---

## 変更ファイル一覧

| ファイル | 変更内容 |
| --- | --- |
| `prisma/schema.prisma` | `passwordHash` を null 可に、`OAuthAccount` を追加 |
| `prisma/migrations/20261228000000_add_oauth_accounts/migration.sql` | 新規。上のマイグレーション |
| `src/lib/oauth.ts` | 新規。OAuthの設定・認可URL・プロフィール取得 |
| `src/lib/oauthUser.ts` / `.test.ts` | 新規。ユーザーの検索/紐付け/作成とテスト4件 |
| `src/lib/safeRedirect.ts` / `.test.ts` | 新規。戻り先の検査とテスト4件 |
| `src/app/api/auth/providers/route.ts` | 新規。使えるサービスの一覧 |
| `src/app/api/auth/oauth/[provider]/route.ts` / `.test.ts` | 新規。認可画面へ送り出す。テスト4件 |
| `src/app/api/auth/oauth/[provider]/callback/route.ts` / `.test.ts` | 新規。コールバック。テスト7件 |
| `src/app/api/auth/oauth/[provider]/cookies.ts` | 新規。一時Cookieの設定 |
| `src/app/auth/complete/page.tsx` | 新規。ログイン直後の画面 |
| `src/components/ui/SocialLoginButtons.tsx` | 新規。Google・GitHubのボタン |
| `src/app/login/page.tsx`、`src/app/register/page.tsx` | ボタン・エラー表示・戻り先の検査 |
| `src/app/profile/page.tsx` | パスワード未設定の人向けの「パスワード設定」 |
| `src/app/api/auth/login/route.ts` / `.test.ts` | パスワード未設定の人はパスワードでログインできない。テスト1件 |
| `src/app/api/users/me/route.ts`、`src/types/index.ts` | `hasPassword` |
| `src/app/api/users/me/password/route.ts` / `.test.ts` | パスワード未設定の人の初回設定。テスト2件 |
| `.env.example` | 新しい環境変数 |
| `package.json` / `package-lock.json` | `arctic` を追加 |

---

## 動作確認

```bash
npx tsc --noEmit        # エラーなし(未追跡の重複ファイルを除く)
npx eslint src          # エラー0件
npx vitest run          # 127件すべて成功(今回22件追加)
```

| 確認内容 | 結果 |
| --- | --- |
| `/api/auth/providers`(環境変数なし) | `{"google":false,"github":false}`、ログイン画面にボタンは出ない |
| `/api/auth/oauth/google`(環境変数なし) | `/login?error=oauth_unavailable` へ戻る |
| ボタンが出る状態(providers をダミーで true) | ログイン・新規登録画面にボタンが出る。招待から来た場合は `?next=/invite/...` が付く |
| `/login?error=oauth_cancelled` | 「ログインがキャンセルされました」を表示 |
| 自動テスト | state の不一致・Cookie無し・キャンセル・成功・別サイトへの戻り先・未確認メール・交換失敗 / Google の認可URL(PKCE・state・redirect_uri) / ユーザーの紐付け・作成 |

**まだ確認できていないこと**: 本物のGoogle・GitHubのOAuthアプリでの通しの確認(クライアントIDがまだ無いため)と、マイグレーションの本番DBへの適用。

---

## 今後の拡張候補

| 優先度 | 内容 |
| --- | --- |
| 高 | 本物のOAuthアプリでの通しの確認(Google・GitHubそれぞれ) |
| 中 | マイページに「連携中のアカウント」表示と、安全な連携解除(パスワード設定済み、または他の連携がある場合だけ) |
| 中 | Googleのプロフィール画像を、初回だけアバターに取り込む |
| 低 | LINEログイン(日本の2人利用・サークルでは利用者が多い)、Appleでサインイン |

---

## よくある質問

### Q. Googleで登録した人がパスワードを忘れたら？

もともとパスワードを持っていないので、Googleでログインすれば入れます。マイページで後からパスワードを設定することもできます。

### Q. メールアドレスで登録済みの人がGoogleでログインしたら、アカウントが2つになる？

なりません。Google側で確認済みのメールアドレスが一致すれば、既存のアカウントに紐付けます(大文字・小文字の違いも同じとみなします)。

### Q. GitHubでログインしたら「確認済みのメールアドレスがあるアカウントで…」と出た

GitHubのアカウントに、確認済み(verified)のメールアドレスがありません。GitHubの Settings → Emails でメールアドレスを確認してから、もう一度試してください。

### Q. 「redirect_uri_mismatch」と出る

Google Cloud・GitHubに登録したコールバックURLと、実際のURLが1文字でも違うと出ます。`APP_URL` の値(末尾の `/` の有無、`http`/`https`、ポート番号)と、登録したURLを見比べてください。

### Q. なぜ IDトークンの署名を検証していないの？

IDトークンを、Googleのトークンエンドポイントから TLS で直接受け取っているためです。OpenID Connect の仕様(Core 3.1.3.7)でも、この場合は署名検証を省略してよいとされています。

---

## 関連ドキュメント

- 前の作業: [36-JWTリフレッシュトークン実装まとめ](./36-JWTリフレッシュトークン実装まとめ.md)、[44-売れる水準へのデザイン磨き込みまとめ](./44-売れる水準へのデザイン磨き込みまとめ.md)
- 主要ファイル: `src/lib/oauth.ts`、`src/lib/oauthUser.ts`、`src/app/api/auth/oauth/[provider]/callback/route.ts`
- 外部ドキュメント
  - arctic: https://arcticjs.dev/
  - Google OAuth 2.0(ウェブサーバー): https://developers.google.com/identity/protocols/oauth2/web-server
  - GitHub OAuth Apps: https://docs.github.com/ja/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
  - OAuth 2.0 PKCE(RFC 7636): https://datatracker.ietf.org/doc/html/rfc7636

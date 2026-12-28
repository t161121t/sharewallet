# 41. 業務SaaS風UIへの刷新とStorybook導入まとめ

## これは何のドキュメント？

アプリ全体の見た目を、iOS風(Konsta UI)から **freee・楽楽精算のような業務SaaS風** に作り直した記録です。あわせて、**共通コンポーネントを `src/components/ui/` に整備**し、それらをカタログとして確認できる **Storybook** を導入しました。

- 作業ブランチ: `saas-ui-redesign`(PR #62 `16-expense-edit-usability` の上に作成)
- 前のドキュメント: [38-アプリ全体のiOS風デザイン刷新まとめ](./38-アプリ全体のiOS風デザイン刷新まとめ.md)(Konsta UIを入れたとき)、[39-支出履歴の編集をもっと使いやすくまとめ](./39-支出履歴の編集をもっと使いやすくまとめ.md)(PR #62)
- 今回は38で入れた Konsta UI を外し、自前のデザインシステムに置き換えています
- 次のドキュメント: [42-キーボード操作への対応まとめ](./42-キーボード操作への対応まとめ.md)、[43-全角半角どちらでも入力できるようにまとめ](./43-全角半角どちらでも入力できるようにまとめ.md)(このPRの上に積んだ別PR)

---

## まず結論（今回できたこと）

- 画面全体を **白・薄いグレー・青** を基調にした業務SaaS風のデザインに変更した
- **PC幅では左サイドバー、スマホ幅では上部ヘッダー+下部タブ** の画面構成(`AppShell`)にした
- 入力欄に **「必須」「任意」バッジ**、ページ上部に **タイトル+説明+操作ボタン**(`PageHeader`)を付けた
- ボタン・入力欄・カード・バッジ・モーダルなどの共通コンポーネントを整備した(`src/components/ui/` に新規17個+作り直し5個、`src/components/layout/` に新規4個+作り直し2個)
- 3画面に重複していた処理(カテゴリ色・金額表示・画像の切り抜き・月送り)を **共通化** した
- **Storybook 11**(`@storybook/nextjs-vite`)を導入し、**66個のstory** を作成した
- Konsta UI と framer-motion を依存から外した(`tailwind-merge` を追加)
- ロゴ(ハートの財布)とコインの飾りは前回の作業で非表示にしたまま、文字ロゴ(`Wordmark`)に置き換えた

```bash
npm run storybook        # http://localhost:6006 でカタログを表示
npx tsc --noEmit         # 本体のエラーなし(※管理外の「page 2.tsx」等の複製ファイルのみエラー。FAQ参照)
npx eslint src .storybook # エラーなし
npm test                 # Test Files 11 passed / Tests 98 passed
npx next build           # 成功
npm run build-storybook  # 成功
```

---

## 背景 — なぜこの変更が必要だったか

1. **見た目の方向性を変えたい**: 「freeeやラクスのようなSaaSっぽいUIにしたい」という要望があった。38で入れたiOS風(大きな角丸・ゴールド・Large Title)は、家計簿アプリとしてはかわいらしい一方、「お金を正確に管理する道具」としての信頼感・情報の見やすさが弱かった
2. **共通部品が育っていなかった**: `PrimaryButton` `TextInput` `Card` などはあったが、各画面で `<input className="w-full h-13 rounded-xl ...">` のような同じスタイルの直書きが繰り返されていた。カテゴリの色表(`CATEGORY_COLORS`)はダッシュボード・分析・履歴の3ファイルに、画像の正方形切り抜き処理はプロフィール・グループ作成・グループ設定の3ファイルに、それぞれコピーされていた
3. **部品を単体で確認する場所がなかった**: DBにつながらない状態ではログイン後の画面を見られず、部品の見た目を確かめる手段がなかった
4. **画面への入口がなかった**: グループ設定・グループ作成の画面へ移動するリンクが、どこにもなかった(URLを直接打つしかなかった)

---

## 選択肢の比較

### UI部品をどう用意するか

| 案 | メリット | デメリット | 採用 |
| --- | --- | --- | --- |
| Konsta UI を使い続け、色だけ変える | 変更が少ない | Konstaは「iOS/Androidのネイティブ風」が目的の部品集で、業務SaaSの見た目(小さな角丸・表・サイドバー)とは方向が逆。上書きCSSが増えて保守しづらい | ✕ |
| shadcn/ui などを導入する | 部品が豊富 | Radix UI など依存が増える。生成されたコードの量が多く、学習用としては追いにくい | ✕ |
| **Tailwind CSS で自前の共通部品を作る** | 必要な部品だけを小さく作れる。デザインの値を `globals.css` に集約できる。Storybookで1つずつ説明できる | 最初に作る手間がかかる | ◯ |

### Storybook のビルド方式

| 案 | メリット | デメリット | 採用 |
| --- | --- | --- | --- |
| `@storybook/nextjs`(webpack) | 実績が多い | 起動が遅い。Tailwind v4 との組み合わせで設定が増える | ✕ |
| **`@storybook/nextjs-vite`(Vite)** | 起動・再読み込みが速い。`postcss.config.mjs` をそのまま読むので Tailwind v4 が追加設定なしで動く。`next/navigation` `next/font` のモックも付いている | Vite が依存に増える | ◯ |

---

## 目的

**主目的**: 業務SaaSらしい「落ち着いて・正確で・迷わない」画面にすること。そして、その見た目を共通部品+Storybookとして再利用できる形にすること。

| あえてやらなかったこと | 理由 |
| --- | --- |
| ダークモード対応 | freee・楽楽精算などの業務SaaSはライトテーマのみが一般的。両対応は色の指定が倍になるため、今回は外した(`ThemeSync` も削除)。必要になったら `globals.css` のトークンを切り替える方式で追加できる |
| ロゴのデザインし直し | 直前の作業で「ロゴは一旦なくす」と決めたため、文字だけのロゴ(`Wordmark`)にとどめた。`ShareWalletLogo.tsx` などのファイルは残してある |
| グループ一覧ページの新設 | サイドバーに「精算」「グループ設定」「グループを作成」の入口を足すだけにした。複数グループの一覧・切り替え画面は別の作業として切り出す |
| 画面遷移のアニメーション | 業務SaaSでは「すぐ切り替わる」ことを優先するため、framer-motion による画面のフェード演出は外した(モーダルの出現だけCSSアニメーションを残した) |
| APIやデータ構造の変更 | 見た目の作業に絞るため、`src/lib/apiClient.ts` やAPIルートには手を入れていない |

---

## 何を実装したか

### 1. デザインの基本値(デザイントークン) — `src/app/globals.css`

色・角丸・影・フォントを `@theme` にまとめました。Tailwind CSS v4 では、ここに書いた値がそのまま `bg-primary` `text-primary-700` `bg-canvas` のようなクラスとして使えるようになります。

```css
@theme {
  --color-primary-50: #eff5ff;
  /* … 100〜900 … */
  --color-primary-600: #2553eb;
  --color-primary: var(--color-primary-600);

  /* アプリ全体の背景(カードの白と区別できる薄いグレー) */
  --color-canvas: #f5f7fa;

  --radius-control: 0.375rem; /* 入力・ボタン 6px */
  --radius-card: 0.5rem;      /* カード 8px */

  --shadow-card: 0 1px 2px 0 rgb(15 23 42 / 0.04);
  --font-sans: var(--font-noto-sans-jp), "Hiragino Kaku Gothic ProN", ...;
}
```

| 項目 | 以前(iOS風) | 今回(SaaS風) |
| --- | --- | --- |
| ブランドカラー | ゴールド `#c9a227` | ネイビー `#1f3a68` + 黄色 `#ffc928`(10章) |
| 背景 | クリーム `#faf8f5` | クールグレー `#f5f7fa` |
| 角丸 | 20px(カード)・全丸ボタン | 8px(カード)・6px(ボタン) |
| 文字色 | 茶系のグレーを直書き | Tailwind標準の `slate` |
| フォント | Geist(英字用) | Noto Sans JP(日本語用) |
| 区切り | 影・大きな余白 | 1pxの枠線 |

フォントは `src/app/layout.tsx` で `next/font/google` の `Noto_Sans_JP` を読み込み、CSS変数 `--font-noto-sans-jp` 経由で `--font-sans` に渡しています。

### 2. 共通コンポーネント — `src/components/ui/`

| コンポーネント | 役割 | 主なprops |
| --- | --- | --- |
| `Button` | ボタン。`href` を渡すと `<Link>` になる | `variant`(primary/secondary/outline/ghost/danger/dangerOutline)、`size`、`loading`、`leftIcon`、`fullWidth` |
| `IconButton` | アイコンだけのボタン(編集・削除・月送り) | `icon`、`aria-label`(必須)、`tone` |
| `FormField` | ラベル+必須/任意バッジ+補足+エラーの枠 | `label`、`required`、`optional`、`hint`、`error` |
| `Input` / `Select` | 入力欄・プルダウン本体 | `invalid`、`suffix`(「円」など) / `options`、`placeholder` |
| `TextField` | `FormField` + `Input` のセット(旧 `TextInput` の後継) | `label`、`value`、`onChange(value)` |
| `GenreSelect` | ジャンル選択(`FormField` + `Select`) | `value`、`onChange`、`required` |
| `ColorPalette` | 色を1つ選ぶ(ラジオボタンとして読み上げ可能) | `value`、`onChange`、`colors` |
| `ImagePicker` | 画像を選んで正方形に切り抜く | `preview`、`hasImage`、`onChange(dataUrl)` |
| `Card` | 白いカード。見出し・操作・フッターを持てる | `title`、`description`、`actions`、`footer`、`padding` |
| `StatCard` | 金額などの指標を大きく見せる | `label`、`value`、`sub`、`badge`、`emphasis` |
| `Badge` / `Alert` | 小さなラベル / お知らせの帯 | `tone` |
| `EmptyState` | 0件のときの案内 | `icon`、`title`、`description`、`action` |
| `List` / `ListItem` | 区切り線つきの行リスト | `leading`、`title`、`description`、`trailing`、`href` |
| `Modal` | スマホでは下からのシート、PCでは中央のダイアログ | `open`、`onClose`、`title`、`footer` |
| `MonthNavigator` | 「‹ 2026年12月 ›」の月送り | `value`、`onChange` |
| `CategoryIconTile` | カテゴリ色のタイル+アイコン | `category`、`size` |
| `Spinner` / `Wordmark` | 読み込み中 / 文字ロゴ | — |

例として `Button` は、見た目の種類を表(オブジェクト)で持ち、propsから組み立てています。

```tsx
const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-700 active:bg-primary-800 shadow-[var(--shadow-card)]",
  secondary: "bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200",
  outline: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 active:bg-slate-100",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
  dangerOutline: "bg-white text-red-600 border border-red-300 hover:bg-red-50 active:bg-red-100",
};

export default function Button(props: ButtonProps) {
  if ("href" in props && props.href !== undefined) {
    // href があれば Next.js の <Link> として描画
    ...
  }
  ...
  return (
    <button type={type} className={buttonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner size={size === "sm" ? 14 : 16} label="処理中" /> : leftIcon}
      <span>{children}</span>
    </button>
  );
}
```

`FormField` は、日本の業務SaaSでよく見る「必須」「任意」バッジを出します。

```tsx
{required && (
  <span className="rounded-sm bg-red-50 px-1.5 py-px text-[11px] font-bold leading-4 text-red-600">必須</span>
)}
{optional && (
  <span className="rounded-sm bg-slate-100 px-1.5 py-px text-[11px] font-bold leading-4 text-slate-500">任意</span>
)}
```

### 3. クラスの上書きを正しく効かせる — `src/lib/cn.ts`

共通部品に `className` を渡して見た目を少し変えたいとき、たとえば `<Button variant="ghost" className="text-primary-700">` のように書きます。単純に文字列をつなぐだけだと、`text-slate-700`(元のクラス)と `text-primary-700`(追加したクラス)が両方残ります。この場合、どちらが効くかはCSSファイル内の並び順で決まり、書いた順ではありません。実際にスクリーンショットで確認したところ、「すべての履歴を見る」が青にならず、スマホで隠したいボタンも表示されたままでした。そこで `tailwind-merge` を使い、**後から渡したクラスが同じ種類のクラスを上書きする** ようにしました。

```ts
import { twMerge } from "tailwind-merge";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(" "));
}
// cn("inline-flex", "hidden sm:inline-flex") → "hidden sm:inline-flex"
```

### 4. 重複していた処理の共通化 — `src/lib/`

| ファイル | 中身 | 以前の重複箇所 |
| --- | --- | --- |
| `categories.ts` | `CATEGORY_COLORS`、`categoryColor()` | dashboard / analysis / history の3ファイル |
| `format.ts` | `formatYen()`、`formatMonthDayWithWeekday()`、`formatTime()`、`WEEKDAYS` | dashboard / analysis / history |
| `image.ts` | `cropImageToSquareDataUrl()`、`validateImageFile()` | profile / groups/new / groups/settings |

`MonthNavigator.tsx` の `shiftMonth()` も、dashboard と analysis にあった同じ関数をまとめたものです。

### 5. 画面の骨組み — `src/components/layout/`

| ファイル | 役割 |
| --- | --- |
| `AppShell.tsx` | ログイン後の画面の枠。PC幅(`lg` = 1024px以上)では左にサイドバー、スマホ幅では上に白いヘッダー、下にタブ |
| `Sidebar.tsx` | ホーム・支出を入力・支出履歴・分析に加え、「グループ」欄に **精算・グループ設定・グループを作成** の入口。下部にログイン中のユーザー |
| `BottomNav.tsx` | スマホ用の下部タブ。選択中のタブの上に青い線 |
| `navigation.tsx` | サイドバーとタブで共通のメニュー定義(`MAIN_NAV`) |
| `useShellState.ts` | ログイン中ユーザー・選択中グループを localStorage から読むフック |
| `PageHeader.tsx` | ページのタイトル・説明・操作ボタン・「‹ 戻る」リンク |
| `AuthLayout.tsx` | ログイン・新規登録・招待画面の枠(上部ヘッダー+中央のカード) |
| `RouteLoading.tsx` | 読み込み中の表示。`withShell` でサイドバー込みにできる |

各画面はおおむね次の形にそろいました。

```tsx
<AppShell>
  <PageHeader
    title="支出履歴"
    description="渋谷シェアハウス の支出一覧"
    actions={<Button href={`/groups/${groupId}/settlement`}>精算を確認</Button>}
  />
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <StatCard emphasis label="合計支出" value={formatYen(total)} />
    ...
  </div>
  <Card padding="none" title="明細">...</Card>
</AppShell>
```

削除したもの: `ScreenContainer` `Header`(Konsta の Navbar) `KonstaProvider` `ThemeSync` `PageTransition` `PrimaryButton` `TextInput` `ListRow` `Logo` `GroupBanner`

### 6. 画面ごとの変更

| 画面 | 主な変更 |
| --- | --- |
| `/`(ルート) | 金色のスプラッシュ演出をやめ、ログイン済みなら `/dashboard`、未ログインなら `/home` へすぐ振り分ける |
| `/home` | サービス紹介ページ(見出し・1行の説明・「はじめる」「ログイン」だけのシンプルな構成) |
| `/login` `/register` | `AuthLayout` + カード。`<form onSubmit>` にしてEnterキーで送信できるようにした。`autoComplete` を指定してパスワード管理ツールが効くようにした |
| `/dashboard` | 指標カード3つ(今月の支出・件数・記録した日)、カレンダーと明細をPCでは横並び |
| `/expense` | 「記録先のグループ」「支出の内容」「負担割合」の3つのカードに分け、PCでは2列。金額は3桁区切り+「円」 |
| `/expense/history` | PCでは表形式(内容/支払った人/金額/操作)、スマホでは1行に収まるリスト。日付ごとに件数と小計。編集は `Modal`。ヘッダーに「グループ設定」「精算を確認」 |
| `/analysis` | 指標カード3つ、カテゴリ別の内訳(割合%付き)と6か月の推移をPCでは横並び |
| `/profile` | 「プロフィール」「パスワード変更」の2カード。保存ボタンは各カードのフッター。ログアウトはページ右上 |
| `/groups/new` `/groups/[id]/settings` | 基本情報・メンバー(役割バッジ付き)・招待リンク・削除(赤枠のカード)に分けた |
| `/groups/[id]/settlement` | 精算方法を番号付きのリストに、残高内訳をリストに |
| `/invite/[token]` | `AuthLayout` + カード。無効・期限切れは `EmptyState` |

### 7. Storybook — `.storybook/` と `*.stories.tsx`

`npx storybook@11.1.0 init --type nextjs --builder vite --features docs a11y` で導入し、サンプルのstory(`src/stories/`)は削除しました。

`.storybook/preview.tsx` では、アプリと同じCSS・フォントを読み込み、App Routerのモックを有効にしています。

```tsx
import { Noto_Sans_JP } from "next/font/google";
import "../src/app/globals.css";

const notoSansJp = Noto_Sans_JP({ variable: "--font-noto-sans-jp", weight: ["400", "500", "700"], subsets: ["latin"] });

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [(Story) => <div className={`${notoSansJp.variable} font-sans text-slate-900`}><Story /></div>],
  parameters: {
    nextjs: { appDirectory: true }, // useRouter / usePathname をモック
    backgrounds: { options: { canvas: { name: "キャンバス(アプリ背景)", value: "#f5f7fa" }, ... } },
    a11y: { test: "todo" },
  },
  initialGlobals: { backgrounds: { value: "canvas" } },
});
```

storyは部品の隣に置いています(例: `Button.tsx` と `Button.stories.tsx`)。`AppShell` のstoryでは、サイドバーにユーザー名を出すため `beforeEach` で localStorage にダミーのユーザーを入れています。

```tsx
beforeEach: () => {
  localStorage.setItem("sharewallet_user", JSON.stringify({ id: "u1", name: "田中 太郎", email: "tanaka@example.com", color: "#2553eb" }));
  localStorage.setItem("sharewallet_selected_group_id", "g1");
},
```

`src/components/Introduction.mdx` には、色・角丸・ボタンの使い分けなどの基本ルールをまとめました(Storybookの「はじめに」)。

Storybook導入時に自動で変わったファイル:

- `package.json`: `storybook` / `build-storybook` スクリプトと devDependencies を追加。`vite` が `"latest"` で入ったため `^8.1.3` に固定した
- `eslint.config.mjs`: `eslint-plugin-storybook` を追加
- `postcss.config.mjs`: プラグイン指定が配列から `{ "@tailwindcss/postcss": {} }` のオブジェクト形式に変わった(Viteが読める形式。Next.jsでも同じように動く)
- `.gitignore`: `*storybook.log` と `storybook-static` を追加

### 8. 画面の文字を減らした(フィードバック対応)

「文字が多い」「AIっぽい」という指摘を受けて、説明文を削りました。

- 各ページ見出しの下の説明文(例:「月ごとの支出をカレンダーで確認できます。」)を削除。支出履歴・精算・グループ設定ではグループ名だけを残した
- カードの補足説明(例:「日付を選ぶと、その日の明細を表示します」)、入力欄の補足(例:「グループのメンバーに表示されます」)を削除
- ラベルを短くした(「記録先のグループ」→「グループ」、「この内容で登録する」→「登録する」、「支出履歴に戻る」→「支出履歴」など)
- トップページは説明を1行にし、特長カード3つは削除

画面を見れば分かることは書かない、という方針です。

### 9. ツールチップ

説明文を消した代わりに、必要な補足はツールチップに移しました。

| 部品 | 使い方 |
| --- | --- |
| `Tooltip` | 子要素にマウスを乗せる・フォーカスすると吹き出しを出す。CSSの `group-hover` / `group-focus-within` だけで切り替えている |
| `InfoTip` | 見出しの横の「ⓘ」。`Card` と `StatCard` の `info` propに文字を渡すと自動で付く |
| `IconButton` | `aria-label`(または `tooltip` に渡した短い文言)を自動でツールチップに出す。画面の右端にあるボタンは `tooltipAlign="end"` ではみ出しを防ぐ |

```tsx
<Card title="残高" info="プラスは受け取る額、マイナスは支払う額です">...</Card>
<IconButton aria-label="この支出を削除" tooltip="削除" tooltipAlign="end" tone="danger" icon={<Trash2 size={15} />} />
```

アイコンボタンでは、ツールチップの文言が `aria-label` と同じになります。そのため `describe={false}` で読み上げ用の関連付けをせず、二重に読み上げられないようにしています。

### 10. 配色を「銀行のようなネイビー+黄色」に、ログイン系をカード型に

フィードバックを受けて、配色とログイン前の画面を変えました。

**配色**

| トークン | 色 | 使う場所 |
| --- | --- | --- |
| `primary`(ネイビー) | `#1f3a68`(サイドバーは `primary-900` = `#0e1b33`) | サイドバー・スマホの上部ヘッダー・選択中の日付・リンク |
| `accent`(黄色) | `#ffc928` | 主要ボタン・指標カードの左線・タブの選択印・カレンダーの記録あり印・ロゴの「Wallet」 |

黄色の上に白い文字を置くと読みにくいので、主要ボタン(`Button` の `primary`)は **黄色の背景にネイビーの文字** にしました。色の値は `globals.css` の `@theme` だけで変えています。サイドバー用の `Wordmark` には、濃い背景向けの `tone="onDark"` を追加しました。

**ログイン前の画面**

`AuthLayout` を作り直し、トップ・ログイン・新規登録・招待を同じ見た目にそろえました。白→薄い黄色のグラデーション背景に丸い飾りを3つ置き、中央の白いカードにロゴ・見出し・フォーム・注記を載せています。上部の白いヘッダーバーはなくしました。`title` / `description` / `note` をpropsで渡します。

```tsx
<AuthLayout title="ログイン" description="メールアドレスでログインしてください" note={<>はじめての方は <Link href="/register">新規登録</Link></>}>
  <LoginForm />
</AuthLayout>
```

### 11. PC画面の上部ヘッダー

PC幅(lg以上)で、サイドバーの右側の上に白いヘッダー(`TopBar.tsx`)を置きました。左に今いる画面名、右に「支出を入力」ボタンとユーザーメニュー(`UserMenu.tsx`)があります。サイドバーの一番下にあったユーザー表示は、ヘッダーに移したので外しました。ホーム画面にあった「支出を入力」ボタンは、ヘッダーと重なるのでPC幅では隠しています。

ユーザーメニューは、Enterで開いて↑↓で項目を移動、Escで閉じられます。メニューの外をクリックしても閉じます。

---

## 変更ファイル一覧

| 種別 | ファイル | 内容 |
| --- | --- | --- |
| 変更 | `src/app/globals.css` | デザイントークンを業務SaaS風に置き換え。Konsta UIのCSSとダークモードを削除 |
| 変更 | `src/app/layout.tsx` | Noto Sans JP を読み込み。KonstaProvider・ThemeSync を外した |
| 変更 | `src/app/page.tsx` | スプラッシュ演出から振り分け処理に変更 |
| 変更 | `src/app/home/page.tsx` | サービス紹介ページに変更 |
| 変更 | `src/app/{login,register}/page.tsx` | `AuthLayout` + `TextField` + `Button` に置き換え |
| 変更 | `src/app/{dashboard,analysis,expense,expense/history,profile}/page.tsx` | `AppShell` + 共通部品に置き換え |
| 変更 | `src/app/groups/{new,[groupId]/settings,[groupId]/settlement}/page.tsx` | 同上 |
| 変更 | `src/app/invite/[token]/page.tsx` | `AuthLayout` + 共通部品に置き換え |
| 追加 | `src/components/ui/*.tsx`(17ファイル) | 共通コンポーネント(上の表を参照) |
| 変更 | `src/components/ui/{Card,ColorPalette,ExpensePieChart,GenreSelect,GroupAvatar}.tsx` | SaaS風に作り直し |
| 削除 | `src/components/ui/{PrimaryButton,TextInput,ListRow,Logo,GroupBanner}.tsx` | 新しい部品に置き換えたため |
| 追加 | `src/components/layout/{AppShell,Sidebar,PageHeader,AuthLayout,navigation,useShellState}` | 画面の骨組み |
| 変更 | `src/components/layout/{BottomNav,RouteLoading}.tsx` | Konsta の Tabbar から自前実装へ |
| 削除 | `src/components/layout/{ScreenContainer,Header,KonstaProvider,ThemeSync,PageTransition}.tsx` | 不要になったため |
| 追加 | `src/lib/{cn,format,categories,image}.ts` | 共通の小さな関数 |
| 追加 | `.storybook/{main.ts,preview.tsx,storybook.lock}` | Storybook設定 |
| 追加 | `src/components/**/*.stories.tsx`(25ファイル)、`src/components/Introduction.mdx` | story・説明ページ |
| 変更 | `package.json` / `package-lock.json` | konsta・framer-motion を削除、tailwind-merge・Storybook関連を追加 |
| 変更 | `eslint.config.mjs` / `postcss.config.mjs` / `.gitignore` | Storybook導入に伴う変更 |

---

## 動作確認

```bash
npx tsc --noEmit
# → 本体はエラーなし。Gitで管理されていない複製ファイル
#   (src/app/dashboard/page 2.tsx, page 3.tsx, src/app/expense/page 2.tsx)だけがエラー

npx eslint src .storybook
# → エラーなし(複製ファイルの警告1件のみ)

npm test
# → Test Files 11 passed (11) / Tests 98 passed (98)

npx next build   # 複製ファイルを除いたコピーで実行
# → 成功

npm run build-storybook
# → Storybook build completed successfully
```

**見た目の確認**

- 開発用のDB(Supabase)に接続できない状態だった。そこで Playwright で APIの応答をダミーデータに差し替え、ログイン後の全8画面をPC幅(1366px)とスマホ幅(390px)でスクリーンショットして確認した。ページ上のJavaScriptエラーは0件
- ログイン前の画面(トップ・ログイン・新規登録)も同様に確認した。空のままログインを押すと、入力欄が赤枠になってエラー文が出ることも確認した
- Storybookの全66storyを順に開き、描画エラーが無いことを確認した

**確認できていないこと**

- 実際のDBにつないだ状態での、登録・編集・削除・ログインの一連の操作(DBに接続できなかったため)

---

## 今後の拡張候補

| 優先度 | 内容 | 理由 |
| --- | --- | --- |
| 高 | 実際のDBで全画面を操作確認 | 今回はダミーデータでの見た目確認のみ |
| 高 | グループ一覧・切り替え画面 | 複数グループに入っていると、支出履歴・精算の対象グループを切り替える手段が「支出を入力」画面のプルダウンしかない |
| 中 | Storybookの `@storybook/addon-vitest` で、storyをテストとして実行 | 部品の表示崩れやアクセシビリティ違反をCIで検知できる |
| 中 | `confirm()` を `Modal` ベースの確認ダイアログ部品に置き換え | 削除確認だけブラウザ標準の見た目のまま |
| 中 | 読み込み中をスピナーからスケルトン(灰色の仮の枠)に | 業務SaaSでよく使われ、画面のガタつきが減る |
| 低 | ダークモード | トークンを切り替える仕組みにすれば追加しやすい |
| 低 | 新しいロゴ | 文字ロゴのままなので、ブランドとしての印象付けは今後 |

---

## よくある質問

### Q. ログインすると500エラーになる

Supabaseの無料プランは、しばらく使わないとプロジェクトが自動で一時停止(INACTIVE)されます。ログに `tenant/user postgres.xxxx not found` と出ていたら、Supabaseのダッシュボード(またはMCPの `restore_project`)でプロジェクトを再開してください。再開には10分前後かかります。

### Q. 何度かログインを試したら429になった

ログインAPIには回数制限(`rateLimit.ts`)があります。少し時間をおいてから試してください。

**Q. `npx tsc --noEmit` でエラーが出ます。**
A. エラーが出ているのは `src/app/dashboard/page 2.tsx` のような、末尾に「 2」「 3」が付いたファイルだけのはずです。これらはGitで管理されていない複製ファイルです(iCloudやFinderでのコピーで作られたと思われます)。古い部品(`Logo` の `size` や `RouteLoading` の `withBottomNav`)を使ったままなのでエラーになります。CIはGitの中身だけを使うので影響しません。手元でも消してしまって大丈夫です。

**Q. `npm run storybook` で「address already in use 127.0.0.1:6006」と出ます。**
A. 別のプロジェクトのStorybookが6006番ポートを使っています。`npx storybook dev -p 6007` のように別のポートを指定してください。なお、Storybook 11 では `--no-open` オプションが廃止されています(ブラウザを開くのは `--open` を付けたときだけ)。

**Q. 共通部品に `className` を渡したのに、見た目が変わりません。**
A. 部品の中で `cn()`(`src/lib/cn.ts`)を通しているか確認してください。`cn()` は `tailwind-merge` で同じ種類のクラスを後勝ちにします。自前で文字列をつなぐと、CSSの並び順しだいで元のクラスが勝ってしまいます。

**Q. 色を変えたいときはどこを触ればいいですか？**
A. `src/app/globals.css` の `@theme` にある `--color-primary-50`〜`--color-primary-900` を書き換えてください。`bg-primary` `text-primary-700` などを使っている箇所すべてに反映されます。カテゴリの色は `src/lib/categories.ts` にあります。

**Q. 新しい画面を作るときの型は？**
A. ログイン後の画面は `<AppShell>` の中に `<PageHeader>` を置き、内容を `<Card>` で区切ります。入力欄は `TextField` か、`FormField` + `Input`/`Select` で作ります。迷ったら Storybook の `Layout/AppShell` のstoryを見てください。

**Q. Storybookで `useRouter` を使う部品がエラーになります。**
A. `.storybook/preview.tsx` で `parameters.nextjs.appDirectory = true` にしているので、`next/navigation` はモックされます。特定のパスで表示したいときは、story側で `parameters: { nextjs: { navigation: { pathname: "/dashboard" } } }` を指定します。

**Q. なぜダークモードをやめたのですか？**
A. 業務SaaSの見た目に合わせることを優先し、色の指定を1種類に絞ったためです。Konsta UI のために入れていた `.dark` クラスの同期処理(`ThemeSync`)も不要になりました。

---

## 関連ドキュメント

- 続きの作業: [42-キーボード操作への対応まとめ](./42-キーボード操作への対応まとめ.md)、[43-全角半角どちらでも入力できるようにまとめ](./43-全角半角どちらでも入力できるようにまとめ.md)
- 前の作業: [38-アプリ全体のiOS風デザイン刷新まとめ](./38-アプリ全体のiOS風デザイン刷新まとめ.md)、[39-支出履歴の編集をもっと使いやすくまとめ](./39-支出履歴の編集をもっと使いやすくまとめ.md)
- 主要ファイル
  - デザイントークン: `src/app/globals.css`
  - 共通部品: `src/components/ui/`
  - 画面の骨組み: `src/components/layout/AppShell.tsx`、`Sidebar.tsx`、`BottomNav.tsx`、`PageHeader.tsx`
  - Storybook設定: `.storybook/main.ts`、`.storybook/preview.tsx`
  - デザインのルール: `src/components/Introduction.mdx`
- 外部ドキュメント
  - Storybook for Next.js(Vite): https://storybook.js.org/docs/get-started/frameworks/nextjs-vite
  - tailwind-merge: https://github.com/dcastil/tailwind-merge

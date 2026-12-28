import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";

/** ログイン前のトップ */
export default function HomePage() {
  return (
    <AuthLayout>
      {/* 見た目はロゴとボタンだけ。読み上げ・検索エンジン向けに見出しだけ残す */}
      <h1 className="sr-only">ShareWallet - 支出の記録と割り勘・精算</h1>
      <div className="flex flex-col gap-3">
        <Button href="/register" size="lg" fullWidth aria-label="新規登録画面へ">
          新規登録
        </Button>
        <Button href="/login" size="lg" variant="outline" fullWidth aria-label="ログイン画面へ">
          ログイン
        </Button>
      </div>
    </AuthLayout>
  );
}

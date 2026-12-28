import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";

/** ログイン前のトップ */
export default function HomePage() {
  return (
    <AuthLayout title="みんなの支出を、まとめて割り勘。" description="シェアハウスや旅行の立て替えを記録・精算">
      <div className="flex flex-col gap-3">
        <Button href="/register" size="lg" fullWidth aria-label="新規登録画面へ">
          はじめる
        </Button>
        <Button href="/login" size="lg" variant="outline" fullWidth aria-label="ログイン画面へ">
          ログイン
        </Button>
      </div>
    </AuthLayout>
  );
}

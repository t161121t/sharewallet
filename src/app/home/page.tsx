import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";

/** ログイン前のトップ */
export default function HomePage() {
  return (
    <AuthLayout
      title={
        <>
          {/* 「割り/勘」のように単語の途中で折り返さないよう、句読点の位置でだけ改行させる */}
          <span className="inline-block">みんなの支出を、</span>
          <span className="inline-block">まとめて割り勘。</span>
        </>
      }
      description="ふたりの生活費も、サークルの会計も"
    >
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

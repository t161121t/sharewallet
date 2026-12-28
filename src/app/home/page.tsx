import { ArrowRight } from "lucide-react";
import AuthLayout from "@/components/layout/AuthLayout";
import Button from "@/components/ui/Button";

/**
 * アプリが出す「結果」を小さく見せる飾り。
 * 説明文を増やす代わりに、精算画面の1行をそのまま見せて「何ができるか」を一目で伝える。
 */
function SettlementPreview() {
  return (
    <div aria-hidden className="mb-7 rounded-[var(--radius-card)] border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center gap-2 rounded-[var(--radius-control)] bg-white px-3 py-2.5 shadow-[var(--shadow-card)]">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-pink-600 text-[11px] font-bold text-white">鈴</span>
        <ArrowRight size={14} className="text-slate-400" />
        <span className="grid h-7 w-7 place-items-center rounded-full bg-green-600 text-[11px] font-bold text-white">佐</span>
        <span className="ml-auto text-base font-bold tabular-nums text-slate-900">¥8,420</span>
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-[var(--radius-control)] bg-white/70 px-3 py-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary-600 text-[11px] font-bold text-white">田</span>
        <ArrowRight size={14} className="text-slate-300" />
        <span className="grid h-7 w-7 place-items-center rounded-full bg-green-600 text-[11px] font-bold text-white">佐</span>
        <span className="ml-auto text-base font-bold tabular-nums text-slate-500">¥2,310</span>
      </div>
    </div>
  );
}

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
      <SettlementPreview />
      <div className="flex flex-col gap-3">
        <Button href="/register" size="lg" fullWidth aria-label="新規登録画面へ">
          無料ではじめる
        </Button>
        <Button href="/login" size="lg" variant="outline" fullWidth aria-label="ログイン画面へ">
          ログイン
        </Button>
      </div>
    </AuthLayout>
  );
}

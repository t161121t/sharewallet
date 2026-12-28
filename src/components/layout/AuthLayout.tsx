import Link from "next/link";
import type { ReactNode } from "react";
import Wordmark from "@/components/ui/Wordmark";

type AuthLayoutProps = {
  /** カード内の見出し(例: ログイン) */
  title?: ReactNode;
  /** 見出しの下の短い説明 */
  description?: ReactNode;
  /** カード下部の小さな注記(他の画面へのリンクなど) */
  note?: ReactNode;
  children?: ReactNode;
};

/**
 * ログイン前の画面(トップ・ログイン・新規登録・招待)の共通レイアウト。
 * 白→薄い黄色のグラデーション背景に、ぼかした光を2つだけ置き、中央の白いカードに中身を載せる。
 * (以前の小さな丸い飾りは「素人っぽく散らかって見える」ため、落ち着いた光のにじみに置き換えた)
 */
export default function AuthLayout({ title, description, note, children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[linear-gradient(120deg,#ffffff_0%,#fbf8ee_45%,#fbe7a8_100%)] px-4 py-10">
      {/* 背景の飾り(読み上げ対象外) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/80 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-[28rem] w-[28rem] rounded-full bg-accent-300/30 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-[26rem] w-[26rem] rounded-full bg-primary-100/40 blur-3xl" />
      </div>

      <main className="relative w-full max-w-[440px] rounded-xl border border-white/60 bg-white px-6 py-10 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.25)] sm:px-10">
        <div className="mb-8 text-center">
          <Link href="/home" aria-label="トップへ" className="inline-block">
            <Wordmark className="text-3xl" />
          </Link>
        </div>
        {(title || description) && (
          <div className="mb-7 text-center">
            {title && <h1 className="text-2xl font-bold leading-snug text-slate-900">{title}</h1>}
            {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
          </div>
        )}
        {children}
        {note && <div className="mt-7 text-center text-xs text-slate-500">{note}</div>}
      </main>
    </div>
  );
}

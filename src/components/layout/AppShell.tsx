import type { ReactNode } from "react";
import Link from "next/link";
import Wordmark from "@/components/ui/Wordmark";
import BottomNav from "./BottomNav";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

/**
 * ログイン後の画面の共通レイアウト。
 * - PC幅: 左にサイドバー、上にヘッダー(ユーザーメニュー・支出入力ボタン)
 * - スマホ幅: 上に白いヘッダー、下にタブ
 * 中身は PageHeader + Card などで組み立てる。
 */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      {/* キーボード利用者がメニューを飛ばして本文へ移動するためのリンク(フォーカス時だけ表示) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-[var(--radius-control)] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-700 focus:shadow-[var(--shadow-overlay)]"
      >
        本文へスキップ
      </a>
      <Sidebar />
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center bg-primary-900 px-4 lg:hidden">
          <Link href="/dashboard" aria-label="ホームへ">
            <Wordmark tone="onDark" />
          </Link>
        </header>
        <TopBar />
        <main id="main-content" tabIndex={-1} className="mx-auto outline-none w-full max-w-5xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-6">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}

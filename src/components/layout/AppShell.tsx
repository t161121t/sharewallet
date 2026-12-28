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
      <Sidebar />
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center bg-primary-900 px-4 lg:hidden">
          <Link href="/dashboard" aria-label="ホームへ">
            <Wordmark tone="onDark" />
          </Link>
        </header>
        <TopBar />
        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-6">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}

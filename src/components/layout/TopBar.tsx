"use client";

import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import { MAIN_NAV } from "./navigation";
import UserMenu from "./UserMenu";
import { useShellState } from "./useShellState";

function sectionLabel(pathname: string) {
  const nav = MAIN_NAV.find((item) => item.href === pathname);
  if (nav) return nav.label;
  if (pathname.endsWith("/settlement")) return "精算";
  if (pathname.endsWith("/settings")) return "グループ設定";
  if (pathname === "/groups/new") return "グループを作成";
  if (pathname === "/profile") return "マイページ";
  return "";
}

/** PC幅(lg以上)でサイドバーの右に出す上部ヘッダー */
export default function TopBar() {
  const { pathname, user } = useShellState();

  return (
    <header className="sticky top-0 z-30 hidden h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur lg:flex">
      <p className="text-sm font-bold text-slate-500">{sectionLabel(pathname)}</p>
      <div className="flex items-center gap-3">
        {pathname !== "/expense" && (
          <Button href="/expense" size="sm" leftIcon={<Plus size={16} />}>
            支出を入力
          </Button>
        )}
        <span aria-hidden className="h-6 w-px bg-slate-200" />
        <UserMenu user={user} />
      </div>
    </header>
  );
}

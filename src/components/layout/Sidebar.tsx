"use client";

import Link from "next/link";
import { Plus, Scale, Settings } from "lucide-react";
import Wordmark from "@/components/ui/Wordmark";
import { cn } from "@/lib/cn";
import { MAIN_NAV, isActivePath } from "./navigation";
import { useShellState } from "./useShellState";

function NavLink({ href, active, icon, children }: { href: string; active: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-sm transition-colors",
        active ? "bg-white/10 font-bold text-white" : "font-medium text-primary-100 hover:bg-white/5 hover:text-white",
      )}
    >
      <span className={active ? "text-accent-400" : "text-primary-300"}>{icon}</span>
      {children}
    </Link>
  );
}

/** PC幅(lg以上)で表示する左サイドバー */
export default function Sidebar() {
  const { pathname, groupId } = useShellState();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-primary-900 lg:flex">
      <div className="flex h-14 items-center border-b border-white/10 px-5">
        <Link href="/dashboard" aria-label="ホームへ">
          <Wordmark tone="onDark" />
        </Link>
      </div>

      <nav aria-label="メインメニュー" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {MAIN_NAV.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} active={isActivePath(pathname, item.href)} icon={item.icon}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mb-1 mt-6 px-3 text-[11px] font-bold tracking-wider text-primary-300">グループ</p>
        <ul className="space-y-0.5">
          {groupId && (
            <>
              <li>
                <NavLink
                  href={`/groups/${groupId}/settlement`}
                  active={pathname.endsWith("/settlement")}
                  icon={<Scale size={20} strokeWidth={1.9} />}
                >
                  精算
                </NavLink>
              </li>
              <li>
                <NavLink
                  href={`/groups/${groupId}/settings`}
                  active={pathname.endsWith("/settings")}
                  icon={<Settings size={20} strokeWidth={1.9} />}
                >
                  グループ設定
                </NavLink>
              </li>
            </>
          )}
          <li>
            <NavLink href="/groups/new" active={pathname === "/groups/new"} icon={<Plus size={20} strokeWidth={1.9} />}>
              グループを作成
            </NavLink>
          </li>
        </ul>
      </nav>

    </aside>
  );
}

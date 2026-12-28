"use client";

import Link from "next/link";
import { CircleUserRound } from "lucide-react";
import MemberAvatar from "@/components/ui/MemberAvatar";
import { cn } from "@/lib/cn";
import { MAIN_NAV, isActivePath } from "./navigation";
import { useShellState } from "./useShellState";

function TabLink({ href, active, icon, label }: { href: string; active: boolean; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] transition-colors",
        active ? "font-bold text-primary-700" : "font-medium text-slate-500 hover:text-slate-800",
      )}
    >
      {active && <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-accent-400" />}
      {icon}
      {label}
    </Link>
  );
}

/** スマホ幅(lg未満)で表示する下部タブ */
export default function BottomNav() {
  const { pathname, user } = useShellState();
  const profileActive = pathname === "/profile";

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-lg">
        {MAIN_NAV.map((item) => (
          <TabLink
            key={item.href}
            href={item.href}
            active={isActivePath(pathname, item.href)}
            icon={item.icon}
            label={item.shortLabel}
          />
        ))}
        <TabLink
          href="/profile"
          active={profileActive}
          label="マイページ"
          icon={
            user ? (
              <MemberAvatar
                name={user.name}
                color={user.color}
                avatarUrl={user.avatarUrl}
                size={20}
                className={profileActive ? "ring-2 ring-primary ring-offset-1" : undefined}
              />
            ) : (
              <CircleUserRound size={20} strokeWidth={1.9} />
            )
          }
        />
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

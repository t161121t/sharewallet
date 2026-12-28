"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import MemberAvatar from "@/components/ui/MemberAvatar";
import { logout } from "@/lib/apiClient";
import type { UserProfile } from "@/types";

const ITEM =
  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-slate-700 outline-none hover:bg-slate-50 focus-visible:bg-slate-100";

/**
 * ヘッダー右上のユーザーメニュー(マイページ・ログアウト)。
 * Enter/Space/↓で開き、↑↓で項目を移動、Escで閉じてボタンにフォーカスを戻す。
 */
export default function UserMenu({ user }: { user: UserProfile | null }) {
  const router = useRouter();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const items = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      list[(index - 1 + list.length) % list.length]?.focus();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("ログアウトしました");
      router.push("/home");
    } catch {
      toast.error("ログアウトに失敗しました。通信状態を確認して再度お試しください");
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex items-center gap-2 rounded-[var(--radius-control)] py-1 pl-1 pr-2 transition-colors hover:bg-slate-100"
      >
        {user ? (
          <MemberAvatar name={user.name} color={user.color} avatarUrl={user.avatarUrl} size={28} />
        ) : (
          <span className="h-7 w-7 rounded-full bg-slate-200" />
        )}
        <span className="max-w-40 truncate text-sm font-bold text-slate-800">{user?.name ?? "アカウント"}</span>
        <ChevronDown size={16} className="text-slate-400" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="アカウント"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-50 mt-1.5 w-56 overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white py-1 shadow-[var(--shadow-overlay)] animate-[fade-in_120ms_ease-out]"
        >
          {user?.email && <p className="truncate border-b border-slate-100 px-3 pb-2 pt-1.5 text-xs text-slate-500">{user.email}</p>}
          <Link href="/profile" role="menuitem" tabIndex={-1} className={ITEM} onClick={() => setOpen(false)}>
            <UserRound size={16} className="text-slate-400" />
            マイページ
          </Link>
          <button type="button" role="menuitem" tabIndex={-1} className={ITEM} onClick={handleLogout}>
            <LogOut size={16} className="text-slate-400" />
            ログアウト
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getCachedUser, getSelectedGroupId } from "@/lib/apiClient";
import type { UserProfile } from "@/types";

/**
 * サイドバー・タブで使う「ログイン中ユーザー」「選択中グループ」を localStorage から読む。
 * 画面遷移やプロフィール更新(別タブのstorageイベント)にも追従する。
 */
export function useShellState() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setUser(getCachedUser());
      setGroupId(getSelectedGroupId());
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [pathname]);

  return { pathname, user, groupId };
}

"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Spinner from "@/components/ui/Spinner";
import { getMe, setCachedUser } from "@/lib/apiClient";
import { sanitizeNextPath } from "@/lib/safeRedirect";

/**
 * Google / GitHub でのログインが終わったあとに一瞬だけ表示する画面。
 * 認証Cookieはサーバーが発行済みなので、ここではプロフィールを読み込んで
 * localStorage にキャッシュし(他の画面がこれを使うため)、元の画面へ移動する。
 */
function Complete() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const next = sanitizeNextPath(searchParams.get("next"));
    getMe()
      .then((user) => {
        setCachedUser(user);
        toast.success("ログインしました");
        router.replace(next);
      })
      .catch(() => router.replace("/login?error=oauth_failed"));
  }, [router, searchParams]);

  return null;
}

export default function AuthCompletePage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-3 text-sm text-slate-500" role="status">
        <Spinner />
        ログインしています…
      </div>
      <Suspense>
        <Complete />
      </Suspense>
    </div>
  );
}

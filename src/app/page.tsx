"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
import { isAuthenticated } from "@/lib/apiClient";

/** ルート(/)。ログイン済みならホーム、未ログインならトップ(サービス紹介)へ振り分ける */
export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(isAuthenticated() ? "/dashboard" : "/home");
  }, [router]);

  return (
    <div className="grid min-h-dvh place-items-center bg-canvas text-primary">
      <Spinner size={28} />
    </div>
  );
}

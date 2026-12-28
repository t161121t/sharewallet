"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Providers = { google: boolean; github: boolean };

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.95 11.95 0 0 0 12 0 12 12 0 0 0 1.27 6.61l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.31-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0C17.3 4.97 18.3 5.3 18.3 5.3c.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z" />
    </svg>
  );
}

const LINK =
  "flex h-11 w-full items-center justify-center gap-2.5 rounded-[var(--radius-control)] border border-slate-300 bg-white text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 active:bg-slate-100 sm:h-10";

/**
 * 「Googleで続ける」「GitHubで続ける」ボタン。
 * サーバー側でクライアントIDが設定されているプロバイダだけを表示する(1つも無ければ何も出さない)。
 * 押すと /api/auth/oauth/:provider へページ遷移し、そこから各サービスのログイン画面へ移る。
 */
export default function SocialLoginButtons({ next, className }: { next?: string | null; className?: string }) {
  const [providers, setProviders] = useState<Providers | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/providers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Providers | null) => active && setProviders(data))
      .catch(() => active && setProviders(null));
    return () => {
      active = false;
    };
  }, []);

  if (!providers || (!providers.google && !providers.github)) return null;

  const href = (provider: string) =>
    `/api/auth/oauth/${provider}${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {providers.google && (
        <a href={href("google")} className={LINK}>
          <GoogleMark />
          Googleで続ける
        </a>
      )}
      {providers.github && (
        <a href={href("github")} className={LINK}>
          <GitHubMark />
          GitHubで続ける
        </a>
      )}
      <div className="flex items-center gap-3 text-xs text-slate-400" aria-hidden>
        <span className="h-px flex-1 bg-slate-200" />
        または
        <span className="h-px flex-1 bg-slate-200" />
      </div>
    </div>
  );
}

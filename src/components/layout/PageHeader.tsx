import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** 右側に置く操作ボタン */
  actions?: ReactNode;
  /** 指定するとタイトルの上に「‹ 戻る」リンクを出す */
  back?: { href: string; label: string };
};

/** ページ最上部の見出し(タイトル・説明・操作ボタン) */
export default function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  return (
    <div className="mb-5 lg:mb-6">
      {back && (
        <Link
          href={back.href}
          className="mb-2 inline-flex items-center gap-0.5 text-sm font-medium text-slate-500 hover:text-primary-700"
        >
          <ChevronLeft size={16} aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 lg:text-2xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import InfoTip from "./InfoTip";

type CardProps = {
  /** カード上部の見出し */
  title?: ReactNode;
  /** 見出しの横の「ⓘ」に出す補足説明 */
  info?: ReactNode;
  /** 見出しの下の補足説明 */
  description?: ReactNode;
  /** 見出し行の右側に置く操作(ボタン・リンクなど) */
  actions?: ReactNode;
  /** カード下部(区切り線の下)に置く内容。保存ボタンなど */
  footer?: ReactNode;
  /** 本文の余白。リストを端まで敷き詰めたいときは "none" */
  padding?: "none" | "md";
  className?: string;
  children?: ReactNode;
};

/** 白背景・細い枠線のカード。画面内の情報のまとまりを区切るのに使う */
export default function Card({
  title,
  info,
  description,
  actions,
  footer,
  padding = "md",
  className,
  children,
}: CardProps) {
  const hasHeader = Boolean(title || description || actions);
  return (
    <section
      className={cn(
        "rounded-[var(--radius-card)] border border-slate-200 bg-white shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {hasHeader && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && (
              <div className="flex items-center gap-1">
                <h2 className="text-[15px] font-bold text-slate-900">{title}</h2>
                {info && <InfoTip content={info} align="start" />}
              </div>
            )}
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children !== undefined && <div className={padding === "md" ? "p-4 sm:p-5" : undefined}>{children}</div>}
      {footer && (
        <footer className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5 rounded-b-[var(--radius-card)]">
          {footer}
        </footer>
      )}
    </section>
  );
}

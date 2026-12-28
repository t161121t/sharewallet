import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import InfoTip from "./InfoTip";

type StatCardProps = {
  label: string;
  /** ラベルの横の「ⓘ」に出す補足説明 */
  info?: ReactNode;
  value: ReactNode;
  /** 値の下に出す補足(前月の金額など) */
  sub?: ReactNode;
  /** 右上に置くバッジ(前月比など) */
  badge?: ReactNode;
  /** 強調表示(ページの主要指標) */
  emphasis?: boolean;
  className?: string;
};

/** 金額・件数などの指標を1つ大きく見せるカード */
export default function StatCard({ label, info, value, sub, badge, emphasis = false, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)]",
        emphasis && "border-l-4 border-l-accent-400",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-0.5">
          <p className="text-xs font-bold text-slate-500">{label}</p>
          {info && <InfoTip content={info} align="start" />}
        </div>
        {badge}
      </div>
      <p className={cn("mt-1 font-bold tabular-nums text-slate-900", emphasis ? "text-3xl" : "text-xl")}>{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

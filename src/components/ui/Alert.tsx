import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

export type AlertTone = "info" | "success" | "warning" | "danger";

const TONE: Record<AlertTone, { box: string; icon: ReactNode }> = {
  info: { box: "border-primary-200 bg-primary-50 text-primary-900", icon: <Info size={18} className="text-primary-600" /> },
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", icon: <CircleCheck size={18} className="text-emerald-600" /> },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-900", icon: <TriangleAlert size={18} className="text-amber-600" /> },
  danger: { box: "border-red-200 bg-red-50 text-red-900", icon: <CircleAlert size={18} className="text-red-600" /> },
};

type AlertProps = {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** 画面内に出すお知らせ・エラーの帯 */
export default function Alert({ tone = "info", title, children, className }: AlertProps) {
  const t = TONE[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-2.5 rounded-[var(--radius-card)] border px-4 py-3 text-sm", t.box, className)}
    >
      <span className="mt-px shrink-0">{t.icon}</span>
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? "mt-0.5 opacity-90" : undefined}>{children}</div>}
      </div>
    </div>
  );
}

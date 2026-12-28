import { ChevronLeft, ChevronRight } from "lucide-react";
import IconButton from "./IconButton";

export type YearMonth = { year: number; month: number };

export function shiftMonth({ year, month }: YearMonth, offset: number): YearMonth {
  const date = new Date(year, month - 1 + offset, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

type MonthNavigatorProps = {
  value: YearMonth;
  onChange: (next: YearMonth) => void;
};

/** 「‹ 2026年12月 ›」の月送り。ダッシュボード・分析で共通 */
export default function MonthNavigator({ value, onChange }: MonthNavigatorProps) {
  return (
    <div className="inline-flex items-center rounded-[var(--radius-control)] border border-slate-300 bg-white">
      <IconButton
        aria-label="前の月"
        size="sm"
        icon={<ChevronLeft size={16} />}
        onClick={() => onChange(shiftMonth(value, -1))}
        className="rounded-r-none"
      />
      <span className="min-w-[7.5rem] border-x border-slate-200 px-3 text-center text-sm font-bold tabular-nums text-slate-800">
        {value.year}年{value.month}月
      </span>
      <IconButton
        aria-label="次の月"
        tooltipAlign="end"
        size="sm"
        icon={<ChevronRight size={16} />}
        onClick={() => onChange(shiftMonth(value, 1))}
        className="rounded-l-none"
      />
    </div>
  );
}

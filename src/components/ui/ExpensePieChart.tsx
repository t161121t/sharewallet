"use client";

import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryName } from "@/types";
import { formatYen } from "@/lib/format";

export type ExpenseCategory = {
  name: CategoryName;
  value: number;
  color: string;
};

type ExpensePieChartProps = {
  data: ExpenseCategory[];
  size?: number;
  /** グラフ下に凡例を出すか */
  showLegend?: boolean;
};

/** カテゴリ別の支出を表すドーナツグラフ。中央に合計額を表示する */
export default function ExpensePieChart({ data, size = 220, showLegend = true }: ExpensePieChartProps) {
  const filtered = data.filter((d) => d.value > 0);
  const total = filtered.reduce((s, d) => s + d.value, 0);
  const chartData = filtered.length > 0 ? filtered : [{ name: "その他" as CategoryName, value: 1, color: "#e2e8f0" }];

  return (
    <div className="flex w-full flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={size * 0.32}
              outerRadius={size * 0.46}
              paddingAngle={filtered.length > 1 ? 1.5 : 0}
              dataKey="value"
              nameKey="name"
              strokeWidth={0}
              animationDuration={600}
              isAnimationActive
            >
              {chartData.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={entry.color} />
              ))}
            </Pie>
            {filtered.length > 0 && (
              <Tooltip
                formatter={(value: number | undefined) => [value != null ? formatYen(value) : "—", "金額"]}
                contentStyle={{
                  borderRadius: 6,
                  fontSize: 13,
                  padding: "6px 12px",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                }}
              />
            )}
          </RechartsPieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-500">合計</span>
          <span className="text-lg font-bold tabular-nums text-slate-900">{formatYen(total)}</span>
        </div>
      </div>
      {showLegend && filtered.length > 0 && (
        <ul className="mt-4 grid w-full grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.name} className="flex min-w-0 items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="truncate text-slate-700">{item.name}</span>
              <span className="ml-auto text-xs tabular-nums text-slate-500">{formatYen(item.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

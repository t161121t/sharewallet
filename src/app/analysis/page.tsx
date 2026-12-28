"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChartPie } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import CategoryIconTile from "@/components/ui/CategoryIconTile";
import EmptyState from "@/components/ui/EmptyState";
import ExpensePieChart, { type ExpenseCategory } from "@/components/ui/ExpensePieChart";
import MonthNavigator, { type YearMonth } from "@/components/ui/MonthNavigator";
import StatCard from "@/components/ui/StatCard";
import { categoryColor } from "@/lib/categories";
import { cn } from "@/lib/cn";
import { formatYen } from "@/lib/format";
import { getDashboardSummary, getDashboardTrend, isAuthenticated } from "@/lib/apiClient";
import type { DashboardSummary, DashboardTrend } from "@/types";

export default function AnalysisPage() {
  const router = useRouter();
  const now = new Date();
  const [period, setPeriod] = useState<YearMonth>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trend, setTrend] = useState<DashboardTrend | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    let isCurrent = true;
    setLoading(true); setError(null);
    Promise.all([getDashboardSummary(period.year, period.month), getDashboardTrend(period.year, period.month)])
      .then(([summaryData, trendData]) => { if (isCurrent) { setSummary(summaryData); setTrend(trendData); } })
      .catch(() => { if (isCurrent) setError("分析データの取得に失敗しました。もう一度お試しください。"); })
      .finally(() => { if (isCurrent) setLoading(false); });
    return () => { isCurrent = false; };
  }, [period, router]);

  const mom = useMemo(() => {
    if (!summary || summary.previousMonthTotalPersonalAmount === 0) return null;
    return ((summary.totalPersonalAmount - summary.previousMonthTotalPersonalAmount) / summary.previousMonthTotalPersonalAmount) * 100;
  }, [summary]);
  const maxTrend = Math.max(...(trend?.points.map((point) => point.totalPersonalAmount) ?? [0]), 1);
  const pieData: ExpenseCategory[] = (summary?.byCategory ?? []).map((item) => ({
    name: item.category,
    value: item.amount,
    color: categoryColor(item.category),
  }));
  if (loading && !summary) return <RouteLoading text="分析を読み込み中..." withShell />;

  const total = summary?.totalPersonalAmount ?? 0;
  const topCategory = summary?.byCategory[0];

  return (
    <AppShell>
      <PageHeader
        title="分析"
        actions={<MonthNavigator value={period} onChange={setPeriod} />}
      />

      {error ? (
        <Alert tone="danger">{error}</Alert>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard
              emphasis
              className="col-span-2 lg:col-span-1"
              label={`${period.year}年${period.month}月の支出`}
              value={formatYen(total)}
              badge={
                mom !== null ? (
                  <Badge tone={mom > 0 ? "danger" : "success"}>
                    先月比 {mom > 0 ? "+" : ""}
                    {mom.toFixed(1)}%
                  </Badge>
                ) : undefined
              }
              sub={`先月 ${formatYen(summary?.previousMonthTotalPersonalAmount ?? 0)}`}
            />
            <StatCard label="最多カテゴリ" value={topCategory?.category ?? "—"} sub={topCategory ? formatYen(topCategory.amount) : undefined} />
            <StatCard label="カテゴリ数" value={`${summary?.byCategory.length ?? 0}種類`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="カテゴリ別" info="あなたの負担額で集計しています">
              {summary?.byCategory.length ? (
                <>
                  <ExpensePieChart size={200} data={pieData} showLegend={false} />
                  <ul className="mt-4 space-y-3">
                    {summary.byCategory.map((item) => {
                      const color = categoryColor(item.category);
                      const ratio = total ? (item.amount / total) * 100 : 0;
                      return (
                        <li key={item.category} className="flex items-center gap-3">
                          <CategoryIconTile category={item.category} size={32} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2 text-sm">
                              <span className="font-medium text-slate-800">{item.category}</span>
                              <span className="tabular-nums">
                                <span className="font-bold text-slate-900">{formatYen(item.amount)}</span>
                                <span className="ml-1.5 text-xs text-slate-500">{ratio.toFixed(0)}%</span>
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full" style={{ width: `${ratio}%`, backgroundColor: color }} />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <EmptyState icon={<ChartPie size={22} />} title="この月の支出はまだありません" />
              )}
            </Card>

            <Card title="6か月の推移" info="選んだ月までの6か月分のあなたの負担額">
              <div className="flex h-56 items-end justify-between gap-2 border-b border-slate-200 pb-0">
                {trend?.points.map((point) => {
                  const isCurrent = point.month === period.month && point.year === period.year;
                  return (
                    <div key={`${point.year}-${point.month}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <span className="text-[11px] font-medium tabular-nums text-slate-500">
                        {point.totalPersonalAmount ? `${Math.round(point.totalPersonalAmount / 1000)}k` : ""}
                      </span>
                      <div
                        className={cn("w-full max-w-9 rounded-t-sm transition-all", isCurrent ? "bg-accent-400" : "bg-primary-100")}
                        style={{ height: `${Math.max(point.totalPersonalAmount ? 6 : 1, (point.totalPersonalAmount / maxTrend) * 85)}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between gap-2">
                {trend?.points.map((point) => {
                  const isCurrent = point.month === period.month && point.year === period.year;
                  return (
                    <span
                      key={`${point.year}-${point.month}-label`}
                      className={cn("flex-1 text-center text-xs", isCurrent ? "font-bold text-primary-700" : "text-slate-500")}
                    >
                      {point.label}
                    </span>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}

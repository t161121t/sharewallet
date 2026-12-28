"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarX2, Plus } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CategoryIconTile from "@/components/ui/CategoryIconTile";
import EmptyState from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import MonthNavigator, { shiftMonth, type YearMonth } from "@/components/ui/MonthNavigator";
import StatCard from "@/components/ui/StatCard";
import { cn } from "@/lib/cn";
import { WEEKDAYS, formatYen } from "@/lib/format";
import { getDashboardCalendar, getDashboardSummary, isAuthenticated } from "@/lib/apiClient";
import type { DashboardCalendar, DashboardSummary } from "@/types";

function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const now = new Date();
  const [period, setPeriod] = useState<YearMonth>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [calendar, setCalendar] = useState<DashboardCalendar | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    let isCurrent = true;
    setLoading(true); setError(null);
    Promise.all([getDashboardSummary(period.year, period.month), getDashboardCalendar(period.year, period.month)])
      .then(([summaryData, calendarData]) => {
        if (!isCurrent) return;
        setSummary(summaryData); setCalendar(calendarData);
        setSelectedDate((current) => current && calendarData.days.some((day) => day.date === current)
          ? current : calendarData.days[0]?.date ?? null);
      })
      .catch(() => { if (isCurrent) setError("支出の取得に失敗しました。もう一度お試しください。"); })
      .finally(() => { if (isCurrent) setLoading(false); });
    return () => { isCurrent = false; };
  }, [period, router]);

  const daysByDate = useMemo(() => new Map(calendar?.days.map((day) => [day.date, day]) ?? []), [calendar]);
  const selectedDay = selectedDate ? daysByDate.get(selectedDate) : undefined;
  const firstWeekday = new Date(period.year, period.month - 1, 1).getDay();
  const daysInMonth = new Date(period.year, period.month, 0).getDate();
  const calendarCells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) => index < firstWeekday ? null : index - firstWeekday + 1);

  const calendarRef = useRef<HTMLDivElement>(null);
  const selectedDayNumber = selectedDate?.startsWith(toDateKey(period.year, period.month, 1).slice(0, 8))
    ? Number(selectedDate.slice(-2))
    : null;
  // Tabキーで入るのは「選択中の日(無ければ1日)」の1つだけにして、日付間は矢印キーで移動する
  const focusableDay = selectedDayNumber ?? 1;

  const moveToDay = (day: number) => {
    setSelectedDate(toDateKey(period.year, period.month, day));
    // 再描画後に、新しく選んだ日のボタンへフォーカスを移す
    requestAnimationFrame(() => {
      calendarRef.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
    });
  };

  const handleCalendarKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, day: number) => {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in offsets) {
      e.preventDefault();
      moveToDay(Math.min(daysInMonth, Math.max(1, day + offsets[e.key])));
    } else if (e.key === "Home") {
      e.preventDefault();
      moveToDay(1);
    } else if (e.key === "End") {
      e.preventDefault();
      moveToDay(daysInMonth);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      setPeriod((current) => shiftMonth(current, e.key === "PageUp" ? -1 : 1));
    }
  };

  if (loading && !calendar) return <RouteLoading text="カレンダーを読み込み中..." withShell />;

  const monthExpenseCount = calendar?.days.reduce((sum, day) => sum + day.expenseCount, 0) ?? 0;
  const activeDays = calendar?.days.length ?? 0;

  return (
    <AppShell>
      <PageHeader
        title="ホーム"
        actions={
          <>
            <MonthNavigator value={period} onChange={setPeriod} />
            <Button href="/expense" leftIcon={<Plus size={16} />} className="hidden sm:inline-flex lg:hidden">
              支出を入力
            </Button>
          </>
        }
      />

      {error ? (
        <Alert tone="danger">{error}</Alert>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard
              emphasis
              className="col-span-2 lg:col-span-1"
              label={`${period.month}月の支出`}
              info="負担割合をもとに計算した、あなたの負担額"
              value={formatYen(summary?.totalPersonalAmount ?? 0)}
              sub={`先月 ${formatYen(summary?.previousMonthTotalPersonalAmount ?? 0)}`}
            />
            <StatCard label="件数" value={`${monthExpenseCount}件`} />
            <StatCard label="記録した日" value={`${activeDays}日`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <Card title="カレンダー" info="矢印キーで日付を移動、PageUp / PageDown で前後の月に切り替えられます">
              <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-500">
                {WEEKDAYS.map((weekday, index) => (
                  <span key={weekday} className={index === 0 ? "text-red-500" : index === 6 ? "text-blue-600" : ""}>
                    {weekday}
                  </span>
                ))}
              </div>
              <div ref={calendarRef} className="mt-2 grid grid-cols-7 gap-1">
                {calendarCells.map((day, index) => {
                  if (!day) return <div key={`empty-${index}`} className="h-12" />;
                  const date = toDateKey(period.year, period.month, day);
                  const record = daysByDate.get(date);
                  const isSelected = selectedDate === date;
                  const weekday = (firstWeekday + day - 1) % 7;
                  return (
                    <button
                      key={date}
                      type="button"
                      data-day={day}
                      tabIndex={day === focusableDay ? 0 : -1}
                      onClick={() => setSelectedDate(date)}
                      onKeyDown={(e) => handleCalendarKeyDown(e, day)}
                      aria-pressed={isSelected}
                      aria-label={`${period.month}月${day}日${record ? `、支出${record.expenseCount}件` : ""}`}
                      className={cn(
                        "flex h-12 flex-col items-center justify-center rounded-[var(--radius-control)] border text-sm transition-colors",
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-transparent hover:border-slate-200 hover:bg-slate-50",
                      )}
                    >
                      <span
                        className={cn(
                          "font-bold tabular-nums",
                          !isSelected && (weekday === 0 ? "text-red-500" : weekday === 6 ? "text-blue-600" : "text-slate-800"),
                        )}
                      >
                        {day}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 h-1 w-1 rounded-full",
                          record ? (isSelected ? "bg-accent-400" : "bg-accent-500") : "bg-transparent",
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card
              padding="none"
              title={selectedDay ? `${period.month}月${Number(selectedDay.date.slice(-2))}日の明細` : "明細"}
              description={selectedDay ? `${selectedDay.expenseCount}件の支出` : undefined}
              actions={
                selectedDay ? (
                  <span className="text-base font-bold tabular-nums text-slate-900">
                    {formatYen(selectedDay.totalPersonalAmount)}
                  </span>
                ) : undefined
              }
              footer={
                <Button href="/expense/history" variant="ghost" size="sm" className="text-primary-700">
                  履歴をすべて見る
                </Button>
              }
            >
              {selectedDay ? (
                <List>
                  {selectedDay.expenses.map((expense) => (
                    <ListItem
                      key={expense.id}
                      leading={<CategoryIconTile category={expense.category} />}
                      title={expense.memo || expense.category}
                      description={`${expense.category}・${expense.groupName}`}
                      trailing={<span className="text-sm font-bold tabular-nums text-slate-900">{formatYen(expense.amount)}</span>}
                    />
                  ))}
                </List>
              ) : (
                <EmptyState
                  icon={<CalendarX2 size={22} />}
                  title="この日の支出はありません"
                  action={
                    <Button href="/expense" size="sm" variant="secondary" leftIcon={<Plus size={14} />}>
                      支出を入力
                    </Button>
                  }
                />
              )}
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}

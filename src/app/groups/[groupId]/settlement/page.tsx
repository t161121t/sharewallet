"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, CircleCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import MemberAvatar from "@/components/ui/MemberAvatar";
import StatCard from "@/components/ui/StatCard";
import { cn } from "@/lib/cn";
import { formatYen } from "@/lib/format";
import type { Group, SettlementResult } from "@/types";
import { getGroup, getSettlement, isAuthenticated } from "@/lib/apiClient";

export default function SettlementPage() {
  const router = useRouter();
  const params = useParams<{ groupId: string }>();
  const groupId = params.groupId;

  const [isReady, setIsReady] = useState(false);
  const [group, setGroup] = useState<Group | null>(null);
  const [settlement, setSettlement] = useState<SettlementResult | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    Promise.all([getGroup(groupId), getSettlement(groupId)])
      .then(([g, s]) => {
        setGroup(g);
        setSettlement(s);
        setIsReady(true);
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [groupId, router]);

  if (!isReady || !group || !settlement) {
    return <RouteLoading text="精算を計算中..." withShell />;
  }

  return (
    <AppShell>
      <PageHeader
        title="精算"
        description={group.name}
        back={{ href: "/expense/history", label: "支出履歴" }}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard emphasis className="col-span-2" label="合計支出" value={formatYen(settlement.totalExpenseAmount)} />
        <StatCard label="件数" value={`${settlement.expenseCount}件`} />
        <StatCard label="メンバー" value={`${group.members.length}人`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <Card padding="none" title="精算方法" info="この通りに支払うと、全員の負担が均等になります">
          {settlement.transactions.length === 0 ? (
            <EmptyState
              icon={<CircleCheck size={22} className="text-emerald-600" />}
              title="精算は不要です"
            />
          ) : (
            <ol className="divide-y divide-slate-100">
              {settlement.transactions.map((tx, idx) => (
                <li key={idx} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                    {idx + 1}
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <MemberAvatar name={tx.fromUserName} color={tx.fromUserColor} avatarUrl={tx.fromUserAvatarUrl} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{tx.fromUserName}</p>
                      <p className="text-xs text-slate-500">支払う</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-center">
                    <span className="text-sm font-bold tabular-nums text-primary-700">{formatYen(tx.amount)}</span>
                    <ArrowRight size={16} className="text-primary-500" aria-hidden />
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-2 text-right">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{tx.toUserName}</p>
                      <p className="text-xs text-slate-500">受け取る</p>
                    </div>
                    <MemberAvatar name={tx.toUserName} color={tx.toUserColor} avatarUrl={tx.toUserAvatarUrl} size={32} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card padding="none" title="残高" info="プラスは受け取る額、マイナスは支払う額です">
          <List>
            {settlement.memberBalances.map((mb) => (
              <ListItem
                key={mb.userId}
                leading={<MemberAvatar name={mb.userName} color={mb.userColor} avatarUrl={mb.userAvatarUrl} size={28} />}
                title={mb.userName}
                trailing={
                  <span
                    className={cn(
                      "text-sm font-bold tabular-nums",
                      mb.balance > 0 ? "text-emerald-600" : mb.balance < 0 ? "text-red-600" : "text-slate-400",
                    )}
                  >
                    {mb.balance > 0 ? "+" : ""}
                    {formatYen(mb.balance)}
                  </span>
                }
              />
            ))}
          </List>
        </Card>
      </div>
    </AppShell>
  );
}

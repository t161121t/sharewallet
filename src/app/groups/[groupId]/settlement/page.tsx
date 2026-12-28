"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, CircleCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Badge from "@/components/ui/Badge";
import BalanceCard from "@/components/ui/BalanceCard";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import MemberAvatar from "@/components/ui/MemberAvatar";
import StatCard from "@/components/ui/StatCard";
import { cn } from "@/lib/cn";
import { formatSignedYen, formatYen } from "@/lib/format";
import { getMyBalance } from "@/lib/myBalance";
import type { Group, SettlementResult } from "@/types";
import { getCachedUser, getExpenses, getGroup, getMe, getSettlement, isAuthenticated } from "@/lib/apiClient";

export default function SettlementPage() {
  const router = useRouter();
  const params = useParams<{ groupId: string }>();
  const groupId = params.groupId;

  const [isReady, setIsReady] = useState(false);
  const [group, setGroup] = useState<Group | null>(null);
  const [settlement, setSettlement] = useState<SettlementResult | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  // メンバーごとの「立て替えた合計」。会計係が多人数の内訳を説明しやすいように残高と並べて出す
  const [paidByMember, setPaidByMember] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    Promise.all([
      getGroup(groupId),
      getSettlement(groupId),
      getCachedUser()?.id ?? getMe().then((me) => me.id),
      getExpenses(groupId),
    ])
      .then(([g, s, uid, expenses]) => {
        const paid = new Map<string, number>();
        for (const e of expenses) paid.set(e.memberId, (paid.get(e.memberId) ?? 0) + e.amount);
        setPaidByMember(paid);
        setGroup(g);
        setSettlement(s);
        setUserId(uid);
        setIsReady(true);
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [groupId, router]);

  if (!isReady || !group || !settlement || !userId) {
    return <RouteLoading text="精算を計算中..." withShell />;
  }

  const myBalance = getMyBalance(settlement, userId);
  // 会計係のように全行が自分宛てなら、強調しても意味がないので強調しない
  const allInvolveMe = settlement.transactions.every((tx) => tx.fromUserId === userId || tx.toUserId === userId);
  // サークルなど行が多いときは1行を詰めて一覧性を上げる
  const dense = settlement.transactions.length > 8;
  const youBadge = <Badge tone="primary" className="px-1.5 py-0 text-[10px]">あなた</Badge>;

  return (
    <AppShell>
      <PageHeader
        title="精算"
        description={group.name}
        back={{ href: "/expense/history", label: "支出履歴" }}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <BalanceCard className="col-span-2" myBalance={myBalance} />
        <StatCard label="グループの合計支出" value={formatYen(settlement.totalExpenseAmount)} />
        <StatCard label="件数" value={`${settlement.expenseCount}件`} sub={`メンバー ${group.members.length}人`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <Card
          padding="none"
          title="精算方法"
          description={settlement.transactions.length > 0 ? `${settlement.transactions.length}件の支払い` : undefined}
          info="この通りに支払うと、全員の負担が均等になります"
        >
          {settlement.transactions.length === 0 ? (
            <EmptyState
              icon={<CircleCheck size={22} className="text-emerald-600" />}
              title="精算は不要です"
            />
          ) : (
            <ol className="divide-y divide-slate-100">
              {settlement.transactions.map((tx, idx) => {
                const involvesMe = tx.fromUserId === userId || tx.toUserId === userId;
                return (
                <li
                  key={idx}
                  className={cn(
                    "flex items-center gap-3 px-4 sm:px-5",
                    dense ? "py-2.5" : "py-4",
                    involvesMe && !allInvolveMe && "bg-accent-50/70",
                  )}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                    {idx + 1}
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <MemberAvatar name={tx.fromUserName} color={tx.fromUserColor} avatarUrl={tx.fromUserAvatarUrl} size={dense ? 28 : 32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {tx.fromUserId === userId ? "あなた" : tx.fromUserName}
                      </p>
                      <p className="text-xs text-slate-500">支払う</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-center">
                    <span className="text-base font-bold tabular-nums text-slate-900">{formatYen(tx.amount)}</span>
                    <ArrowRight size={16} className="text-primary-500" aria-hidden />
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-2 text-right">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {tx.toUserId === userId ? "あなた" : tx.toUserName}
                      </p>
                      <p className="text-xs text-slate-500">受け取る</p>
                    </div>
                    <MemberAvatar name={tx.toUserName} color={tx.toUserColor} avatarUrl={tx.toUserAvatarUrl} size={dense ? 28 : 32} />
                  </div>
                </li>
                );
              })}
            </ol>
          )}
        </Card>

        <Card
          padding="none"
          title="メンバー別"
          description={`${settlement.memberBalances.length}人`}
          info="立て替え=実際に払った額、負担=割り当てられた額。右の差額がプラスなら受け取り、マイナスなら支払いです"
        >
          <List>
            {settlement.memberBalances.map((mb) => (
              <ListItem
                key={mb.userId}
                leading={<MemberAvatar name={mb.userName} color={mb.userColor} avatarUrl={mb.userAvatarUrl} size={28} />}
                className={mb.userId === userId ? "bg-accent-50/70" : undefined}
                title={<span className="flex items-center gap-1.5">{mb.userName}{mb.userId === userId && youBadge}</span>}
                description={
                  <span className="tabular-nums">
                    立て替え {formatYen(paidByMember.get(mb.userId) ?? 0)}・負担{" "}
                    {formatYen((paidByMember.get(mb.userId) ?? 0) - mb.balance)}
                  </span>
                }
                trailing={
                  <span
                    className={cn(
                      "text-sm font-bold tabular-nums",
                      mb.balance > 0 ? "text-emerald-600" : mb.balance < 0 ? "text-red-600" : "text-slate-400",
                    )}
                  >
                    {formatSignedYen(mb.balance)}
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

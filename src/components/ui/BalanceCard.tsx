import Link from "next/link";
import { ChevronRight, CircleCheck, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatYen } from "@/lib/format";
import type { MyBalance } from "@/lib/myBalance";
import Button from "./Button";
import MemberAvatar from "./MemberAvatar";

type BalanceCardProps = {
  /** 精算結果から取り出した自分の立場。未取得なら undefined(読み込み中の見た目になる) */
  myBalance?: MyBalance;
  /** グループに参加していない(新規ユーザー)とき true */
  noGroup?: boolean;
  /** 対象グループ名 */
  groupName?: string;
  /** 指定するとカード右下に「精算を見る」リンクを出す */
  href?: string;
  /**
   * 2人グループ(同棲・夫婦)向け: 期間内に「それぞれがいくら立て替えたか」の比較。
   * 1件目を自分にする。2件ちょうどのときだけ比較バーを出す
   */
  paidComparison?: { caption: string; people: PaidPerson[] };
  className?: string;
};

export type PaidPerson = { id: string; name: string; color: string; avatarUrl?: string; amount: number };

/** 2人の立て替え額を1本の帯で比べる(どちらが多く払っているかが一目で分かる) */
function PaidComparisonBar({ caption, people }: NonNullable<BalanceCardProps["paidComparison"]>) {
  const [me, partner] = people;
  const total = me.amount + partner.amount;
  const myRatio = total === 0 ? 50 : (me.amount / total) * 100;
  return (
    <div className="mt-4 border-t border-slate-100 pt-3">
      <p className="mb-1.5 text-[11px] font-bold text-slate-500">{caption}</p>
      <div
        className="flex h-2 overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`${caption}: ${me.name} ${formatYen(me.amount)}、${partner.name} ${formatYen(partner.amount)}`}
      >
        {total > 0 && (
          <>
            <span className="h-full bg-primary-600" style={{ width: `${myRatio}%` }} />
            <span className="h-full bg-accent-400" style={{ width: `${100 - myRatio}%` }} />
          </>
        )}
      </div>
      <div className="mt-1.5 flex justify-between gap-2 text-xs">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-primary-600" aria-hidden />
          <span className="truncate text-slate-600">{me.name}</span>
          <span className="font-bold tabular-nums text-slate-900">{formatYen(me.amount)}</span>
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="font-bold tabular-nums text-slate-900">{formatYen(partner.amount)}</span>
          <span className="truncate text-slate-600">{partner.name}</span>
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent-400" aria-hidden />
        </span>
      </div>
    </div>
  );
}

/**
 * 「あなたは今いくら払う / もらうのか」を一番大きく見せるカード。
 * 割り勘アプリで利用者が最初に知りたい数字なので、ホームと精算画面の先頭に置く。
 */
export default function BalanceCard({
  myBalance,
  noGroup = false,
  groupName,
  href,
  paidComparison,
  className,
}: BalanceCardProps) {
  const base = cn(
    "relative flex flex-col rounded-[var(--radius-card)] border border-slate-200 border-l-4 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5",
    className,
  );

  if (noGroup) {
    return (
      <section aria-label="あなたの精算" className={cn(base, "border-l-slate-300")}>
        <p className="text-xs font-bold text-slate-500">あなたの精算</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
            <Users size={20} aria-hidden />
          </span>
          <p className="text-sm font-bold text-slate-900">グループを作って始めましょう</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button href="/groups/new" size="sm">グループを作成</Button>
        </div>
      </section>
    );
  }

  if (!myBalance) {
    return (
      <section aria-label="あなたの精算" aria-busy className={cn(base, "border-l-slate-200")}>
        <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
        <div className="mt-3 h-8 w-40 animate-pulse rounded bg-slate-100" />
        <div className="mt-3 h-3 w-32 animate-pulse rounded bg-slate-100" />
      </section>
    );
  }

  const { balance, pays, receives } = myBalance;
  const direction = balance < 0 ? "pay" : balance > 0 ? "receive" : "settled";
  const counterparts =
    direction === "pay"
      ? pays.map((tx) => ({ id: tx.toUserId, name: tx.toUserName, color: tx.toUserColor, avatarUrl: tx.toUserAvatarUrl }))
      : receives.map((tx) => ({ id: tx.fromUserId, name: tx.fromUserName, color: tx.fromUserColor, avatarUrl: tx.fromUserAvatarUrl }));
  const counterpartText =
    counterparts.length === 0
      ? null
      : `${counterparts[0].name}${counterparts.length > 1 ? ` ほか${counterparts.length - 1}人` : ""}${direction === "pay" ? "へ" : "から"}`;

  return (
    <section
      aria-label="あなたの精算"
      className={cn(base, direction === "pay" ? "border-l-red-500" : "border-l-emerald-500")}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-500">あなたの精算</p>
        {groupName && <p className="truncate text-xs text-slate-500">{groupName}</p>}
      </div>

      {direction === "settled" ? (
        <div className="mt-2 flex items-center gap-2">
          <CircleCheck size={28} className="text-emerald-600" aria-hidden />
          <p className="text-2xl font-bold text-slate-900">貸し借りなし</p>
        </div>
      ) : (
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <p className="text-3xl font-bold tabular-nums text-slate-900">{formatYen(Math.abs(balance))}</p>
          <p className={cn("text-sm font-bold", direction === "pay" ? "text-red-600" : "text-emerald-700")}>
            {direction === "pay" ? "支払う" : "受け取る"}
          </p>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
        {counterpartText ? (
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex shrink-0 -space-x-1.5">
              {counterparts.slice(0, 3).map((c) => (
                <MemberAvatar key={c.id} name={c.name} color={c.color} avatarUrl={c.avatarUrl} size={22} className="ring-2 ring-white" />
              ))}
            </span>
            <p className="truncate text-xs text-slate-600">{counterpartText}</p>
          </div>
        ) : (
          <span />
        )}
        {href && (
          <Link
            href={href}
            className="-my-2 -mr-2 inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-[var(--radius-control)] px-2 text-sm font-bold text-primary-700 transition-colors hover:bg-primary-50 active:bg-primary-100"
          >
            精算を見る
            <ChevronRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      {paidComparison && paidComparison.people.length === 2 && <PaidComparisonBar {...paidComparison} />}
    </section>
  );
}

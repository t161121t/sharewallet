"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Pencil, ReceiptText, Scale, Settings, Trash2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CategoryIconTile from "@/components/ui/CategoryIconTile";
import EmptyState from "@/components/ui/EmptyState";
import GenreSelect from "@/components/ui/GenreSelect";
import GroupAvatar from "@/components/ui/GroupAvatar";
import IconButton from "@/components/ui/IconButton";
import MemberAvatar from "@/components/ui/MemberAvatar";
import Modal from "@/components/ui/Modal";
import StatCard from "@/components/ui/StatCard";
import TextField from "@/components/ui/TextField";
import FormField from "@/components/ui/FormField";
import NumberInput from "@/components/ui/NumberInput";
import { formatMonthDayWithWeekday, formatTime, formatYen } from "@/lib/format";
import type { Group, ExpenseRecord } from "@/types";
import {
  isAuthenticated,
  getSelectedGroupId,
  getGroup,
  getExpenses,
  getMe,
  updateExpense,
  deleteExpense,
  ApiClientError,
} from "@/lib/apiClient";

/* ---------- 日付ごとにグループ化 ---------- */

function groupByDate(expenses: ExpenseRecord[]) {
  const map = new Map<string, ExpenseRecord[]>();
  for (const e of expenses) {
    const key = e.date.slice(0, 10);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(e);
  }
  return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
}

export default function HistoryPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [editCategory, setEditCategory] = useState("");
  const [editMemo, setEditMemo] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [canManageAll, setCanManageAll] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    const groupId = getSelectedGroupId();
    if (!groupId) {
      router.replace("/dashboard");
      return;
    }

    // API からグループ情報と支出一覧を並行取得
    Promise.all([getGroup(groupId), getExpenses(groupId), getMe()])
      .then(([groupData, expensesData, me]) => {
        setGroup(groupData);
        setExpenses(expensesData);
        setCurrentUserId(me.id);
        const myMember = groupData.members.find((m) => m.id === me.id);
        setCanManageAll(myMember?.role === "OWNER" || myMember?.role === "ADMIN");
        setIsReady(true);
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [router]);

  // 実際のユーザーID(cuid)をキーに、DBに保存済みのメンバー情報を引けるようにする
  const membersById = useMemo(() => {
    if (!group) return new Map<string, Group["members"][number]>();
    return new Map(group.members.map((m) => [m.id, m]));
  }, [group]);

  if (!isReady || !group) {
    return <RouteLoading text="履歴を読み込み中..." withShell />;
  }

  const grouped = groupByDate(expenses);
  const groupId = group.id;

  const handleDelete = async (expenseId: string) => {
    if (!confirm("この支出を削除しますか？")) return;
    try {
      await deleteExpense(groupId, expenseId);
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      toast.success("削除しました");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "削除に失敗しました");
    }
  };

  const handleEdit = (expense: ExpenseRecord) => {
    const editable = canManageAll || currentUserId === expense.memberId;
    if (!editable) {
      toast.error("この支出を編集する権限がありません");
      return;
    }
    setEditing(expense);
    setEditCategory(expense.category);
    setEditMemo(expense.memo ?? "");
    setEditAmount(String(expense.amount));
    setEditDate(expense.date.slice(0, 10));
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!editCategory || !editAmount || !editDate) {
      toast.error("ジャンル・金額・使った日を入力してください");
      return;
    }
    setSavingEdit(true);
    try {
      const updated = await updateExpense(groupId, editing.id, {
        category: editCategory as ExpenseRecord["category"],
        memo: editMemo,
        amount: Number(editAmount),
        date: editDate,
      });
      setExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      setEditing(null);
      toast.success("更新しました");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "更新に失敗しました");
    } finally {
      setSavingEdit(false);
    }
  };

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const perPerson = group.members.length ? Math.round(total / group.members.length) : 0;

  return (
    <AppShell>
      <PageHeader
        title="支出履歴"
        description={
          <span className="inline-flex items-center gap-1.5">
            <GroupAvatar name={group.name} color={group.color} iconUrl={group.iconUrl} size={18} />
            {group.name}
          </span>
        }
        actions={
          <>
            <Button href={`/groups/${groupId}/settings`} variant="outline" leftIcon={<Settings size={16} />}>
              グループ設定
            </Button>
            <Button href={`/groups/${groupId}/settlement`} leftIcon={<Scale size={16} />}>
              精算を確認
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard emphasis className="col-span-2" label="合計支出" info="このグループの全期間の合計" value={formatYen(total)} />
        <StatCard label="1人あたり" info="合計をメンバー数で割った金額" value={formatYen(perPerson)} />
        <StatCard label="件数" value={`${expenses.length}件`} sub={`メンバー ${group.members.length}人`} />
      </div>

      <Card padding="none" title="明細" info="自分の支出は編集・削除できます。オーナー・管理者はすべての支出を編集できます。">
        {grouped.length === 0 ? (
          <EmptyState
            icon={<ReceiptText size={22} />}
            title="まだ支出がありません"
            action={<Button href="/expense" variant="secondary" size="sm">支出を入力</Button>}
          />
        ) : (
          <div>
            {/* PC幅: 表形式のヘッダー */}
            <div className="hidden grid-cols-[minmax(0,1fr)_9rem_7rem_5rem] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs font-bold text-slate-500 md:grid">
              <span>内容</span>
              <span>支払った人</span>
              <span className="text-right">金額</span>
              <span className="text-right">操作</span>
            </div>
            {grouped.map(([dateKey, items]) => (
              <div key={dateKey}>
                <div className="sticky top-14 z-10 border-b border-slate-100 bg-slate-50/95 px-4 py-1.5 text-xs font-bold text-slate-600 backdrop-blur sm:px-5 lg:top-0">
                  {formatMonthDayWithWeekday(items[0].date)}
                  <span className="ml-2 font-medium text-slate-400">
                    {items.length}件・{formatYen(items.reduce((s, e) => s + e.amount, 0))}
                  </span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {items.map((expense) => {
                    // OWNER/ADMIN は全件、自分の支出は本人が編集可能(API側でも権限チェックされる)
                    const canEdit = canManageAll || currentUserId === expense.memberId;
                    const member = membersById.get(expense.memberId);
                    return (
                      <li
                        key={expense.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,1fr)_9rem_7rem_5rem] md:gap-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <CategoryIconTile category={expense.category} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{expense.memo || expense.category}</p>
                            <p className="truncate text-xs text-slate-500">
                              {expense.category}・{formatTime(expense.date)}
                              <span className="md:hidden">・{expense.memberName}</span>
                            </p>
                          </div>
                        </div>
                        <div className="hidden min-w-0 items-center gap-2 md:flex">
                          <MemberAvatar
                            name={expense.memberName}
                            color={member?.color ?? "#64748b"}
                            avatarUrl={expense.memberAvatarUrl}
                            size={22}
                          />
                          <span className="truncate text-sm text-slate-700">{expense.memberName}</span>
                        </div>
                        <p className="text-right text-sm font-bold tabular-nums text-slate-900">{formatYen(expense.amount)}</p>
                        <div className="flex justify-end gap-0.5">
                          {canEdit ? (
                            <>
                              <IconButton aria-label="この支出を編集" tooltip="編集" tooltipAlign="end" size="sm" icon={<Pencil size={15} />} onClick={() => handleEdit(expense)} />
                              <IconButton
                                aria-label="この支出を削除"
                                tooltip="削除"
                                tooltipAlign="end"
                                size="sm"
                                tone="danger"
                                icon={<Trash2 size={15} />}
                                onClick={() => handleDelete(expense.id)}
                              />
                            </>
                          ) : (
                            <span className="hidden text-xs text-slate-300 md:inline">—</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="支出を編集"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              キャンセル
            </Button>
            <Button type="submit" form="edit-expense-form" loading={savingEdit}>
              変更を保存
            </Button>
          </>
        }
      >
        <form
          id="edit-expense-form"
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void saveEdit();
          }}
        >
          <GenreSelect value={editCategory} onChange={setEditCategory} required />
          <FormField label="金額" htmlFor="edit-amount" required>
            <NumberInput id="edit-amount" suffix="円" className="text-right tabular-nums" value={editAmount} onChange={setEditAmount} />
          </FormField>
          <TextField label="使った日" required type="date" value={editDate} onChange={setEditDate} />
          <TextField label="メモ" optional value={editMemo} onChange={setEditMemo} />
        </form>
      </Modal>
    </AppShell>
  );
}

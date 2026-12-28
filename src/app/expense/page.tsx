"use client";

import { useState, useEffect, useRef, useId } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Camera, Users, X } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/layout/PageHeader";
import RouteLoading from "@/components/layout/RouteLoading";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import FormField from "@/components/ui/FormField";
import GenrePicker from "@/components/ui/GenrePicker";
import GroupAvatar from "@/components/ui/GroupAvatar";
import Input from "@/components/ui/Input";
import NumberInput from "@/components/ui/NumberInput";
import MemberAvatar from "@/components/ui/MemberAvatar";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Select from "@/components/ui/Select";
import Spinner from "@/components/ui/Spinner";
import { formatYen } from "@/lib/format";
import type { Group, CategoryName } from "@/types";
import {
  isAuthenticated,
  getGroups,
  getSelectedGroupId,
  setSelectedGroupId,
  getGroup,
  createExpense,
  analyzeReceipt,
  ApiClientError,
} from "@/lib/apiClient";

function normalizeCategory(category: string): CategoryName {
  if (category === "交通費") return "交通";
  if (category === "住居費") return "住居";
  if (category === "通信費") return "通信";
  if (category === "医療費") return "医療";
  const valid: CategoryName[] = [
    "貯金", "住居", "交通", "食費", "娯楽",
    "医療", "日用品", "通信", "美容", "教育", "その他",
  ];
  if (valid.includes(category as CategoryName)) return category as CategoryName;
  return "その他";
}

function todayForInput() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Canvas で画像を最大 1024px・JPEG 0.8 品質にリサイズして base64 を返す */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 1024;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) {
          height = Math.round((height * MAX) / width);
          width = MAX;
        } else {
          width = Math.round((width * MAX) / height);
          height = MAX;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("canvas error")); return; }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("load error")); };
    img.src = url;
  });
}

export default function ExpensePage() {
  const router = useRouter();
  const fieldId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const focusAmountAfterSaveRef = useRef(false);

  const [genre, setGenre] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [expenseDate, setExpenseDate] = useState(todayForInput);
  const [isReady, setIsReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [switchingGroup, setSwitchingGroup] = useState(false);
  const [group, setGroup] = useState<Group | null>(null);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [shares, setShares] = useState<Record<string, string>>({});
  // 既定は「均等」。2人の生活費も、10〜30人のサークルも、ほとんどの支出は均等割りなので操作ゼロで登録できる
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal");
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const loadGroupData = async (groupId: string, withSwitchLoading = false) => {
    if (withSwitchLoading) setSwitchingGroup(true);
    const groupData = await getGroup(groupId);
    setGroup(groupData);
    const n = groupData.members.length;
    const base = Math.floor(100 / n / 10) * 10;
    const extra = (100 - base * n) / 10;
    const initial = Object.fromEntries(
      groupData.members.map((m, i) => [m.id, String(base + (i < extra ? 10 : 0))])
    );
    setShares(initial);
    setSelectedGroupId(groupData.id);
    if (withSwitchLoading) setSwitchingGroup(false);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    getGroups()
      .then(async (groupList) => {
        setMyGroups(groupList);
        if (groupList.length === 0) { setIsReady(true); return; }
        const savedId = getSelectedGroupId();
        const resolvedId =
          savedId && groupList.some((g) => g.id === savedId) ? savedId : groupList[0].id;
        await loadGroupData(resolvedId);
        setIsReady(true);
      })
      .catch(() => { router.replace("/dashboard"); });
  }, [router]);

  useEffect(() => {
    if (!loading && focusAmountAfterSaveRef.current) {
      focusAmountAfterSaveRef.current = false;
      amountRef.current?.focus();
    }
  }, [loading]);

  const handleGroupChange = async (nextGroupId: string) => {
    if (!nextGroupId || nextGroupId === group?.id) return;
    try {
      await loadGroupData(nextGroupId, true);
    } catch {
      toast.error("グループ切替に失敗しました");
      setSwitchingGroup(false);
    }
  };

  const handleReceiptSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // input をリセットして同じファイルを再選択できるようにする
    e.target.value = "";

    setAnalyzing(true);
    try {
      const base64 = await compressImage(file);
      setReceiptPreview(base64);
      const result = await analyzeReceipt(base64);

      if (result.amount !== null) {
        setAmount(String(result.amount));
      }
      if (result.category) {
        setGenre(result.category);
      }
      if (result.memo) {
        setMemo(result.memo);
      }

      if (result.confidence === "low") {
        toast("読み取り精度が低い可能性があります。内容をご確認ください", { icon: "⚠️" });
      } else {
        toast.success("レシートを読み取りました");
      }
    } catch (err) {
      setReceiptPreview(null);
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("レシートの読み取りに失敗しました。手入力してください");
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRegister = async () => {
    if (!genre || !amount) {
      toast.error("ジャンルと金額を入力してください");
      return;
    }
    if (!group) return;
    // 均等なら 100/人数 をそのまま送る(10%刻みのスライダーでは 3人・11人以上を均等にできないため)
    const shareItems = group.members.map((m) => ({
      userId: m.id,
      percent: splitMode === "equal" ? 100 / group.members.length : Number(shares[m.id] || 0),
    }));
    const totalPercent = shareItems.reduce((s, item) => s + item.percent, 0);
    if (Math.abs(totalPercent - 100) > 0.01) {
      toast.error("配分比率の合計を100%にしてください");
      return;
    }

    setLoading(true);
    try {
      await createExpense(group.id, {
        category: normalizeCategory(genre),
        amount: Number(amount),
        memo: memo || undefined,
        date: expenseDate,
        shares: shareItems,
      });
      toast.success("支出を登録しました");
      setGenre("");
      setAmount("");
      setMemo("");
      setReceiptPreview(null);
      // 続けて次の支出を打てるよう、入力欄が使える状態に戻ったら金額欄へフォーカスする
      focusAmountAfterSaveRef.current = true;
    } catch (e) {
      if (e instanceof ApiClientError) {
        toast.error(e.message);
      } else {
        toast.error("登録に失敗しました");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isReady) {
    return <RouteLoading text="支出入力画面を準備中..." withShell />;
  }
  if (!group) {
    return (
      <AppShell>
        <PageHeader title="支出を入力" />
        <Card>
          <EmptyState
            icon={<Users size={22} />}
            title="まだグループがありません"
            description="グループを作成するか、招待リンクから参加してください。"
            action={<Button href="/groups/new">グループを作成</Button>}
          />
        </Card>
      </AppShell>
    );
  }

  const isFormDisabled = analyzing || loading;
  const shareTotal = group.members.reduce((sum, m) => sum + Number(shares[m.id] || 0), 0);
  const shareValid = shareTotal === 100;

  return (
    <AppShell>
      <PageHeader title="支出を入力" />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void handleRegister();
        }}
        className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start"
      >
        <div className="space-y-4">
          {/* グループ選択は1行に収め、金額欄をできるだけ上に出す */}
          <Card>
            <div className="flex items-center gap-3">
              <GroupAvatar name={group.name} color={group.color} iconUrl={group.iconUrl} size={36} />
              <div className="min-w-0 flex-1">
                <Select
                  aria-label="入力対象グループ"
                  value={group.id}
                  onChange={(e) => handleGroupChange(e.target.value)}
                  disabled={isFormDisabled}
                  options={myGroups.map((g) => ({ value: g.id, label: g.name }))}
                />
              </div>
              <Badge tone="neutral" className="shrink-0">
                <Users size={12} aria-hidden />
                {group.members.length}人
              </Badge>
            </div>
            {switchingGroup && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Spinner size={12} /> グループを切り替え中...
              </p>
            )}
          </Card>

          <Card
            title="内容"
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isFormDisabled}
                loading={analyzing}
                leftIcon={<Camera size={14} />}
                aria-label="レシートを読み取る"
              >
                {analyzing ? "解析中..." : "レシート読取"}
              </Button>
            }
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleReceiptSelect}
            />

            {receiptPreview && (
              <div className="relative mb-4 rounded-[var(--radius-control)] border border-slate-200 bg-slate-50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- Data URLのプレビューのため */}
                <img src={receiptPreview} alt="レシートプレビュー" className="mx-auto max-h-40 object-contain" />
                <button
                  type="button"
                  onClick={() => setReceiptPreview(null)}
                  className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-900/60 text-white"
                  aria-label="プレビューを閉じる"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <fieldset disabled={isFormDisabled} className="space-y-5 disabled:opacity-60">
              {/* いちばん大事な金額を先頭に大きく。開いたらすぐ打てるようにする */}
              <FormField label="金額" htmlFor={`${fieldId}-amount`} required>
                <NumberInput
                  ref={amountRef}
                  id={`${fieldId}-amount`}
                  placeholder="0"
                  suffix={<span className="text-base font-bold">円</span>}
                  className="h-14 pr-12 text-right text-3xl font-bold tabular-nums sm:h-14 sm:text-3xl"
                  value={amount}
                  onChange={setAmount}
                  aria-label="使った金額を入力"
                />
              </FormField>
              <GenrePicker value={genre} onChange={setGenre} required />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="使った日" htmlFor={`${fieldId}-date`} required>
                  <Input
                    id={`${fieldId}-date`}
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    aria-label="使った日を選択"
                  />
                </FormField>
                <FormField label="メモ" htmlFor={`${fieldId}-memo`} optional>
                  <Input
                    id={`${fieldId}-memo`}
                    placeholder="店名・内容など"
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    aria-label="メモを入力"
                  />
                </FormField>
              </div>
            </fieldset>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-8">
          <Card
            title="負担割合"
            info={splitMode === "equal" ? "メンバー全員で同じ額ずつ負担します" : "10%単位で設定します。合計が100%になるようにしてください。"}
            actions={
              <SegmentedControl
                aria-label="負担の分け方"
                value={splitMode}
                onChange={setSplitMode}
                disabled={isFormDisabled}
                options={[
                  { value: "equal", label: "均等" },
                  { value: "custom", label: "割合を指定" },
                ]}
              />
            }
          >
            {splitMode === "equal" ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex shrink-0 -space-x-1.5" aria-hidden>
                    {group.members.slice(0, 6).map((m) => (
                      <MemberAvatar key={m.id} name={m.name} color={m.color} avatarUrl={m.avatarUrl} size={26} className="ring-2 ring-white" />
                    ))}
                  </span>
                  <span className="truncate text-sm text-slate-700">
                    {group.members.length > 6 && <span className="mr-1 text-xs text-slate-500">+{group.members.length - 6}</span>}
                    {group.members.length}人で均等
                  </span>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[11px] font-bold text-slate-500">1人あたり</p>
                  <p className="text-base font-bold tabular-nums text-slate-900">
                    {amount ? formatYen(Math.round(Number(amount) / group.members.length)) : "—"}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-3 flex justify-end">
                  <Badge tone={shareValid ? "success" : "danger"}>合計 {shareTotal}%</Badge>
                </div>
                <fieldset disabled={isFormDisabled} className="space-y-4 disabled:opacity-60">
                  {group.members.map((m) => {
                    const val = Number(shares[m.id] || 0);
                    return (
                      <div key={m.id}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <MemberAvatar name={m.name} color={m.color} avatarUrl={m.avatarUrl} size={24} />
                            <span className="truncate text-sm text-slate-700">{m.name}</span>
                          </div>
                          <span className="w-12 text-right text-sm font-bold tabular-nums text-slate-900">{val}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={10}
                          value={val}
                          aria-label={`${m.name}の負担割合`}
                          onChange={(e) => setShares((prev) => ({ ...prev, [m.id]: e.target.value }))}
                          className="mt-2 h-1.5 w-full cursor-pointer accent-primary"
                        />
                      </div>
                    );
                  })}
                </fieldset>
                {!shareValid && <p className="mt-3 text-xs font-medium text-red-600">合計を100%にしてください</p>}
              </>
            )}
          </Card>

          <Button type="submit" size="lg" fullWidth loading={loading} disabled={analyzing} className="hidden lg:inline-flex">
            登録する
          </Button>
        </div>

        {/* スマホ: 登録ボタンを下部タブのすぐ上に固定し、片手の親指で押せるようにする */}
        <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 -mx-4 bg-gradient-to-t from-canvas via-canvas/95 to-canvas/0 px-4 pb-2 pt-4 sm:-mx-6 sm:px-6 lg:hidden">
          <Button type="submit" size="lg" fullWidth loading={loading} disabled={analyzing}>
            登録する
          </Button>
        </div>
      </form>
    </AppShell>
  );
}

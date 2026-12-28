import Spinner from "@/components/ui/Spinner";
import AppShell from "./AppShell";

type RouteLoadingProps = {
  text?: string;
  /** ログイン後の画面ではサイドバー・タブ込みで表示する */
  withShell?: boolean;
};

/** 画面のデータを読み込んでいる間の表示 */
export default function RouteLoading({ text = "読み込み中...", withShell = false }: RouteLoadingProps) {
  const body = (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-slate-500">
      <Spinner size={28} className="text-primary" label={text} />
      <p className="text-sm">{text}</p>
    </div>
  );
  if (withShell) return <AppShell>{body}</AppShell>;
  return <div className="min-h-dvh bg-canvas">{body}</div>;
}

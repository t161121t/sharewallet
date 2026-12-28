import Spinner from "@/components/ui/Spinner";
import { cn } from "@/lib/cn";
import AppShell from "./AppShell";

type RouteLoadingProps = {
  text?: string;
  /** ログイン後の画面ではサイドバー・タブ込みで表示する */
  withShell?: boolean;
};

/** 骨組みの1ブロック。card=true はカードの形(白+枠線)、false は見出しなどの灰色の帯 */
function Block({ className, card = false }: { className: string; card?: boolean }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[var(--radius-card)]",
        card ? "border border-slate-200 bg-white" : "bg-slate-200/70",
        className,
      )}
    />
  );
}

/**
 * 画面のデータを読み込んでいる間の表示。
 * ログイン後はスピナーではなく「画面の骨組み」(スケルトン)を出し、
 * 中身が出たときにレイアウトが大きく動かないようにする。読み上げ用に文言は残す。
 */
export default function RouteLoading({ text = "読み込み中...", withShell = false }: RouteLoadingProps) {
  if (withShell) {
    return (
      <AppShell>
        <div role="status" aria-live="polite">
          <span className="sr-only">{text}</span>
          <div aria-hidden>
            <Block className="mb-5 h-8 w-40" />
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <Block className="h-32" card />
              <Block className="h-32" card />
            </div>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <Block className="h-80" card />
              <Block className="hidden h-80 lg:block" card />
            </div>
          </div>
        </div>
      </AppShell>
    );
  }
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-slate-500">
        <Spinner size={28} className="text-primary" label={text} />
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
  if (withShell) return <AppShell>{body}</AppShell>;
  return <div className="min-h-dvh bg-canvas">{body}</div>;
}

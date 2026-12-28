import { cn } from "@/lib/cn";

type SpinnerProps = {
  /** px サイズ */
  size?: number;
  className?: string;
  /** スクリーンリーダー向けの読み上げテキスト */
  label?: string;
};

/** 読み込み中を表す円形のスピナー。色は親の文字色(currentColor)を引き継ぐ */
export default function Spinner({ size = 20, className, label = "読み込み中" }: SpinnerProps) {
  return (
    <svg
      role="status"
      aria-label={label}
      className={cn("animate-spin", className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-90" d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

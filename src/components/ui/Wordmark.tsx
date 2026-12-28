import { cn } from "@/lib/cn";

type WordmarkProps = {
  className?: string;
  /** 濃い背景(サイドバーなど)の上に置くときは "onDark" */
  tone?: "default" | "onDark";
};

/** サービス名の文字ロゴ */
export default function Wordmark({ className, tone = "default" }: WordmarkProps) {
  return (
    <span
      className={cn(
        "text-lg font-bold tracking-tight",
        tone === "onDark" ? "text-white" : "text-primary-900",
        className,
      )}
    >
      Share<span className={tone === "onDark" ? "text-accent-400" : "text-accent-600"}>Wallet</span>
    </span>
  );
}

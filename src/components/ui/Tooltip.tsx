"use client";

import { cloneElement, isValidElement, useId, useState, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type TooltipProps = {
  content: ReactNode;
  /** ツールチップを出す要素(ボタンなど、フォーカスできるもの) */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  /** 横方向の揃え。画面の端にある要素では start / end にするとはみ出さない */
  align?: "center" | "start" | "end";
  /**
   * 読み上げ用に要素と関連付けるか。
   * アイコンボタンのように aria-label と同じ文言を出すだけなら false にして二重読み上げを防ぐ
   */
  describe?: boolean;
  className?: string;
};

/**
 * マウスを乗せた時・キーボードでフォーカスした時に出る小さな吹き出し。
 * 表示の切り替えはCSSで行う。Escキーで閉じられる。
 */
export default function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  describe = true,
  className,
}: TooltipProps) {
  const id = useId();
  // Escキーで一時的に隠す(マウスが離れる・フォーカスが外れると元に戻る)
  const [dismissed, setDismissed] = useState(false);
  const trigger =
    describe && isValidElement(children) ? cloneElement(children, { "aria-describedby": id }) : children;

  return (
    <span
      className="group/tooltip relative inline-flex"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing && !dismissed) setDismissed(true);
      }}
      onMouseLeave={() => setDismissed(false)}
      onBlur={() => setDismissed(false)}
    >
      {trigger}
      <span
        id={describe ? id : undefined}
        role={describe ? "tooltip" : undefined}
        aria-hidden={describe ? undefined : true}
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-72 rounded-[var(--radius-control)] bg-slate-800 px-2.5 py-1.5",
          "text-left text-xs font-medium leading-relaxed text-white shadow-[var(--shadow-overlay)]",
          "invisible opacity-0 transition-opacity duration-150",
          "group-hover/tooltip:visible group-hover/tooltip:opacity-100 group-hover/tooltip:delay-300",
          "group-focus-within/tooltip:visible group-focus-within/tooltip:opacity-100",
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5",
          align === "center" && "left-1/2 -translate-x-1/2",
          align === "start" && "left-0",
          align === "end" && "right-0",
          dismissed && "!invisible !opacity-0",
          className,
        )}
      >
        {content}
      </span>
    </span>
  );
}

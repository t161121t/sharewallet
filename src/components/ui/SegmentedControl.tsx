"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

export type SegmentedOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  /** 読み上げ用のグループ名 */
  "aria-label": string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * 2〜3択の切り替え(例: 均等 / 割合を指定)。
 * キーボードでは radiogroup として、Tab で入り左右の矢印キーで切り替える。
 */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled,
  className,
  ...rest
}: SegmentedControlProps<T>) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (index: number) => {
    const next = (index + options.length) % options.length;
    onChange(options[next].value);
    requestAnimationFrame(() => ref.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus());
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={rest["aria-label"]}
      className={cn("inline-flex rounded-[var(--radius-control)] bg-slate-100 p-0.5", className)}
    >
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(index + 1); }
              else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(index - 1); }
            }}
            className={cn(
              "h-9 rounded-[calc(var(--radius-control)-2px)] px-3 text-xs font-bold transition-colors sm:h-7",
              "disabled:cursor-not-allowed disabled:opacity-50",
              checked ? "bg-white text-primary-800 shadow-[var(--shadow-card)]" : "text-slate-500 hover:text-slate-800",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

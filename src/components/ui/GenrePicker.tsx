"use client";

import { useId, useRef } from "react";
import CategoryIcon from "@/components/icons/CategoryIcon";
import { categoryColor } from "@/lib/categories";
import { cn } from "@/lib/cn";
import type { CategoryName } from "@/types";
import { GENRE_OPTIONS } from "./GenreSelect";

type GenrePickerProps = {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
};

/**
 * 支出のジャンルを1タップで選ぶボタン群(プルダウンより速い。毎日の入力用)。
 * キーボードでは radiogroup として、Tab で入り矢印キーで選ぶ。
 */
export default function GenrePicker({ value, onChange, required, error }: GenrePickerProps) {
  const labelId = useId();
  const errorId = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const selectedIndex = GENRE_OPTIONS.findIndex((o) => o.value === value);
  const focusIndex = selectedIndex >= 0 ? selectedIndex : 0;

  const select = (index: number) => {
    const next = (index + GENRE_OPTIONS.length) % GENRE_OPTIONS.length;
    onChange(GENRE_OPTIONS[next].value);
    requestAnimationFrame(() => {
      groupRef.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); select(index + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); select(index - 1); }
    else if (e.key === "Home") { e.preventDefault(); select(0); }
    else if (e.key === "End") { e.preventDefault(); select(GENRE_OPTIONS.length - 1); }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <span id={labelId} className="text-sm font-bold text-slate-700">ジャンル</span>
        {required && (
          <span className="rounded-sm bg-red-50 px-1.5 py-px text-[11px] font-bold leading-4 text-red-600">必須</span>
        )}
      </div>
      <div
        ref={groupRef}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="grid grid-cols-4 gap-2 sm:grid-cols-6"
      >
        {GENRE_OPTIONS.map((option, index) => {
          const checked = option.value === value;
          const color = categoryColor(option.value as CategoryName);
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={index === focusIndex ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-[var(--radius-control)] border px-1 py-2 text-xs font-bold transition-colors",
                checked
                  ? "border-primary bg-primary-50 text-primary-800 ring-1 ring-primary"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100",
              )}
            >
              <span style={{ color }} aria-hidden>
                <CategoryIcon category={option.value as CategoryName} size={20} />
              </span>
              <span className="leading-none">{option.label}</span>
            </button>
          );
        })}
      </div>
      {error && <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

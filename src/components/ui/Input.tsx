import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** エラー時に赤枠にする */
  invalid?: boolean;
  /** 入力欄の右端に置く単位など(例: 円) */
  suffix?: ReactNode;
};

// スマホでは16px未満の入力欄にフォーカスすると iOS Safari が画面を拡大してしまうため、sm 未満は 16px にする
export const controlClassName = cn(
  "w-full h-11 sm:h-10 rounded-[var(--radius-control)] border bg-white px-3 text-base sm:text-sm text-slate-900",
  "placeholder:text-slate-400",
  "transition-[border-color,box-shadow] duration-150 outline-none",
  "focus:border-primary-500 focus:ring-3 focus:ring-primary-100",
  "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
);

/** 1行テキストの入力欄 */
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, suffix, className, ...rest },
  ref,
) {
  const input = (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        controlClassName,
        invalid ? "border-red-500 focus:border-red-500 focus:ring-red-100" : "border-slate-300",
        suffix ? "pr-10" : undefined,
        className,
      )}
      {...rest}
    />
  );
  if (!suffix) return input;
  return (
    <div className="relative">
      {input}
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
        {suffix}
      </span>
    </div>
  );
});

export default Input;

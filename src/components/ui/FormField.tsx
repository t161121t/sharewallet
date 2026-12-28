import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FormFieldProps = {
  label: string;
  /** label要素のhtmlFor。中の入力欄のidと合わせる */
  htmlFor?: string;
  /** 「必須」バッジを表示する */
  required?: boolean;
  /** 「任意」バッジを表示する */
  optional?: boolean;
  /** 入力欄の下に出す補足説明 */
  hint?: ReactNode;
  /** エラーメッセージ(あるときはhintの代わりに赤字で表示) */
  error?: string;
  className?: string;
  children: ReactNode;
};

/**
 * ラベル・必須/任意バッジ・補足説明・エラーをまとめた入力欄の枠。
 * Input / Select などの入力部品を children に入れて使う。
 */
export default function FormField({
  label,
  htmlFor,
  required,
  optional,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  const messageId = htmlFor ? `${htmlFor}-message` : undefined;
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1.5 flex items-center gap-2">
        <label htmlFor={htmlFor} className="text-sm font-bold text-slate-700">
          {label}
        </label>
        {required && (
          <span className="rounded-sm bg-red-50 px-1.5 py-px text-[11px] font-bold leading-4 text-red-600">必須</span>
        )}
        {optional && (
          <span className="rounded-sm bg-slate-100 px-1.5 py-px text-[11px] font-bold leading-4 text-slate-500">任意</span>
        )}
      </div>
      {children}
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

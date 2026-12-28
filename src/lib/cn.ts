import { twMerge } from "tailwind-merge";

/**
 * 条件付きでクラス名を結合するヘルパー。
 * tailwind-merge により、後から渡したクラスが同じ種類の先のクラスを上書きする
 * (例: cn("text-slate-700", "text-red-600") → "text-red-600")。
 * 共通コンポーネントに className を渡して見た目を調整するときに必要。
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(" "));
}

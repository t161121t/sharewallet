import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** 区切り線つきの行リスト。Card(padding="none")の中に置くことが多い */
export function List({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn("divide-y divide-slate-100", className)}>{children}</ul>;
}

type ListItemProps = {
  /** 左端のアイコン・アバター */
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 右端の金額・ボタンなど */
  trailing?: ReactNode;
  /** 指定すると行全体がリンクになり、右端に「>」が付く */
  href?: string;
  className?: string;
};

/** List の1行 */
export function ListItem({ leading, title, description, trailing, href, className }: ListItemProps) {
  const body = (
    <>
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-slate-900">{title}</div>
        {description && <div className="mt-0.5 truncate text-xs text-slate-500">{description}</div>}
      </div>
      {trailing && <div className="flex shrink-0 items-center gap-1">{trailing}</div>}
      {href && <ChevronRight size={16} className="shrink-0 text-slate-400" aria-hidden />}
    </>
  );
  const rowClass = cn("flex items-center gap-3 px-4 py-3 sm:px-5", className);
  return (
    <li>
      {href ? (
        <Link href={href} className={cn(rowClass, "transition-colors hover:bg-slate-50")}>
          {body}
        </Link>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

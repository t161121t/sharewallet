"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import IconButton from "./IconButton";

const FOCUSABLE =
  'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** 下部のボタン領域(キャンセル・保存など) */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * ダイアログ。スマホでは画面下からせり上がるシート、PC幅では中央のダイアログとして表示する。
 * Escキー・背景クリックで閉じる。開いている間は Tab キーのフォーカスがモーダルの中だけを巡回する。
 */
export default function Modal({ open, onClose, title, description, footer, children }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // onClose が毎回作り直されても、フォーカス処理をやり直さないように最新の関数だけを参照する
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    // 閉じたあとに、開く前にフォーカスしていた要素(編集ボタンなど)へ戻す
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusables = () =>
      panel ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => !el.hasAttribute("disabled")) : [];

    // 最初の入力欄にフォーカス(無ければパネル自体)
    const body = panel?.querySelector<HTMLElement>("[data-modal-body]");
    const firstField = body?.querySelector<HTMLElement>(FOCUSABLE);
    (firstField ?? panel)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      // 日本語入力の変換中のEscは「変換の取り消し」なので、モーダルは閉じない
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      // Tab / Shift+Tab でフォーカスがモーダルの外に出ないよう、端で反対側へ戻す
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden
        className="absolute inset-0 bg-slate-900/40 animate-[fade-in_150ms_ease-out]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[90dvh] w-full flex-col rounded-t-xl bg-white shadow-[var(--shadow-overlay)] outline-none animate-[slide-up_200ms_ease-out] sm:max-w-md sm:rounded-[var(--radius-card)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id={titleId} className="text-base font-bold text-slate-900">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          <IconButton aria-label="閉じる" tooltipAlign="end" icon={<X size={18} />} size="sm" onClick={onClose} className="-mr-2 -mt-1" />
        </div>
        <div data-modal-body className="overflow-y-auto px-5 py-4">
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

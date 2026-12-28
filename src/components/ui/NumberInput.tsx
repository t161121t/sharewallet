"use client";

import { forwardRef, useRef, useState } from "react";
import { toDigits } from "@/lib/halfWidth";
import Input, { type InputProps } from "./Input";

type NumberInputProps = Omit<InputProps, "value" | "onChange" | "type"> & {
  /** 数字だけの文字列(例: "1200")。空なら "" */
  value: string;
  onChange: (digits: string) => void;
  /** 3桁区切りで表示する(既定: true) */
  grouping?: boolean;
};

/**
 * 金額などの数字入力欄。半角でも全角(日本語入力ON)でも入力できる。
 * - 日本語入力の変換中は打った文字をそのまま見せ、確定したら半角数字にそろえる
 *   (変換中に文字を消すと、入力そのものができなくなるため)
 * - `type="number"` は全角を受け付けないブラウザがあるので使わず、`inputMode="numeric"` にする
 */
const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { value, onChange, grouping = true, className, ...rest },
  ref,
) {
  const composingRef = useRef(false);
  const [draft, setDraft] = useState<string | null>(null);
  const display = value === "" ? "" : grouping ? Number(value).toLocaleString("ja-JP") : value;

  const commit = (raw: string) => {
    setDraft(null);
    onChange(toDigits(raw));
  };

  return (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className={className}
      value={draft ?? display}
      onCompositionStart={() => {
        composingRef.current = true;
      }}
      onCompositionEnd={(e) => {
        composingRef.current = false;
        commit(e.currentTarget.value);
      }}
      onChange={(e) => {
        const native = e.nativeEvent as InputEvent;
        if (composingRef.current || native.isComposing) setDraft(e.target.value);
        else commit(e.target.value);
      }}
      {...rest}
    />
  );
});

export default NumberInput;

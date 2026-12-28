"use client";

import { useId } from "react";
import FormField from "./FormField";
import Select, { type SelectOption } from "./Select";

export const GENRE_OPTIONS: SelectOption[] = [
  { value: "食費", label: "食費" },
  { value: "交通", label: "交通費" },
  { value: "住居", label: "住居費" },
  { value: "日用品", label: "日用品" },
  { value: "娯楽", label: "娯楽" },
  { value: "通信", label: "通信費" },
  { value: "医療", label: "医療費" },
  { value: "美容", label: "美容" },
  { value: "教育", label: "教育" },
  { value: "貯金", label: "貯金" },
  { value: "その他", label: "その他" },
];

type GenreSelectProps = {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
};

/** 支出のジャンル(カテゴリ)を選ぶプルダウン */
export default function GenreSelect({ value, onChange, required, error }: GenreSelectProps) {
  const id = useId();
  return (
    <FormField label="ジャンル" htmlFor={id} required={required} error={error}>
      <Select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={GENRE_OPTIONS}
        placeholder="選択してください"
        invalid={Boolean(error)}
      />
    </FormField>
  );
}

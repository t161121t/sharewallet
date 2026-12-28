"use client";

import { useId, type ReactNode } from "react";
import FormField from "./FormField";
import Input, { type InputProps } from "./Input";

type TextFieldProps = Omit<InputProps, "onChange" | "value" | "invalid"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
};

/** ラベル付きの1行入力欄(FormField + Input の組み合わせ) */
export default function TextField({
  label,
  value,
  onChange,
  required,
  optional,
  hint,
  error,
  id,
  className,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FormField
      label={label}
      htmlFor={inputId}
      required={required}
      optional={optional}
      hint={hint}
      error={error}
      className={className}
    >
      <Input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        invalid={Boolean(error)}
        aria-describedby={error || hint ? `${inputId}-message` : undefined}
        aria-required={required || undefined}
        {...inputProps}
      />
    </FormField>
  );
}

import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  hint?: string;
}

export function Input({ label, hint, ...rest }: InputProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...rest} />
      {hint && <small className="muted small">{hint}</small>}
    </label>
  );
}

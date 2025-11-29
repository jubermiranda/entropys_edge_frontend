import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, ...rest }: InputProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...rest} />
      {error ? <small className="error-text">{error}</small> : hint ? <small className="muted small">{hint}</small> : null}
    </label>
  );
}

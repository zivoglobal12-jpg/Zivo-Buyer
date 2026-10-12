import React from 'react';

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

/** Hairline field used by both auth forms; the label sits above, not floating. */
export function AuthInput({ label, hint, id, className = '', ...rest }: AuthInputProps) {
  const inputId = id || `auth-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`;

  return (
    <div>
      <label htmlFor={inputId} className="eyebrow mb-2 block text-[10px] text-graphite">
        {label}
        {hint && <span className="ml-2 font-normal normal-case tracking-normal text-stone">{hint}</span>}
      </label>
      <input
        id={inputId}
        className={`w-full border border-line-strong bg-paper px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-ink disabled:opacity-60 ${className}`}
        {...rest}
      />
    </div>
  );
}

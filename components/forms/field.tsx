import type { ReactNode } from "react";

export function Field({
  id,
  label,
  error,
  hint,
  required,
  optionalLabel = "facultatif",
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optionalLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-[13.5px] font-semibold">
        <span>
          {label}
          {required && (
            <span className="text-copper-ink" aria-hidden>
              {" "}
              *
            </span>
          )}
        </span>
        {!required && <span className="text-[12px] font-normal text-steel">{optionalLabel}</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] font-medium text-red-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-steel">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Attributs ARIA à poser sur le contrôle associé à un Field */
export function describedBy(id: string, error?: string, hint?: string) {
  return {
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
}

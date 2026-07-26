import type { ReactNode } from 'react';

/** Shared control styling for inputs and selects. */
export const controlClass =
  'w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-[15px] focus-visible:border-primary';

/** Labelled form field. The <label> wraps the control for implicit association. */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

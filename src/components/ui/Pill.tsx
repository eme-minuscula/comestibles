import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

export type PillTone =
  'neutral' | 'primary' | 'accent' | 'warn' | 'danger' | 'success';

const TONES: Record<PillTone, string> = {
  neutral: 'bg-surface-2 text-muted',
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent/20 text-accent',
  warn: 'bg-warn/15 text-warn',
  danger: 'bg-danger/15 text-danger',
  success: 'bg-success/15 text-success',
};

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
}

/** Small status label. */
export function Pill({ tone = 'neutral', className, ...props }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}

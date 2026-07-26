import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

/** Notion-like surface: soft border, gentle shadow, rounded corners. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface shadow-card',
        className,
      )}
      {...props}
    />
  );
}

import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'brand';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'border-border bg-surface-soft text-muted-foreground',
  success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  warning: 'border-brand-500/35 bg-brand-500/10 text-brand-700',
  danger: 'border-rose-400/35 bg-rose-500/10 text-rose-200',
  brand: 'border-brand-500/35 bg-brand-500/10 text-brand-700'
};

export function Badge({
  tone = 'neutral',
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold', toneClasses[tone], className)}
      {...props}
    >
      {children}
    </span>
  );
}

import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';

import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'cwt-button-shine border border-brand-500/80 bg-gradient-to-r from-brand-500 via-brand-600 to-brand-500 text-black shadow-[0_0_28px_rgb(var(--cwt-glow)/0.20)] hover:shadow-[0_0_38px_rgb(var(--cwt-glow)/0.30)]',
  secondary:
    'border border-border bg-surface-soft/80 text-foreground shadow-soft hover:border-brand-500/55 hover:bg-surface-soft',
  ghost: 'border border-transparent bg-transparent text-foreground hover:border-border hover:bg-surface-soft/70'
};

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; children: ReactNode }) {
  return (
    <button
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  className,
  children,
  href,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; href: Route; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-background',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

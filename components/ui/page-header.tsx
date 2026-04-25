import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4">
      {eyebrow ? <Badge tone="brand" className="w-fit">{eyebrow}</Badge> : null}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-3">
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground lg:text-5xl">{title}</h1>
          {description ? <p className="max-w-2xl text-base leading-7 text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}

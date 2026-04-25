import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { PublishedCourseCard } from '@/features/catalog/types';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { formatIqdMinor } from '@/lib/domain/finance';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export function PublicCourseCard({
  course,
  locale,
  copy,
  compact = false
}: {
  course: PublishedCourseCard;
  locale: Locale;
  copy: Record<string, string>;
  compact?: boolean;
}) {
  return (
    <Card className="group h-full overflow-hidden">
      <CardContent className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone="success">{copy.publishedBadge}</Badge>
          <Badge tone="brand">{course.categoryName}</Badge>
        </div>

        <div className="mt-4 flex-1">
          <h2 className={compact ? 'font-display text-2xl font-bold text-foreground' : 'font-display text-3xl font-bold text-foreground'}>
            {course.title}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{course.shortDescription}</p>
        </div>

        <dl className="mt-5 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface-soft/65 p-3">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">{copy.instructorLabel}</dt>
            <dd className="mt-1 font-semibold text-foreground">{course.instructorName}</dd>
          </div>
          <div className="rounded-lg border border-border bg-surface-soft/65 p-3">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">{copy.levelLabel}</dt>
            <dd className="mt-1 font-semibold text-foreground">{course.level}</dd>
          </div>
          <div className="rounded-lg border border-border bg-surface-soft/65 p-3">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">{copy.languageLabel}</dt>
            <dd className="mt-1 font-semibold text-foreground">{course.languageScope}</dd>
          </div>
          <div className="rounded-lg border border-border bg-surface-soft/65 p-3">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">{copy.publishedPrefix}</dt>
            <dd className="mt-1 font-semibold text-foreground">
              {course.publishedAt ? formatLocalizedDate(course.publishedAt, locale) : copy.recently}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <span className="text-base font-bold text-brand-700">{formatIqdMinor(course.priceMinor, locale)}</span>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={buildLocalizedPath(locale, `/instructors/${course.instructorSlug}`)} variant="ghost">
              {copy.viewInstructor}
            </ButtonLink>
            <ButtonLink href={buildLocalizedPath(locale, `/courses/${course.slug}`)} variant="secondary">
              {copy.viewCourse}
            </ButtonLink>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

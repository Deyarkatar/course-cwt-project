import { PublicCourseCard } from '@/components/catalog/course-card';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SiteShell } from '@/components/layout/site-shell';
import { getPublishedCourseCards } from '@/features/catalog/queries';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale, buildLocalizedPath } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

type CoursesSearchParams = Record<string, string | string[] | undefined>;

function readSearchParam(searchParams: CoursesSearchParams, key: string): string {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

function getUniqueOptions(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((left, right) => left.localeCompare(right));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/courses',
    title: ui.courses.title,
    description: ui.courses.description
  });
}

export default async function CoursesPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<CoursesSearchParams>;
}) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const ui = getUiCopy(locale);
  const publishedCourses = await getPublishedCourseCards(locale);

  const query = readSearchParam(resolvedSearchParams, 'q').trim();
  const category = readSearchParam(resolvedSearchParams, 'category').trim();
  const level = readSearchParam(resolvedSearchParams, 'level').trim();
  const language = readSearchParam(resolvedSearchParams, 'language').trim();

  const normalizedQuery = query.toLowerCase();
  const filteredCourses = publishedCourses.filter((course) => {
    const matchesQuery = normalizedQuery
      ? [course.title, course.shortDescription, course.instructorName, course.categoryName, course.level, course.languageScope]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      : true;
    const matchesCategory = category ? course.categorySlug === category : true;
    const matchesLevel = level ? course.level === level : true;
    const matchesLanguage = language ? course.languageScope === language : true;

    return matchesQuery && matchesCategory && matchesLevel && matchesLanguage;
  });

  const categoryOptions = getUniqueOptions(publishedCourses.map((course) => course.categorySlug));
  const levelOptions = getUniqueOptions(publishedCourses.map((course) => course.level));
  const languageOptions = getUniqueOptions(publishedCourses.map((course) => course.languageScope));
  const categoryNames = new Map(publishedCourses.map((course) => [course.categorySlug, course.categoryName]));
  const hasFilters = Boolean(query || category || level || language);

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={ui.courses.eyebrow}
          title={ui.courses.title}
          description={ui.courses.description}
          actions={<ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">{ui.courses.teachCallToAction}</ButtonLink>}
        />

        <Card>
          <CardContent>
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-2xl font-bold text-foreground">{ui.courses.searchHeading}</h2>
              <p className="text-sm leading-6 text-muted-foreground">{ui.courses.filterNote}</p>
            </div>
            <form action={buildLocalizedPath(locale, '/courses')} className="mt-5 grid gap-3 lg:grid-cols-[minmax(14rem,1.2fr)_repeat(3,minmax(10rem,0.8fr))_auto]">
              <input
                name="q"
                defaultValue={query}
                placeholder={ui.courses.searchPlaceholder}
                className="min-h-11 rounded-lg border border-border bg-surface-soft px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-brand-500"
              />
              <label className="sr-only" htmlFor="category-filter">{ui.courses.categoryFilterLabel}</label>
              <select
                id="category-filter"
                name="category"
                defaultValue={category}
                className="min-h-11 rounded-lg border border-border bg-surface-soft px-4 text-sm text-foreground outline-none focus:border-brand-500"
              >
                <option value="">{ui.courses.allFilterOption}</option>
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>{categoryNames.get(option) ?? option}</option>
                ))}
              </select>
              <label className="sr-only" htmlFor="level-filter">{ui.courses.levelFilterLabel}</label>
              <select
                id="level-filter"
                name="level"
                defaultValue={level}
                className="min-h-11 rounded-lg border border-border bg-surface-soft px-4 text-sm text-foreground outline-none focus:border-brand-500"
              >
                <option value="">{ui.courses.allFilterOption}</option>
                {levelOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <label className="sr-only" htmlFor="language-filter">{ui.courses.languageFilterLabel}</label>
              <select
                id="language-filter"
                name="language"
                defaultValue={language}
                className="min-h-11 rounded-lg border border-border bg-surface-soft px-4 text-sm text-foreground outline-none focus:border-brand-500"
              >
                <option value="">{ui.courses.allFilterOption}</option>
                {languageOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <div className="flex flex-wrap gap-2">
                <Button type="submit">{ui.courses.searchSubmit}</Button>
                {hasFilters ? (
                  <ButtonLink href={buildLocalizedPath(locale, '/courses')} variant="ghost">
                    {ui.courses.clearFilters}
                  </ButtonLink>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        {publishedCourses.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-sm leading-7 text-muted-foreground">{ui.courses.emptyState}</p>
            </CardContent>
          </Card>
        ) : filteredCourses.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-sm leading-7 text-muted-foreground">{ui.courses.filteredEmptyState}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <PublicCourseCard key={course.slug} course={course} locale={locale} copy={ui.courses} />
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}

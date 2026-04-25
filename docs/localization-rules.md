# Localization Rules

## 1. Purpose

Kurd Courses is multilingual by design. Localization must support public SEO pages, dashboard interfaces, localized slugs, translated content, and locale-aware routing without duplicating business logic.

## 2. Supported Locales

- `ku` for Kurdish
- `ar` for Arabic
- `en` for English

The default locale is `ku`.

## 3. Routing Rules

- All public pages must use a locale prefix.
- Auth pages must also use locale prefixes.
- Dashboard pages may be localized for UI text but must remain protected and `noindex`.
- The root path should redirect to the detected locale or default locale.

## 4. Content Localization Model

Use translation tables for SEO-relevant and user-facing content:

- `CourseRevisionTranslation`
- `LessonRevisionTranslation`
- `CategoryTranslation`
- `InstructorProfileTranslation`
- Any future policy page translations that appear in the public sitemap

## 5. Slug Rules

- Slugs must be stored per locale.
- Slugs must be unique within a locale.
- Slugs must be generated deterministically on the server.
- Slugs should be normalized to stable ASCII-friendly values unless a locale-specific transliteration rule is explicitly required.
- A slug change after publication must create a redirect history record so SEO links remain stable.

## 6. Instructor Profile Localization

Instructor public profiles must support localized SEO data.

Required localized fields:
- display name
- slug
- headline
- bio
- SEO title
- SEO description

Public instructor pages must render the selected locale’s translation row and canonicalize to that locale.

## 7. Directionality

- Kurdish and Arabic interfaces must support right-to-left layout when the locale requires it.
- English remains left-to-right.
- Layout direction must be a presentation concern only and must not change stored business data.

## 8. Metadata Rules

- Public pages must emit locale-aware metadata.
- Use `hreflang` alternates for all supported public locales.
- Canonical URLs must point to the current locale-specific version of the page.
- Structured data should use localized content when available.

## 9. Formatting Rules

- Currency is always stored as integer IQD minor units.
- Number formatting should respect locale display conventions without changing the underlying value.
- Dates and times should be rendered in the selected locale and time zone policy, but stored in UTC.

## 10. Operational Rules

- User-facing copy should never hard-code language strings inside business logic.
- Translation loading should be server-driven and cache-aware.
- Missing translations should fall back to the configured fallback locale, not to arbitrary client defaults.

## 11. Implementation Rule

If content is visible to search engines or students, it must be localized through translation records or locale-specific layout content.
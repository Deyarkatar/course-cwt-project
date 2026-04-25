import { redirect } from 'next/navigation';

import { defaultLocale } from '@/lib/localization/locales';

export default function RootPage() {
  redirect(`/${defaultLocale}`);
}

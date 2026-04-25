'use server';

import { z } from 'zod';

import { requireCurrentUser } from '@/lib/server/auth';
import { supportedLocales } from '@/lib/localization/locales';
import { createPaymentCheckoutSession } from '@/features/payments/service';

const localeSchema = z.enum(supportedLocales);

const createCheckoutSchema = z.object({
  courseRevisionId: z.string().min(1),
  locale: localeSchema
});

export async function createPaymentCheckoutAction(input: z.input<typeof createCheckoutSchema>) {
  const currentUser = await requireCurrentUser();
  const parsedInput = createCheckoutSchema.parse(input);

  return createPaymentCheckoutSession({
    studentUserId: currentUser.id,
    courseRevisionId: parsedInput.courseRevisionId,
    locale: parsedInput.locale
  });
}

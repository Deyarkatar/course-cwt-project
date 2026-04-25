'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { reviewInstructorApplication, submitInstructorApplication } from '@/features/instructors/service';
import { buildLocalizedPath, normalizeLocale, type Locale } from '@/lib/localization/locales';
import { requireCurrentUser, requireCurrentUserForLocale } from '@/lib/server/auth';

const instructorApplicationSchema = z.object({
  displayName: z.string().trim().min(1).max(200),
  bio: z.string().trim().min(20).max(2000),
  specialties: z.string().trim().min(1).max(2000),
  preferredLocale: z.string().trim().min(1)
});

const reviewInstructorApplicationSchema = z.object({
  applicationId: z.string().trim().min(1),
  rejectionReason: z.string().trim().max(1000).optional()
});

function readFormValue(formData: FormData, key: string): string {
  const value = formData.get(key);

  if (typeof value !== 'string') {
    throw new Error(`Missing required field: ${key}.`);
  }

  return value;
}

function parseSpecialties(rawValue: string): string[] {
  return Array.from(
    new Set(
      rawValue
        .split(/[\n,;]+/)
        .map((value) => value.trim())
        .filter((value) => value.length > 0)
    )
  );
}

export async function submitInstructorApplicationAction(formData: FormData) {
  const parsedInput = instructorApplicationSchema.parse({
    displayName: readFormValue(formData, 'displayName'),
    bio: readFormValue(formData, 'bio'),
    specialties: readFormValue(formData, 'specialties'),
    preferredLocale: readFormValue(formData, 'preferredLocale')
  });

  const locale = normalizeLocale(parsedInput.preferredLocale as Locale);
  const currentUser = await requireCurrentUserForLocale(locale);

  await submitInstructorApplication(currentUser, {
    userId: currentUser.id,
    displayName: parsedInput.displayName,
    bio: parsedInput.bio,
    specialties: parseSpecialties(parsedInput.specialties),
    preferredLocale: locale
  });

  redirect(`${buildLocalizedPath(locale, '/apply-to-teach')}?submitted=1`);
}

export async function approveInstructorApplicationAction(formData: FormData) {
  const parsedInput = reviewInstructorApplicationSchema.parse({
    applicationId: readFormValue(formData, 'applicationId')
  });
  const currentUser = await requireCurrentUser();

  await reviewInstructorApplication(currentUser, {
    applicationId: parsedInput.applicationId,
    decision: 'APPROVE'
  });
}

export async function rejectInstructorApplicationAction(formData: FormData) {
  const parsedInput = reviewInstructorApplicationSchema.parse({
    applicationId: readFormValue(formData, 'applicationId'),
    rejectionReason: readFormValue(formData, 'rejectionReason')
  });
  const currentUser = await requireCurrentUser();

  await reviewInstructorApplication(currentUser, {
    applicationId: parsedInput.applicationId,
    decision: 'REJECT',
    rejectionReason: parsedInput.rejectionReason
  });
}

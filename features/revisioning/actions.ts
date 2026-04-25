'use server';

import { requireCurrentUser } from '@/lib/server/auth';
import {
  approveCourseRevision,
  createCourseDraft,
  archiveCourse,
  publishCourseRevision,
  rejectCourseRevision,
  requestCourseRevisionChanges,
  resumeSuspendedCourse,
  startCourseReview,
  submitCourseRevision,
  suspendCourse,
  updateCourseDraft
} from '@/features/revisioning/service';
import { courseDraftMutationSchema, courseDraftInputSchema, courseIdSchema, notesSchema, optionalNotesSchema, revisionIdSchema } from '@/features/revisioning/validators';

function readFormValue(formData: FormData, key: string): string {
  const value = formData.get(key);

  if (typeof value !== 'string') {
    throw new Error(`Missing required field: ${key}.`);
  }

  return value;
}

function readOptionalFormValue(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);

  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmedValue = value.trim();

  return trimmedValue.length > 0 ? trimmedValue : undefined;
}

function readDraftMutationInput(formData: FormData) {
  return courseDraftMutationSchema.parse({
    categoryId: readFormValue(formData, 'categoryId'),
    locale: readFormValue(formData, 'locale'),
    title: readFormValue(formData, 'title'),
    slug: readFormValue(formData, 'slug'),
    shortDescription: readFormValue(formData, 'shortDescription'),
    longDescription: readFormValue(formData, 'longDescription'),
    priceMinor: readFormValue(formData, 'priceMinor'),
    level: readFormValue(formData, 'level'),
    languageScope: readFormValue(formData, 'languageScope'),
    lessonTitle: readFormValue(formData, 'lessonTitle'),
    lessonContentBody: readFormValue(formData, 'lessonContentBody'),
    lessonType: readOptionalFormValue(formData, 'lessonType'),
    requirements: readOptionalFormValue(formData, 'requirements'),
    whatYouWillLearn: readOptionalFormValue(formData, 'whatYouWillLearn'),
    courseId: readOptionalFormValue(formData, 'courseId'),
    sourceRevisionId: readOptionalFormValue(formData, 'sourceRevisionId')
  });
}

function readDraftInput(formData: FormData) {
  return courseDraftInputSchema.parse({
    categoryId: readFormValue(formData, 'categoryId'),
    locale: readFormValue(formData, 'locale'),
    title: readFormValue(formData, 'title'),
    slug: readFormValue(formData, 'slug'),
    shortDescription: readFormValue(formData, 'shortDescription'),
    longDescription: readFormValue(formData, 'longDescription'),
    priceMinor: readFormValue(formData, 'priceMinor'),
    level: readFormValue(formData, 'level'),
    languageScope: readFormValue(formData, 'languageScope'),
    lessonTitle: readFormValue(formData, 'lessonTitle'),
    lessonContentBody: readFormValue(formData, 'lessonContentBody'),
    lessonType: readOptionalFormValue(formData, 'lessonType'),
    requirements: readOptionalFormValue(formData, 'requirements'),
    whatYouWillLearn: readOptionalFormValue(formData, 'whatYouWillLearn')
  });
}

function readRevisionId(formData: FormData): string {
  return revisionIdSchema.parse(readFormValue(formData, 'revisionId'));
}

function readCourseId(formData: FormData): string {
  return courseIdSchema.parse(readFormValue(formData, 'courseId'));
}

export async function createCourseDraftAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const parsedInput = readDraftMutationInput(formData);
  await createCourseDraft(currentUser, parsedInput);
}

export async function updateCourseDraftAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  const parsedInput = readDraftInput(formData);
  await updateCourseDraft(currentUser, revisionId, parsedInput);
}

export async function submitCourseRevisionAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  const submissionNotes = readOptionalFormValue(formData, 'submissionNotes');
  await submitCourseRevision(currentUser, revisionId, submissionNotes);
}

export async function startCourseReviewAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  const notes = readOptionalFormValue(formData, 'notes');
  await startCourseReview(currentUser, revisionId, notes);
}

export async function requestCourseRevisionChangesAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  await requestCourseRevisionChanges(currentUser, revisionId, notesSchema.parse(readFormValue(formData, 'notes')));
}

export async function approveCourseRevisionAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  const notes = optionalNotesSchema.parse(readOptionalFormValue(formData, 'notes'));
  await approveCourseRevision(currentUser, revisionId, notes);
}

export async function rejectCourseRevisionAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  await rejectCourseRevision(currentUser, revisionId, notesSchema.parse(readFormValue(formData, 'notes')));
}

export async function publishCourseRevisionAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const revisionId = readRevisionId(formData);
  const publicationReason = readOptionalFormValue(formData, 'publicationReason');
  await publishCourseRevision(currentUser, revisionId, publicationReason);
}

export async function suspendCourseAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const courseId = readCourseId(formData);
  await suspendCourse(currentUser, courseId, notesSchema.parse(readFormValue(formData, 'reason')));
}

export async function resumeSuspendedCourseAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const courseId = readCourseId(formData);
  await resumeSuspendedCourse(currentUser, courseId, notesSchema.parse(readFormValue(formData, 'reason')));
}

export async function archiveCourseAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const courseId = readCourseId(formData);
  await archiveCourse(currentUser, courseId, notesSchema.parse(readFormValue(formData, 'reason')));
}

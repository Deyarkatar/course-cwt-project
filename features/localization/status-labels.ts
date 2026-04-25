import { defaultLocale, type Locale } from '@/lib/localization/locales';

const localizedStatusLabels: Record<Locale, Record<string, string>> = {
  en: {
    ACTIVE: 'Active',
    ARCHIVED: 'Archived',
    SUSPENDED: 'Suspended',
    PENDING: 'Pending',
    CREATED: 'Created',
    PAID: 'Paid',
    REFUND_REQUESTED: 'Refund Requested',
    REFUNDED: 'Refunded',
    CHARGEBACK: 'Chargeback',
    AWAITING_PAYMENT: 'Awaiting Payment',
    AUTHORIZED: 'Authorized',
    CAPTURED: 'Captured',
    FAILED: 'Failed',
    EXPIRED: 'Expired',
    REQUESTED: 'Requested',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    PROCESSING: 'Processing',
    SETTLED: 'Settled',
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under Review',
    CHANGES_REQUESTED: 'Changes Requested',
    PUBLISHED: 'Published',
    RETRACTED: 'Retracted',
    COMPLETED: 'Completed',
    READY: 'Ready',
    SENT: 'Sent',
    QUEUED: 'Queued',
    REVERSED: 'Reversed',
    INSTRUCTOR_APPLICATION: 'Instructor Application',
    COURSE_REVIEW_DECISION: 'Course Review Decision'
  },
  ku: {
    ACTIVE: 'چالاک',
    ARCHIVED: 'ئەرشیڤکراو',
    SUSPENDED: 'وەستاندراو',
    PENDING: 'چاوەڕوان',
    CREATED: 'دروستکراو',
    PAID: 'پارەدراو',
    REFUND_REQUESTED: 'داوای گەڕاندنەوەی پارە',
    REFUNDED: 'پارە گەڕێندرایەوە',
    CHARGEBACK: 'گەڕاندنەوەی زۆرەملێ',
    AWAITING_PAYMENT: 'چاوەڕوانی پارەدان',
    AUTHORIZED: 'ڕێگەپێدراو',
    CAPTURED: 'پشتڕاستکراو',
    FAILED: 'سەرکەوتوو نەبوو',
    EXPIRED: 'بەسەرچوو',
    REQUESTED: 'داواکراو',
    APPROVED: 'پەسەندکراو',
    REJECTED: 'ڕەتکرایەوە',
    PROCESSING: 'لە پرۆسەدایە',
    SETTLED: 'تەواوکراو',
    DRAFT: 'ڕەشنووس',
    SUBMITTED: 'نێردراو',
    UNDER_REVIEW: 'لە پێداچوونەوەدایە',
    CHANGES_REQUESTED: 'داواکاری گۆڕانکاری',
    PUBLISHED: 'بڵاوکراوەتەوە',
    RETRACTED: 'کشێنرایەوە',
    COMPLETED: 'تەواوبوو',
    READY: 'ئامادە',
    SENT: 'نێردراو',
    QUEUED: 'لە ڕیزدایە',
    REVERSED: 'گەڕێندرایەوە',
    INSTRUCTOR_APPLICATION: 'داواکاری مامۆستا',
    COURSE_REVIEW_DECISION: 'بڕیاری پێداچوونەوەی کۆرس'
  },
  ar: {
    ACTIVE: 'نشط',
    ARCHIVED: 'مؤرشف',
    SUSPENDED: 'موقوف',
    PENDING: 'قيد الانتظار',
    CREATED: 'تم الإنشاء',
    PAID: 'مدفوع',
    REFUND_REQUESTED: 'تم طلب الاسترداد',
    REFUNDED: 'تم الاسترداد',
    CHARGEBACK: 'اعتراض مالي',
    AWAITING_PAYMENT: 'بانتظار الدفع',
    AUTHORIZED: 'مفوّض',
    CAPTURED: 'مؤكد',
    FAILED: 'فشل',
    EXPIRED: 'منتهي',
    REQUESTED: 'تم الطلب',
    APPROVED: 'تمت الموافقة',
    REJECTED: 'مرفوض',
    PROCESSING: 'قيد المعالجة',
    SETTLED: 'تمت التسوية',
    DRAFT: 'مسودة',
    SUBMITTED: 'تم الإرسال',
    UNDER_REVIEW: 'قيد المراجعة',
    CHANGES_REQUESTED: 'تعديلات مطلوبة',
    PUBLISHED: 'منشور',
    RETRACTED: 'مسحوب',
    COMPLETED: 'مكتمل',
    READY: 'جاهز',
    SENT: 'مرسل',
    QUEUED: 'في الطابور',
    REVERSED: 'معكوس',
    INSTRUCTOR_APPLICATION: 'طلب مدرب',
    COURSE_REVIEW_DECISION: 'قرار مراجعة دورة'
  }
};

function humanizeStatus(status: string): string {
  return status
    .trim()
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getLocalizedStatusLabel(locale: Locale, rawStatus: string): string {
  const status = rawStatus.trim().toUpperCase();
  const labels = localizedStatusLabels[locale] ?? localizedStatusLabels[defaultLocale];
  return labels[status] ?? humanizeStatus(status);
}

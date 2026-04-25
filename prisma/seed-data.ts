import type {
  CategoryStatus,
  CourseRevisionStatus,
  CourseStatus,
  EnrollmentStatus,
  InstructorApplicationStatus,
  LedgerAccountType,
  LedgerDirection,
  LedgerLineType,
  LedgerTransactionType,
  LessonRevisionStatus,
  LessonType,
  OrderStatus,
  PaymentStatus,
  PayoutBatchStatus,
  PayoutProofType,
  PayoutSettlementMode,
  PayoutSettlementStatus,
  RefundStatus,
  RoleName,
  VerificationStatus
} from '@prisma/client';

import type { Locale } from '@/lib/localization/locales';

export interface SeedUser {
  id: string;
  email: string;
  fullName: string;
  password: string;
  emailVerifiedDaysAgo?: number | null;
  locale: Locale;
  roles: RoleName[];
}

export interface SeedCategoryTranslation {
  locale: Locale;
  name: string;
  slug: string;
  description: string;
}

export interface SeedCategory {
  id: string;
  sortOrder: number;
  status: CategoryStatus;
  translations: SeedCategoryTranslation[];
}

export interface SeedInstructorProfileTranslation {
  locale: Locale;
  displayName: string;
  slug: string;
  headline: string;
  bio: string;
  seoTitle: string;
  seoDescription: string;
}

export interface SeedInstructorProfile {
  id: string;
  userEmail: string;
  legalName: string;
  brandName: string;
  paymentDestinationType: string;
  paymentDestinationMasked: string;
  status: VerificationStatus;
  approvedByEmail?: string;
  approvedDaysAgo?: number;
  translations: SeedInstructorProfileTranslation[];
}

export interface SeedInstructorApplication {
  id: string;
  userEmail: string;
  displayName: string;
  bio: string;
  specialties: string[];
  identityVerificationStatus: VerificationStatus;
  status: InstructorApplicationStatus;
  reviewedByEmail?: string;
  reviewedDaysAgo?: number;
  rejectionReason?: string;
  createdDaysAgo: number;
}

export interface SeedCourseRevisionTranslation {
  locale: Locale;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  seoTitle: string;
  seoDescription: string;
  requirements?: string;
  whatYouWillLearn?: string;
}

export interface SeedLessonTranslation {
  locale: Locale;
  title: string;
  contentBody: string;
  videoUrl?: string;
  resourceUrl?: string;
}

export interface SeedLesson {
  id: string;
  sortOrder: number;
  lessonType: LessonType;
  status: LessonRevisionStatus;
  translations: SeedLessonTranslation[];
}

export interface SeedCourseRevisionStatusHistory {
  id: string;
  fromStatus: string;
  toStatus: string;
  changedByEmail?: string;
  changeReason: string;
  createdDaysAgo: number;
}

export interface SeedCourseRevision {
  id: string;
  revisionNumber: number;
  status: CourseRevisionStatus;
  changeSummary: string;
  level: string;
  languageScope: string;
  priceMinor: number;
  currencyCode: 'IQD';
  defaultLocale: Locale;
  submittedByEmail?: string;
  reviewedByEmail?: string;
  submittedDaysAgo?: number;
  reviewedDaysAgo?: number;
  approvedDaysAgo?: number;
  publishedDaysAgo?: number;
  translations: SeedCourseRevisionTranslation[];
  lessons: SeedLesson[];
  statusHistory: SeedCourseRevisionStatusHistory[];
}

export interface SeedCourseStatusHistory {
  id: string;
  fromStatus: string;
  toStatus: string;
  changedByEmail?: string;
  changeReason: string;
  createdDaysAgo: number;
}

export interface SeedCoursePublication {
  id: string;
  revisionId: string;
  publishedByEmail?: string;
  publishedDaysAgo: number;
  publicationReason: string;
}

export interface SeedCourse {
  id: string;
  instructorEmail: string;
  categorySlug: string;
  status: CourseStatus;
  revisions: SeedCourseRevision[];
  currentDraftRevisionId?: string;
  currentApprovedRevisionId?: string;
  currentPublishedRevisionId?: string;
  publishedDaysAgo?: number;
  statusHistory: SeedCourseStatusHistory[];
  publication?: SeedCoursePublication;
}

export interface SeedOrderItem {
  id: string;
  courseId: string;
  courseRevisionId: string;
  quantity: number;
  unitPriceMinor: number;
  platformCommissionMinor: number;
  instructorShareMinor: number;
}

export interface SeedOrder {
  id: string;
  orderNumber: string;
  userEmail: string;
  status: OrderStatus;
  subtotalMinor: number;
  discountMinor: number;
  totalMinor: number;
  currencyCode: 'IQD';
  createdDaysAgo: number;
  paidDaysAgo?: number;
  items: SeedOrderItem[];
}

export interface SeedPayment {
  id: string;
  orderId: string;
  providerCode: 'FIB';
  providerReference: string;
  status: PaymentStatus;
  amountMinor: number;
  currencyCode: 'IQD';
  createdDaysAgo: number;
  verifiedDaysAgo?: number;
}

export interface SeedEnrollment {
  id: string;
  userEmail: string;
  courseId: string;
  courseRevisionId: string;
  orderId: string;
  status: EnrollmentStatus;
  enrolledDaysAgo: number;
}

export interface SeedLessonProgress {
  id: string;
  enrollmentId: string;
  lessonRevisionId: string;
  progressPercent: number;
  completedDaysAgo?: number;
  lastAccessedDaysAgo?: number;
}

export interface SeedRefund {
  id: string;
  orderId: string;
  paymentId: string;
  requestedByEmail: string;
  status: RefundStatus;
  amountMinor: number;
  reason: string;
  createdDaysAgo: number;
}

export interface SeedPayoutBatch {
  id: string;
  batchNumber: string;
  status: PayoutBatchStatus;
  initiatedByEmail: string;
  startedDaysAgo?: number;
  completedDaysAgo?: number;
  currencyCode: 'IQD';
  totalAmountMinor: number;
  createdDaysAgo: number;
}

export interface SeedPayoutSettlement {
  id: string;
  payoutBatchId: string;
  instructorProfileId: string;
  settlementMode: PayoutSettlementMode;
  status: PayoutSettlementStatus;
  providerCode: string;
  providerReference: string;
  initiatedByEmail: string;
  amountMinor: number;
  currencyCode: 'IQD';
  createdDaysAgo: number;
  settledDaysAgo?: number;
  notes?: string;
}

export interface SeedPayoutItem {
  id: string;
  payoutBatchId: string;
  payoutSettlementId: string;
  instructorProfileId: string;
  amountMinor: number;
  status: string;
  paidDaysAgo?: number;
  failureReason?: string;
}

export interface SeedPayoutProof {
  id: string;
  payoutSettlementId: string;
  proofType: PayoutProofType;
  proofReference?: string;
  proofUrl?: string;
}

export interface SeedLedgerLine {
  entryType: LedgerLineType;
  accountType: LedgerAccountType;
  accountId?: string;
  direction: LedgerDirection;
  amountMinor: number;
}

export interface SeedLedgerTransaction {
  id: string;
  transactionType: LedgerTransactionType;
  sourceType: string;
  sourceId: string;
  instructorProfileId?: string;
  orderId?: string;
  paymentId?: string;
  refundId?: string;
  payoutBatchId?: string;
  payoutSettlementId?: string;
  currencyCode: 'IQD';
  memo: string;
  createdByEmail?: string;
  createdDaysAgo: number;
  lines: SeedLedgerLine[];
}

export interface SeedBalanceSnapshot {
  id: string;
  instructorProfileId: string;
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
  capturedDaysAgo: number;
}

export const seedIds = {
  users: {
    student: 'seed-user-student',
    instructor: 'seed-user-instructor',
    reviewer: 'seed-user-reviewer',
    admin: 'seed-user-admin',
    finance: 'seed-user-finance',
    superAdmin: 'seed-user-super-admin',
    applicant: 'seed-user-instructor-applicant'
  },
  instructorProfiles: {
    approved: 'seed-instructor-profile-approved'
  },
  categories: {
    web: 'seed-category-web',
    mobile: 'seed-category-mobile',
    backend: 'seed-category-backend',
    ai: 'seed-category-ai',
    design: 'seed-category-design'
  },
  courses: {
    draft: 'seed-course-draft',
    underReview: 'seed-course-under-review',
    approved: 'seed-course-approved',
    publishedA: 'seed-course-published-a',
    publishedB: 'seed-course-published-b',
    suspended: 'seed-course-suspended'
  },
  revisions: {
    draftV1: 'seed-revision-draft-v1',
    reviewV1: 'seed-revision-review-v1',
    approvedV1: 'seed-revision-approved-v1',
    publishedAV1: 'seed-revision-published-a-v1',
    publishedBV1: 'seed-revision-published-b-v1',
    suspendedV1: 'seed-revision-suspended-v1'
  },
  lessons: {
    draftOne: 'seed-lesson-draft-1',
    reviewOne: 'seed-lesson-review-1',
    approvedOne: 'seed-lesson-approved-1',
    publishedAOne: 'seed-lesson-published-a-1',
    publishedATwo: 'seed-lesson-published-a-2',
    publishedBOne: 'seed-lesson-published-b-1',
    publishedBTwo: 'seed-lesson-published-b-2',
    suspendedOne: 'seed-lesson-suspended-1'
  },
  orders: {
    paid: 'seed-order-paid',
    refundRequested: 'seed-order-refund-requested'
  },
  orderItems: {
    paid: 'seed-order-item-paid',
    refundRequested: 'seed-order-item-refund-requested'
  },
  payments: {
    paid: 'seed-payment-paid',
    refundRequested: 'seed-payment-refund-requested'
  },
  enrollments: {
    paid: 'seed-enrollment-paid',
    refundRequested: 'seed-enrollment-refund-requested'
  },
  lessonProgress: {
    paidOne: 'seed-progress-paid-1',
    paidTwo: 'seed-progress-paid-2',
    refundOne: 'seed-progress-refund-1'
  },
  refunds: {
    requested: 'seed-refund-requested'
  },
  payouts: {
    batchProcessing: 'seed-payout-batch-processing',
    batchCompleted: 'seed-payout-batch-completed',
    settlementProcessing: 'seed-payout-settlement-processing',
    settlementSettled: 'seed-payout-settlement-settled',
    itemProcessing: 'seed-payout-item-processing',
    itemSettled: 'seed-payout-item-settled',
    proofSettled: 'seed-payout-proof-settled'
  },
  ledger: {
    capturePaid: 'seed-ledger-capture-paid',
    captureRefundRequested: 'seed-ledger-capture-refund-requested',
    releasePaidHold: 'seed-ledger-release-paid-hold',
    payoutInitiatedProcessing: 'seed-ledger-payout-initiated-processing',
    payoutInitiatedSettled: 'seed-ledger-payout-initiated-settled',
    payoutSettled: 'seed-ledger-payout-settled'
  },
  balanceSnapshots: {
    previous: 'seed-balance-snapshot-previous',
    current: 'seed-balance-snapshot-current'
  }
} as const;

const sharedSeedPassword = 'DevPass!123456';

export const seedRoles: RoleName[] = [
  'STUDENT',
  'INSTRUCTOR',
  'REVIEWER',
  'ADMIN',
  'SUPER_ADMIN',
  'FINANCE_MANAGER'
];

export const seedUsers: SeedUser[] = [
  {
    id: seedIds.users.student,
    email: 'student@kurdcourses.local',
    fullName: 'Ranya Hassan',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 90,
    locale: 'ku',
    roles: ['STUDENT']
  },
  {
    id: seedIds.users.instructor,
    email: 'dara@kurdcourses.local',
    fullName: 'Dara Karim',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 120,
    locale: 'ku',
    roles: ['INSTRUCTOR']
  },
  {
    id: seedIds.users.reviewer,
    email: 'reviewer@kurdcourses.local',
    fullName: 'Alan Othman',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 120,
    locale: 'en',
    roles: ['REVIEWER']
  },
  {
    id: seedIds.users.admin,
    email: 'admin@kurdcourses.local',
    fullName: 'Sara Mahmood',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 120,
    locale: 'en',
    roles: ['ADMIN']
  },
  {
    id: seedIds.users.finance,
    email: 'finance@kurdcourses.local',
    fullName: 'Zana Ali',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 120,
    locale: 'ar',
    roles: ['FINANCE_MANAGER']
  },
  {
    id: seedIds.users.superAdmin,
    email: 'superadmin@kurdcourses.local',
    fullName: 'Platform Owner',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: 120,
    locale: 'en',
    roles: ['SUPER_ADMIN']
  },
  {
    id: seedIds.users.applicant,
    email: 'applicant@kurdcourses.local',
    fullName: 'Noor Aziz',
    password: sharedSeedPassword,
    emailVerifiedDaysAgo: null,
    locale: 'ku',
    roles: ['STUDENT']
  }
];

export const seedCredentials = {
  password: sharedSeedPassword,
  users: seedUsers.map((user) => ({
    email: user.email,
    roles: user.roles,
    locale: user.locale
  }))
};

export const seedCategories: SeedCategory[] = [
  {
    id: seedIds.categories.web,
    sortOrder: 1,
    status: 'ACTIVE',
    translations: [
      {
        locale: 'en',
        name: 'Web Development',
        slug: 'web-development',
        description: 'Frontend and full-stack web engineering paths.'
      },
      {
        locale: 'ku',
        name: 'پەرەپێدانی وێب',
        slug: 'web-development',
        description: 'ڕێگاکانی فرۆنت-ئێند و فۆڵ-ستاک بۆ ئەندازیاری وێب.'
      },
      {
        locale: 'ar',
        name: 'تطوير الويب',
        slug: 'web-development',
        description: 'مسارات هندسة الويب من الواجهة الأمامية إلى الكامل.'
      }
    ]
  },
  {
    id: seedIds.categories.mobile,
    sortOrder: 2,
    status: 'ACTIVE',
    translations: [
      {
        locale: 'en',
        name: 'Mobile Development',
        slug: 'mobile-development',
        description: 'Native and cross-platform mobile product delivery.'
      },
      {
        locale: 'ku',
        name: 'پەرەپێدانی مۆبایل',
        slug: 'mobile-development',
        description: 'گەیاندنی بەرهەمی مۆبایل بە شێوەی نەیتڤ و کراس-پلاتفۆرم.'
      },
      {
        locale: 'ar',
        name: 'تطوير الجوال',
        slug: 'mobile-development',
        description: 'تسليم منتجات الجوال الأصلية والمتعددة المنصات.'
      }
    ]
  },
  {
    id: seedIds.categories.backend,
    sortOrder: 3,
    status: 'ACTIVE',
    translations: [
      {
        locale: 'en',
        name: 'Backend Engineering',
        slug: 'backend-engineering',
        description: 'APIs, distributed systems, and operational reliability.'
      },
      {
        locale: 'ku',
        name: 'ئەندازیاری باک-ئێند',
        slug: 'backend-engineering',
        description: 'API، سیستەمی دابەشکراو و بەهێزکردنی کارگێڕی.'
      },
      {
        locale: 'ar',
        name: 'هندسة الخلفية',
        slug: 'backend-engineering',
        description: 'واجهات API والأنظمة الموزعة والموثوقية التشغيلية.'
      }
    ]
  },
  {
    id: seedIds.categories.ai,
    sortOrder: 4,
    status: 'ACTIVE',
    translations: [
      {
        locale: 'en',
        name: 'AI And Machine Learning',
        slug: 'ai-machine-learning',
        description: 'Applied AI systems, evaluation, and model operations.'
      },
      {
        locale: 'ku',
        name: 'AI و فێربوونی ئامێر',
        slug: 'ai-machine-learning',
        description: 'سیستەمی AIی پڕاکتیکی، هەڵسەنگاندن و کارگێڕی مۆدێل.'
      },
      {
        locale: 'ar',
        name: 'الذكاء الاصطناعي وتعلم الآلة',
        slug: 'ai-machine-learning',
        description: 'أنظمة ذكاء اصطناعي تطبيقية وتقييم وتشغيل النماذج.'
      }
    ]
  },
  {
    id: seedIds.categories.design,
    sortOrder: 5,
    status: 'ACTIVE',
    translations: [
      {
        locale: 'en',
        name: 'Design And UX',
        slug: 'design-ux',
        description: 'Interface systems, product UX, and visual execution.'
      },
      {
        locale: 'ku',
        name: 'دیزاین و UX',
        slug: 'design-ux',
        description: 'سیستەمی ڕووکار، UXی بەرهەم و جێبەجێکردنی بینایی.'
      },
      {
        locale: 'ar',
        name: 'التصميم وتجربة المستخدم',
        slug: 'design-ux',
        description: 'أنظمة الواجهات وتجربة المنتج والتنفيذ البصري.'
      }
    ]
  }
];

export const seedInstructorProfiles: SeedInstructorProfile[] = [
  {
    id: seedIds.instructorProfiles.approved,
    userEmail: 'dara@kurdcourses.local',
    legalName: 'Dara Karim',
    brandName: 'Dara Academy',
    paymentDestinationType: 'FIB_WEB_WALLET',
    paymentDestinationMasked: '**** 2911',
    status: 'VERIFIED',
    approvedByEmail: 'admin@kurdcourses.local',
    approvedDaysAgo: 120,
    translations: [
      {
        locale: 'en',
        displayName: 'Dara Karim',
        slug: 'dara-karim',
        headline: 'Software engineer focused on product-grade learning experiences',
        bio: 'Dara teaches web, backend, and AI product delivery with an emphasis on architecture, workflow quality, and production readiness.',
        seoTitle: 'Dara Karim | Instructor on Kurd Courses',
        seoDescription: 'Browse Dara Karim\'s approved and published engineering courses on Kurd Courses.'
      },
      {
        locale: 'ku',
        displayName: 'دارا کریم',
        slug: 'dara-karim',
        headline: 'ئەندازیاری نەرمەواڵ بە سەرنجی سەر ئەزموونی فێرکاریی بەرهەمی',
        bio: 'دارا بابەتی وێب، باک-ئێند و بەرهەمهێنانی AI فێر دەکات بە گرنگیدان بە ئەندازیارى، کوالیتیی پرۆسە و ئامادەیی بۆ بەرهەم.',
        seoTitle: 'دارا کریم | مامۆستا لە Kurd Courses',
        seoDescription: 'کۆرسە ئەندازیارییە پەسەندکراو و بڵاوکراوەکانی دارا کریم ببینە لە Kurd Courses.'
      },
      {
        locale: 'ar',
        displayName: 'دارا كريم',
        slug: 'dara-karim',
        headline: 'مهندس برمجيات يركّز على تجارب تعليمية جاهزة للإنتاج',
        bio: 'يقدّم دارا مسارات الويب والخلفية ومنتجات الذكاء الاصطناعي مع تركيز واضح على المعمارية وجودة سير العمل والجاهزية الإنتاجية.',
        seoTitle: 'دارا كريم | مدرب في Kurd Courses',
        seoDescription: 'استعرض الدورات الهندسية المعتمدة والمنشورة لدارا كريم على Kurd Courses.'
      }
    ]
  }
];

export const seedInstructorApplications: SeedInstructorApplication[] = [
  {
    id: 'seed-instructor-application-approved',
    userEmail: 'dara@kurdcourses.local',
    displayName: 'Dara Karim',
    bio: 'I build curriculum for full-stack engineering teams in Kurdistan.',
    specialties: ['Web', 'Backend', 'AI'],
    identityVerificationStatus: 'VERIFIED',
    status: 'APPROVED',
    reviewedByEmail: 'admin@kurdcourses.local',
    reviewedDaysAgo: 121,
    createdDaysAgo: 130
  },
  {
    id: 'seed-instructor-application-pending',
    userEmail: 'applicant@kurdcourses.local',
    displayName: 'Noor Aziz',
    bio: 'I want to teach practical mobile product design and prototyping.',
    specialties: ['Mobile', 'Design'],
    identityVerificationStatus: 'PENDING',
    status: 'PENDING',
    createdDaysAgo: 2
  }
];

export const seedCourses: SeedCourse[] = [
  {
    id: seedIds.courses.draft,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'web-development',
    status: 'ACTIVE',
    currentDraftRevisionId: seedIds.revisions.draftV1,
    revisions: [
      {
        id: seedIds.revisions.draftV1,
        revisionNumber: 1,
        status: 'DRAFT',
        changeSummary: 'Initial draft ready for instructor editing.',
        level: 'Beginner',
        languageScope: 'Kurdish / English',
        priceMinor: 45000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        translations: [
          {
            locale: 'en',
            title: 'Full-stack TypeScript Studio (Draft)',
            slug: 'fullstack-typescript-studio-draft',
            shortDescription: 'Draft curriculum for full-stack TypeScript from API to deployment.',
            longDescription: 'This revision is still a working draft and has not been submitted for formal moderation.',
            seoTitle: 'Full-stack TypeScript Studio Draft',
            seoDescription: 'Draft full-stack TypeScript course pending submission.'
          },
          {
            locale: 'ku',
            title: 'ستودیۆی تایپسکریپتی فۆڵ-ستاک (ڕەشنووس)',
            slug: 'fullstack-typescript-studio-draft',
            shortDescription: 'پڕۆگرامی ڕەشنووسی فۆڵ-ستاک تایپسکریپت لە API تا دابەشکردن.',
            longDescription: 'ئەم ڕێویژنە هێشتا ڕەشنووسە و بۆ پێداچوونەوەی فەرمی نەهاتووەتە نێو.',
            seoTitle: 'ڕەشنووسی ستودیۆی تایپسکریپتی فۆڵ-ستاک',
            seoDescription: 'کۆرسێکی ڕەشنووس کە چاوەڕوانی ناردنە بۆ پێداچوونەوە دەکات.'
          },
          {
            locale: 'ar',
            title: 'استوديو تايب سكربت المتكامل (مسودة)',
            slug: 'fullstack-typescript-studio-draft',
            shortDescription: 'منهج مسودة لتايب سكربت المتكامل من API إلى النشر.',
            longDescription: 'هذا الإصدار لا يزال مسودة ولم يُرسل بعد للمراجعة الرسمية.',
            seoTitle: 'مسودة استوديو تايب سكربت المتكامل',
            seoDescription: 'دورة مسودة بانتظار الإرسال للمراجعة.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.draftOne,
            sortOrder: 1,
            lessonType: 'ARTICLE',
            status: 'DRAFT',
            translations: [
              {
                locale: 'en',
                title: 'Monorepo setup for TypeScript delivery',
                contentBody: 'Draft notes for structuring a monorepo with shared validation and API clients.'
              },
              {
                locale: 'ku',
                title: 'ڕێکخستنی مۆنۆرێپۆ بۆ گەیاندنی تایپسکریپت',
                contentBody: 'تێبینییە ڕەشنووسەکان بۆ ڕێکخستنی مۆنۆرێپۆ بە هاوبەشی کردنەوەی ڤەلیدەیشن و API client.'
              },
              {
                locale: 'ar',
                title: 'إعداد Monorepo لتسليم TypeScript',
                contentBody: 'ملاحظات مسودة لبناء Monorepo مع مشاركة التحقق وعملاء API.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-draft-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 3
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-draft-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created for drafting.',
        createdDaysAgo: 3
      }
    ]
  },
  {
    id: seedIds.courses.underReview,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'mobile-development',
    status: 'ACTIVE',
    revisions: [
      {
        id: seedIds.revisions.reviewV1,
        revisionNumber: 1,
        status: 'UNDER_REVIEW',
        changeSummary: 'Submitted and currently under reviewer assessment.',
        level: 'Intermediate',
        languageScope: 'Kurdish / Arabic / English',
        priceMinor: 55000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        submittedByEmail: 'dara@kurdcourses.local',
        reviewedByEmail: 'reviewer@kurdcourses.local',
        submittedDaysAgo: 10,
        reviewedDaysAgo: 9,
        translations: [
          {
            locale: 'en',
            title: 'Mobile Clean Architecture Playbook',
            slug: 'mobile-clean-architecture-playbook',
            shortDescription: 'A practical review-stage course for clean architecture on mobile products.',
            longDescription: 'This course revision is in the moderation queue and not yet approved for publication.',
            seoTitle: 'Mobile Clean Architecture Playbook',
            seoDescription: 'Course revision currently under review.'
          },
          {
            locale: 'ku',
            title: 'پەرتووکی کار لەسەر Clean Architecture بۆ مۆبایل',
            slug: 'mobile-clean-architecture-playbook',
            shortDescription: 'کۆرسێکی پڕاکتیکی لە قۆناغی پێداچوونەوە بۆ clean architectureی بەرهەمی مۆبایل.',
            longDescription: 'ئەم ڕێویژنە لە ڕیزی پێداچوونەوەدایە و هێشتا بۆ بڵاوکردنەوە پەسەند نەکراوە.',
            seoTitle: 'پەرتووکی کار لەسەر Clean Architecture بۆ مۆبایل',
            seoDescription: 'ڕێویژنێکی کۆرس کە لە پێداچوونەوەدایە.'
          },
          {
            locale: 'ar',
            title: 'دليل الهندسة النظيفة لتطبيقات الجوال',
            slug: 'mobile-clean-architecture-playbook',
            shortDescription: 'دورة عملية في مرحلة المراجعة حول الهندسة النظيفة لتطبيقات الجوال.',
            longDescription: 'هذا الإصدار ضمن طابور المراجعة ولم يُعتمد للنشر بعد.',
            seoTitle: 'دليل الهندسة النظيفة للجوال',
            seoDescription: 'إصدار دورة قيد المراجعة.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.reviewOne,
            sortOrder: 1,
            lessonType: 'VIDEO',
            status: 'DRAFT',
            translations: [
              {
                locale: 'en',
                title: 'Feature module boundaries in mobile apps',
                contentBody: 'Reviewer draft focuses on feature slicing and state ownership.'
              },
              {
                locale: 'ku',
                title: 'سنووری moduleی تایبەتی لە ئەپی مۆبایلدا',
                contentBody: 'ڕەشنووسی پێداچوونەوە لەسەر دابەشکردنی فیتچر و خاوندارێتی دۆخ جەخت دەکات.'
              },
              {
                locale: 'ar',
                title: 'حدود الوحدات الوظيفية في تطبيقات الجوال',
                contentBody: 'مسودة المراجعة تركّز على تقسيم الميزات وملكية الحالة.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-review-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 12
          },
          {
            id: 'seed-revision-history-review-draft-to-submitted',
            fromStatus: 'DRAFT',
            toStatus: 'SUBMITTED',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Submitted for reviewer queue.',
            createdDaysAgo: 10
          },
          {
            id: 'seed-revision-history-review-submitted-to-under-review',
            fromStatus: 'SUBMITTED',
            toStatus: 'UNDER_REVIEW',
            changedByEmail: 'reviewer@kurdcourses.local',
            changeReason: 'Reviewer started review.',
            createdDaysAgo: 9
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-review-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created for moderation workflow.',
        createdDaysAgo: 12
      }
    ]
  },
  {
    id: seedIds.courses.approved,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'backend-engineering',
    status: 'ACTIVE',
    currentApprovedRevisionId: seedIds.revisions.approvedV1,
    revisions: [
      {
        id: seedIds.revisions.approvedV1,
        revisionNumber: 1,
        status: 'APPROVED',
        changeSummary: 'Approved and waiting for publication scheduling.',
        level: 'Intermediate',
        languageScope: 'English / Kurdish',
        priceMinor: 65000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        submittedByEmail: 'dara@kurdcourses.local',
        reviewedByEmail: 'admin@kurdcourses.local',
        submittedDaysAgo: 16,
        reviewedDaysAgo: 14,
        approvedDaysAgo: 14,
        translations: [
          {
            locale: 'en',
            title: 'Backend Observability Blueprint',
            slug: 'backend-observability-blueprint',
            shortDescription: 'Approved backend observability course waiting for publication.',
            longDescription: 'The revision passed review but has not been published yet.',
            seoTitle: 'Backend Observability Blueprint',
            seoDescription: 'Approved backend course pending publication.'
          },
          {
            locale: 'ku',
            title: 'پلانی چاودێریی باک-ئێند',
            slug: 'backend-observability-blueprint',
            shortDescription: 'کۆرسی پەسەندکراوی چاودێریی باک-ئێند کە چاوەڕوانی بڵاوکردنەوەیە.',
            longDescription: 'ئەم ڕێویژنە پێداچوونەوەی تێپەڕاندووە بەڵام هێشتا بڵاونەکراوەتەوە.',
            seoTitle: 'پلانی چاودێریی باک-ئێند',
            seoDescription: 'کۆرسێکی باک-ئێند کە پەسەندکراوە و چاوەڕوانی بڵاوکردنەوەیە.'
          },
          {
            locale: 'ar',
            title: 'مخطط مراقبة الأنظمة الخلفية',
            slug: 'backend-observability-blueprint',
            shortDescription: 'دورة معتمدة في مراقبة الخلفية بانتظار النشر.',
            longDescription: 'اجتاز هذا الإصدار المراجعة لكنه لم يُنشر بعد.',
            seoTitle: 'مخطط مراقبة الخلفية',
            seoDescription: 'دورة خلفية معتمدة بانتظار النشر.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.approvedOne,
            sortOrder: 1,
            lessonType: 'ARTICLE',
            status: 'DRAFT',
            translations: [
              {
                locale: 'en',
                title: 'Service SLOs and alert boundaries',
                contentBody: 'Defines reliability indicators used in approval review.'
              },
              {
                locale: 'ku',
                title: 'SLOی خزمەتگوزاری و سنووری ئاگادارکردنەوە',
                contentBody: 'پێناسەی نیشانەکانی متمانەپێکراوی کە لە پێداچوونەوەی پەسەندکردندا بەکاردێن.'
              },
              {
                locale: 'ar',
                title: 'مؤشرات SLO وحدود التنبيه',
                contentBody: 'يعرّف مؤشرات الموثوقية المستخدمة في مراجعة الاعتماد.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-approved-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 18
          },
          {
            id: 'seed-revision-history-approved-draft-to-submitted',
            fromStatus: 'DRAFT',
            toStatus: 'SUBMITTED',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Submitted for moderation.',
            createdDaysAgo: 16
          },
          {
            id: 'seed-revision-history-approved-submitted-to-under-review',
            fromStatus: 'SUBMITTED',
            toStatus: 'UNDER_REVIEW',
            changedByEmail: 'reviewer@kurdcourses.local',
            changeReason: 'Review started.',
            createdDaysAgo: 15
          },
          {
            id: 'seed-revision-history-approved-under-review-to-approved',
            fromStatus: 'UNDER_REVIEW',
            toStatus: 'APPROVED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Admin approved revision.',
            createdDaysAgo: 14
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-approved-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created.',
        createdDaysAgo: 18
      }
    ]
  },
  {
    id: seedIds.courses.publishedA,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'ai-machine-learning',
    status: 'ACTIVE',
    currentPublishedRevisionId: seedIds.revisions.publishedAV1,
    publishedDaysAgo: 45,
    revisions: [
      {
        id: seedIds.revisions.publishedAV1,
        revisionNumber: 1,
        status: 'PUBLISHED',
        changeSummary: 'Published baseline revision.',
        level: 'Intermediate',
        languageScope: 'Kurdish / Arabic / English',
        priceMinor: 100000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        submittedByEmail: 'dara@kurdcourses.local',
        reviewedByEmail: 'admin@kurdcourses.local',
        submittedDaysAgo: 48,
        reviewedDaysAgo: 46,
        approvedDaysAgo: 46,
        publishedDaysAgo: 45,
        translations: [
          {
            locale: 'en',
            title: 'AI Product Engineering In Practice',
            slug: 'ai-product-engineering-practice',
            shortDescription: 'Build and ship production-ready AI features in a controlled workflow.',
            longDescription: 'A published course covering AI product design, evaluation baselines, and safe production operations.',
            seoTitle: 'AI Product Engineering In Practice',
            seoDescription: 'Published AI engineering course with practical production workflows.',
            requirements: 'Basic JavaScript and API familiarity.',
            whatYouWillLearn: 'Design AI product loops, define evaluation gates, and ship features safely.'
          },
          {
            locale: 'ku',
            title: 'ئەندازیاریی بەرهەمی AI بە شێوەی پڕاکتیکی',
            slug: 'ai-product-engineering-practice',
            shortDescription: 'فێربە چۆن تایبەتمەندییەکانی AI بە شێوەی پڕۆداکشنی بگەیەنیت.',
            longDescription: 'کۆرسێکی بڵاوکراوە لەسەر دیزاینی بەرهەمی AI، بنەماکانی هەڵسەنگاندن، و کارگێڕی سەلامەتی پڕۆداکشن.',
            seoTitle: 'ئەندازیاریی بەرهەمی AI بە شێوەی پڕاکتیکی',
            seoDescription: 'کۆرسێکی بڵاوکراوی AI بە فلووی کاری پڕاکتیکی بۆ پڕۆداکشن.',
            requirements: 'زانستی بنەڕەتی JavaScript و API.',
            whatYouWillLearn: 'دیزاینی لوپی بەرهەمی AI، دیاریکردنی evaluation gate، و گەیاندنی تایبەتمەندی بە سەلامەتی.'
          },
          {
            locale: 'ar',
            title: 'هندسة منتجات الذكاء الاصطناعي عمليًا',
            slug: 'ai-product-engineering-practice',
            shortDescription: 'تعلّم بناء وإطلاق ميزات AI جاهزة للإنتاج ضمن سير عمل محكوم.',
            longDescription: 'دورة منشورة تغطي تصميم منتجات AI وخطوط التقييم وتشغيل الإنتاج الآمن.',
            seoTitle: 'هندسة منتجات الذكاء الاصطناعي عمليًا',
            seoDescription: 'دورة منشورة في هندسة AI مع ممارسات تشغيل إنتاجي.',
            requirements: 'معرفة أساسية بـ JavaScript وواجهات API.',
            whatYouWillLearn: 'تصميم حلقات منتج AI ووضع بوابات تقييم وإطلاق الميزات بأمان.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.publishedAOne,
            sortOrder: 1,
            lessonType: 'ARTICLE',
            status: 'PUBLISHED',
            translations: [
              {
                locale: 'en',
                title: 'Define business-safe AI success criteria',
                contentBody: 'Translate product goals into measurable, auditable quality checks.'
              },
              {
                locale: 'ku',
                title: 'دیاریکردنی پێوانەی سەرکەوتنی AI بە پاراستنی بازرگانی',
                contentBody: 'ئامانجەکانی بەرهەم بگۆڕە بۆ پێوانەی هەڵسەنگاندنی قەدەغەکراو و هەژمارکراو.'
              },
              {
                locale: 'ar',
                title: 'تعريف معايير نجاح AI الآمنة للأعمال',
                contentBody: 'حوّل أهداف المنتج إلى قياسات جودة قابلة للمراجعة.'
              }
            ]
          },
          {
            id: seedIds.lessons.publishedATwo,
            sortOrder: 2,
            lessonType: 'VIDEO',
            status: 'PUBLISHED',
            translations: [
              {
                locale: 'en',
                title: 'Release pipeline for AI feature flags',
                contentBody: 'Use staged rollouts and runtime guardrails for AI responses.'
              },
              {
                locale: 'ku',
                title: 'پایپلاینی بڵاوکردنەوە بۆ feature flagی AI',
                contentBody: 'بڵاوکردنەوەی قۆناغ بە قۆناغ و runtime guardrail بەکاربهێنە بۆ وەڵامی AI.'
              },
              {
                locale: 'ar',
                title: 'مسار الإطلاق لرايات ميزات AI',
                contentBody: 'استخدم الإطلاق المرحلي والقيود التشغيلية لاستجابات AI.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-published-a-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 50
          },
          {
            id: 'seed-revision-history-published-a-draft-to-submitted',
            fromStatus: 'DRAFT',
            toStatus: 'SUBMITTED',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Submitted for moderation.',
            createdDaysAgo: 48
          },
          {
            id: 'seed-revision-history-published-a-submitted-to-under-review',
            fromStatus: 'SUBMITTED',
            toStatus: 'UNDER_REVIEW',
            changedByEmail: 'reviewer@kurdcourses.local',
            changeReason: 'Review started.',
            createdDaysAgo: 47
          },
          {
            id: 'seed-revision-history-published-a-under-review-to-approved',
            fromStatus: 'UNDER_REVIEW',
            toStatus: 'APPROVED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Approved for publication.',
            createdDaysAgo: 46
          },
          {
            id: 'seed-revision-history-published-a-approved-to-published',
            fromStatus: 'APPROVED',
            toStatus: 'PUBLISHED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Published for the public catalog.',
            createdDaysAgo: 45
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-published-a-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created.',
        createdDaysAgo: 50
      }
    ],
    publication: {
      id: 'seed-course-publication-a',
      revisionId: seedIds.revisions.publishedAV1,
      publishedByEmail: 'admin@kurdcourses.local',
      publishedDaysAgo: 45,
      publicationReason: 'Approved and published for public catalog visibility.'
    }
  },
  {
    id: seedIds.courses.publishedB,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'backend-engineering',
    status: 'ACTIVE',
    currentPublishedRevisionId: seedIds.revisions.publishedBV1,
    publishedDaysAgo: 30,
    revisions: [
      {
        id: seedIds.revisions.publishedBV1,
        revisionNumber: 1,
        status: 'PUBLISHED',
        changeSummary: 'Published backend API curriculum.',
        level: 'Beginner',
        languageScope: 'English / Arabic',
        priceMinor: 60000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        submittedByEmail: 'dara@kurdcourses.local',
        reviewedByEmail: 'admin@kurdcourses.local',
        submittedDaysAgo: 34,
        reviewedDaysAgo: 31,
        approvedDaysAgo: 31,
        publishedDaysAgo: 30,
        translations: [
          {
            locale: 'en',
            title: 'Backend API Foundations',
            slug: 'backend-api-foundations',
            shortDescription: 'A published starter path for backend API design and operations.',
            longDescription: 'Covers API lifecycle design, versioning, schema contracts, and platform-grade deployment practices.',
            seoTitle: 'Backend API Foundations',
            seoDescription: 'Published backend API course for practical production workflows.',
            requirements: 'Basic HTTP and JavaScript fundamentals.',
            whatYouWillLearn: 'Design versioned APIs, enforce contracts, and operate production backends.'
          },
          {
            locale: 'ku',
            title: 'بنەمای APIی باک-ئێند',
            slug: 'backend-api-foundations',
            shortDescription: 'ڕێگایەکی سەرەتایی بڵاوکراو بۆ دیزاین و کارگێڕی APIی باک-ئێند.',
            longDescription: 'دیزاینی life-cycleی API، versioning، schema contract و ڕێوشوێنی دابەشکردنی پلاتفۆڕمی دەگرێتەوە.',
            seoTitle: 'بنەمای APIی باک-ئێند',
            seoDescription: 'کۆرسێکی بڵاوکراوی APIی باک-ئێند بۆ فلووی کاری پڕاکتیکی پڕۆداکشن.',
            requirements: 'زانستی سەرەتایی HTTP و JavaScript.',
            whatYouWillLearn: 'دیزاینی APIی version کراو، جێبەجێکردنی contract، و کارگێڕی باک-ئێندی پڕۆداکشن.'
          },
          {
            locale: 'ar',
            title: 'أساسيات واجهات API الخلفية',
            slug: 'backend-api-foundations',
            shortDescription: 'مسار منشور للمبتدئين في تصميم وتشغيل واجهات API الخلفية.',
            longDescription: 'يغطي دورة حياة API والإصدارات وعقود المخطط وممارسات نشر جاهزة للمنصة.',
            seoTitle: 'أساسيات API الخلفية',
            seoDescription: 'دورة منشورة في API الخلفية لمسارات تشغيل عملية.',
            requirements: 'مبادئ أساسية في HTTP و JavaScript.',
            whatYouWillLearn: 'تصميم API بالإصدارات وضبط العقود وتشغيل الخلفيات الإنتاجية.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.publishedBOne,
            sortOrder: 1,
            lessonType: 'ARTICLE',
            status: 'PUBLISHED',
            translations: [
              {
                locale: 'en',
                title: 'Contract-first API planning',
                contentBody: 'Start with explicit request and response contracts before coding endpoints.'
              },
              {
                locale: 'ku',
                title: 'پلاندانانی API بە contract-first',
                contentBody: 'پێش کۆدنوسی endpoint، داوا و وەڵامی contractی ڕوون دیاری بکە.'
              },
              {
                locale: 'ar',
                title: 'تخطيط API بعقود مسبقة',
                contentBody: 'ابدأ بعقود طلب/استجابة واضحة قبل كتابة نقاط النهاية.'
              }
            ]
          },
          {
            id: seedIds.lessons.publishedBTwo,
            sortOrder: 2,
            lessonType: 'QUIZ',
            status: 'PUBLISHED',
            translations: [
              {
                locale: 'en',
                title: 'Versioning and deprecation checks',
                contentBody: 'Quiz validation for backward compatibility and deprecation timelines.'
              },
              {
                locale: 'ku',
                title: 'پشکنینی versioning و deprecation',
                contentBody: 'هەڵسەنگاندنی تاقیکردنەوە بۆ دڵنیایی هاوپێچبوونی دواوە و کاتی deprecation.'
              },
              {
                locale: 'ar',
                title: 'اختبارات الإصدارات والإيقاف',
                contentBody: 'اختبار توافق رجعي وخطط إيقاف الدعم.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-published-b-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 36
          },
          {
            id: 'seed-revision-history-published-b-draft-to-submitted',
            fromStatus: 'DRAFT',
            toStatus: 'SUBMITTED',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Submitted for moderation.',
            createdDaysAgo: 34
          },
          {
            id: 'seed-revision-history-published-b-submitted-to-under-review',
            fromStatus: 'SUBMITTED',
            toStatus: 'UNDER_REVIEW',
            changedByEmail: 'reviewer@kurdcourses.local',
            changeReason: 'Review started.',
            createdDaysAgo: 33
          },
          {
            id: 'seed-revision-history-published-b-under-review-to-approved',
            fromStatus: 'UNDER_REVIEW',
            toStatus: 'APPROVED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Approved for publication.',
            createdDaysAgo: 31
          },
          {
            id: 'seed-revision-history-published-b-approved-to-published',
            fromStatus: 'APPROVED',
            toStatus: 'PUBLISHED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Published to catalog.',
            createdDaysAgo: 30
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-published-b-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created.',
        createdDaysAgo: 36
      }
    ],
    publication: {
      id: 'seed-course-publication-b',
      revisionId: seedIds.revisions.publishedBV1,
      publishedByEmail: 'admin@kurdcourses.local',
      publishedDaysAgo: 30,
      publicationReason: 'Published to support catalog and checkout testing.'
    }
  },
  {
    id: seedIds.courses.suspended,
    instructorEmail: 'dara@kurdcourses.local',
    categorySlug: 'design-ux',
    status: 'SUSPENDED',
    currentPublishedRevisionId: seedIds.revisions.suspendedV1,
    publishedDaysAgo: 80,
    revisions: [
      {
        id: seedIds.revisions.suspendedV1,
        revisionNumber: 1,
        status: 'PUBLISHED',
        changeSummary: 'Previously published and later suspended.',
        level: 'Beginner',
        languageScope: 'Kurdish / English',
        priceMinor: 40000,
        currencyCode: 'IQD',
        defaultLocale: 'en',
        submittedByEmail: 'dara@kurdcourses.local',
        reviewedByEmail: 'admin@kurdcourses.local',
        submittedDaysAgo: 84,
        reviewedDaysAgo: 81,
        approvedDaysAgo: 81,
        publishedDaysAgo: 80,
        translations: [
          {
            locale: 'en',
            title: 'UI System Patterns For Teams',
            slug: 'ui-system-patterns-teams',
            shortDescription: 'Suspended course retained for moderation and lifecycle testing.',
            longDescription: 'This course was published but later suspended by an admin moderation action.',
            seoTitle: 'UI System Patterns For Teams',
            seoDescription: 'Suspended course example for workflow coverage.'
          },
          {
            locale: 'ku',
            title: 'پاتەرنی سیستەمی UI بۆ تیمەکان',
            slug: 'ui-system-patterns-teams',
            shortDescription: 'کۆرسی وەستاندراو کە بۆ پشکنینی moderation و life-cycle هێڵدراوەتەوە.',
            longDescription: 'ئەم کۆرسە بڵاوکرایەوە بەڵام دوایتر بە هۆی کرداری moderation لەلایەن ئەدمینەوە وەستاندرا.',
            seoTitle: 'پاتەرنی سیستەمی UI بۆ تیمەکان',
            seoDescription: 'نموونەی کۆرسی وەستاندراو بۆ پشکنینی workflow.'
          },
          {
            locale: 'ar',
            title: 'أنماط أنظمة UI للفرق',
            slug: 'ui-system-patterns-teams',
            shortDescription: 'دورة موقوفة محفوظة لاختبار سير العمل والإدارة.',
            longDescription: 'نُشرت هذه الدورة سابقًا ثم تم إيقافها بقرار إدارة.',
            seoTitle: 'أنماط أنظمة UI للفرق',
            seoDescription: 'مثال دورة موقوفة لاختبار سير العمل.'
          }
        ],
        lessons: [
          {
            id: seedIds.lessons.suspendedOne,
            sortOrder: 1,
            lessonType: 'ARTICLE',
            status: 'PUBLISHED',
            translations: [
              {
                locale: 'en',
                title: 'Design token governance',
                contentBody: 'Suspended content retained for moderation state testing.'
              },
              {
                locale: 'ku',
                title: 'کارگێڕی design token',
                contentBody: 'ناوەڕۆکی وەستاندراو هێڵدراوەتەوە بۆ پشکنینی دۆخی moderation.'
              },
              {
                locale: 'ar',
                title: 'حوكمة Design Tokens',
                contentBody: 'محتوى موقوف محفوظ لاختبار حالات الإشراف.'
              }
            ]
          }
        ],
        statusHistory: [
          {
            id: 'seed-revision-history-suspended-none-to-draft',
            fromStatus: 'NONE',
            toStatus: 'DRAFT',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Initial draft created.',
            createdDaysAgo: 86
          },
          {
            id: 'seed-revision-history-suspended-draft-to-submitted',
            fromStatus: 'DRAFT',
            toStatus: 'SUBMITTED',
            changedByEmail: 'dara@kurdcourses.local',
            changeReason: 'Submitted for moderation.',
            createdDaysAgo: 84
          },
          {
            id: 'seed-revision-history-suspended-submitted-to-under-review',
            fromStatus: 'SUBMITTED',
            toStatus: 'UNDER_REVIEW',
            changedByEmail: 'reviewer@kurdcourses.local',
            changeReason: 'Review started.',
            createdDaysAgo: 83
          },
          {
            id: 'seed-revision-history-suspended-under-review-to-approved',
            fromStatus: 'UNDER_REVIEW',
            toStatus: 'APPROVED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Approved for publication.',
            createdDaysAgo: 81
          },
          {
            id: 'seed-revision-history-suspended-approved-to-published',
            fromStatus: 'APPROVED',
            toStatus: 'PUBLISHED',
            changedByEmail: 'admin@kurdcourses.local',
            changeReason: 'Published before suspension.',
            createdDaysAgo: 80
          }
        ]
      }
    ],
    statusHistory: [
      {
        id: 'seed-course-history-suspended-none-to-active',
        fromStatus: 'NONE',
        toStatus: 'ACTIVE',
        changedByEmail: 'dara@kurdcourses.local',
        changeReason: 'Course shell created.',
        createdDaysAgo: 86
      },
      {
        id: 'seed-course-history-suspended-active-to-suspended',
        fromStatus: 'ACTIVE',
        toStatus: 'SUSPENDED',
        changedByEmail: 'admin@kurdcourses.local',
        changeReason: 'Suspended for policy review scenario coverage.',
        createdDaysAgo: 7
      }
    ],
    publication: {
      id: 'seed-course-publication-suspended',
      revisionId: seedIds.revisions.suspendedV1,
      publishedByEmail: 'admin@kurdcourses.local',
      publishedDaysAgo: 80,
      publicationReason: 'Published prior to moderation suspension.'
    }
  }
];

export const seedCourseReviewDecisions = [
  {
    id: 'seed-course-decision-under-review',
    revisionId: seedIds.revisions.reviewV1,
    reviewerEmail: 'reviewer@kurdcourses.local',
    decision: 'CHANGES_REQUESTED',
    notes: 'Please clarify quiz scoring and add localized glossary terms.',
    createdDaysAgo: 8
  },
  {
    id: 'seed-course-decision-approved',
    revisionId: seedIds.revisions.approvedV1,
    reviewerEmail: 'reviewer@kurdcourses.local',
    decision: 'APPROVED',
    notes: 'Ready for admin publication queue.',
    createdDaysAgo: 14
  }
] as const;

export const seedOrders: SeedOrder[] = [
  {
    id: seedIds.orders.paid,
    orderNumber: 'DEV-ORD-1001',
    userEmail: 'student@kurdcourses.local',
    status: 'PAID',
    subtotalMinor: 60000,
    discountMinor: 0,
    totalMinor: 60000,
    currencyCode: 'IQD',
    createdDaysAgo: 20,
    paidDaysAgo: 20,
    items: [
      {
        id: seedIds.orderItems.paid,
        courseId: seedIds.courses.publishedB,
        courseRevisionId: seedIds.revisions.publishedBV1,
        quantity: 1,
        unitPriceMinor: 60000,
        platformCommissionMinor: 18000,
        instructorShareMinor: 42000
      }
    ]
  },
  {
    id: seedIds.orders.refundRequested,
    orderNumber: 'DEV-ORD-1002',
    userEmail: 'student@kurdcourses.local',
    status: 'REFUND_REQUESTED',
    subtotalMinor: 100000,
    discountMinor: 0,
    totalMinor: 100000,
    currencyCode: 'IQD',
    createdDaysAgo: 2,
    paidDaysAgo: 2,
    items: [
      {
        id: seedIds.orderItems.refundRequested,
        courseId: seedIds.courses.publishedA,
        courseRevisionId: seedIds.revisions.publishedAV1,
        quantity: 1,
        unitPriceMinor: 100000,
        platformCommissionMinor: 30000,
        instructorShareMinor: 70000
      }
    ]
  }
];

export const seedPayments: SeedPayment[] = [
  {
    id: seedIds.payments.paid,
    orderId: seedIds.orders.paid,
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1001',
    status: 'CAPTURED',
    amountMinor: 60000,
    currencyCode: 'IQD',
    createdDaysAgo: 20,
    verifiedDaysAgo: 20
  },
  {
    id: seedIds.payments.refundRequested,
    orderId: seedIds.orders.refundRequested,
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1002',
    status: 'CAPTURED',
    amountMinor: 100000,
    currencyCode: 'IQD',
    createdDaysAgo: 2,
    verifiedDaysAgo: 2
  }
];

export const seedEnrollments: SeedEnrollment[] = [
  {
    id: seedIds.enrollments.paid,
    userEmail: 'student@kurdcourses.local',
    courseId: seedIds.courses.publishedB,
    courseRevisionId: seedIds.revisions.publishedBV1,
    orderId: seedIds.orders.paid,
    status: 'ACTIVE',
    enrolledDaysAgo: 20
  },
  {
    id: seedIds.enrollments.refundRequested,
    userEmail: 'student@kurdcourses.local',
    courseId: seedIds.courses.publishedA,
    courseRevisionId: seedIds.revisions.publishedAV1,
    orderId: seedIds.orders.refundRequested,
    status: 'ACTIVE',
    enrolledDaysAgo: 2
  }
];

export const seedLessonProgress: SeedLessonProgress[] = [
  {
    id: seedIds.lessonProgress.paidOne,
    enrollmentId: seedIds.enrollments.paid,
    lessonRevisionId: seedIds.lessons.publishedBOne,
    progressPercent: 20,
    lastAccessedDaysAgo: 5
  },
  {
    id: seedIds.lessonProgress.paidTwo,
    enrollmentId: seedIds.enrollments.paid,
    lessonRevisionId: seedIds.lessons.publishedBTwo,
    progressPercent: 0,
    lastAccessedDaysAgo: 4
  },
  {
    id: seedIds.lessonProgress.refundOne,
    enrollmentId: seedIds.enrollments.refundRequested,
    lessonRevisionId: seedIds.lessons.publishedAOne,
    progressPercent: 10,
    lastAccessedDaysAgo: 1
  }
];

export const seedRefunds: SeedRefund[] = [
  {
    id: seedIds.refunds.requested,
    orderId: seedIds.orders.refundRequested,
    paymentId: seedIds.payments.refundRequested,
    requestedByEmail: 'student@kurdcourses.local',
    status: 'REQUESTED',
    amountMinor: 100000,
    reason: 'I bought this by mistake and need a refund before continuing the course.',
    createdDaysAgo: 1
  }
];

export const seedPayoutBatches: SeedPayoutBatch[] = [
  {
    id: seedIds.payouts.batchProcessing,
    batchNumber: 'PB-2026-W16-A',
    status: 'PROCESSING',
    initiatedByEmail: 'finance@kurdcourses.local',
    startedDaysAgo: 1,
    currencyCode: 'IQD',
    totalAmountMinor: 20000,
    createdDaysAgo: 1
  },
  {
    id: seedIds.payouts.batchCompleted,
    batchNumber: 'PB-2026-W15-A',
    status: 'COMPLETED',
    initiatedByEmail: 'finance@kurdcourses.local',
    startedDaysAgo: 4,
    completedDaysAgo: 3,
    currencyCode: 'IQD',
    totalAmountMinor: 10000,
    createdDaysAgo: 4
  }
];

export const seedPayoutSettlements: SeedPayoutSettlement[] = [
  {
    id: seedIds.payouts.settlementProcessing,
    payoutBatchId: seedIds.payouts.batchProcessing,
    instructorProfileId: seedIds.instructorProfiles.approved,
    settlementMode: 'BATCH',
    status: 'PROCESSING',
    providerCode: 'MANUAL_BANK',
    providerReference: 'BANK-SEED-2026-1001',
    initiatedByEmail: 'finance@kurdcourses.local',
    amountMinor: 20000,
    currencyCode: 'IQD',
    createdDaysAgo: 1,
    notes: 'Bank transfer queued and awaiting settlement confirmation.'
  },
  {
    id: seedIds.payouts.settlementSettled,
    payoutBatchId: seedIds.payouts.batchCompleted,
    instructorProfileId: seedIds.instructorProfiles.approved,
    settlementMode: 'BATCH',
    status: 'SETTLED',
    providerCode: 'MANUAL_BANK',
    providerReference: 'BANK-SEED-2026-0920',
    initiatedByEmail: 'finance@kurdcourses.local',
    amountMinor: 10000,
    currencyCode: 'IQD',
    createdDaysAgo: 4,
    settledDaysAgo: 3,
    notes: 'Weekly settlement completed and reconciled.'
  }
];

export const seedPayoutItems: SeedPayoutItem[] = [
  {
    id: seedIds.payouts.itemProcessing,
    payoutBatchId: seedIds.payouts.batchProcessing,
    payoutSettlementId: seedIds.payouts.settlementProcessing,
    instructorProfileId: seedIds.instructorProfiles.approved,
    amountMinor: 20000,
    status: 'SENT'
  },
  {
    id: seedIds.payouts.itemSettled,
    payoutBatchId: seedIds.payouts.batchCompleted,
    payoutSettlementId: seedIds.payouts.settlementSettled,
    instructorProfileId: seedIds.instructorProfiles.approved,
    amountMinor: 10000,
    status: 'SETTLED',
    paidDaysAgo: 3
  }
];

export const seedPayoutProofs: SeedPayoutProof[] = [
  {
    id: seedIds.payouts.proofSettled,
    payoutSettlementId: seedIds.payouts.settlementSettled,
    proofType: 'BANK_TRANSFER_REFERENCE',
    proofReference: 'BANK-TRX-SETTLED-2026-0920'
  }
];

export const seedLedgerTransactions: SeedLedgerTransaction[] = [
  {
    id: seedIds.ledger.capturePaid,
    transactionType: 'PAYMENT_CAPTURED',
    sourceType: 'PAYMENT_CAPTURE',
    sourceId: seedIds.payments.paid,
    instructorProfileId: seedIds.instructorProfiles.approved,
    orderId: seedIds.orders.paid,
    paymentId: seedIds.payments.paid,
    currencyCode: 'IQD',
    memo: 'Captured payment for DEV-ORD-1001.',
    createdDaysAgo: 20,
    lines: [
      {
        entryType: 'GROSS_SALE',
        accountType: 'PLATFORM_CASH',
        direction: 'DEBIT',
        amountMinor: 60000
      },
      {
        entryType: 'PLATFORM_COMMISSION',
        accountType: 'PLATFORM_REVENUE',
        direction: 'CREDIT',
        amountMinor: 18000
      },
      {
        entryType: 'INSTRUCTOR_EARNINGS_HOLD',
        accountType: 'INSTRUCTOR_PAYABLE_HOLD',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'CREDIT',
        amountMinor: 42000
      }
    ]
  },
  {
    id: seedIds.ledger.captureRefundRequested,
    transactionType: 'PAYMENT_CAPTURED',
    sourceType: 'PAYMENT_CAPTURE',
    sourceId: seedIds.payments.refundRequested,
    instructorProfileId: seedIds.instructorProfiles.approved,
    orderId: seedIds.orders.refundRequested,
    paymentId: seedIds.payments.refundRequested,
    currencyCode: 'IQD',
    memo: 'Captured payment for DEV-ORD-1002.',
    createdDaysAgo: 2,
    lines: [
      {
        entryType: 'GROSS_SALE',
        accountType: 'PLATFORM_CASH',
        direction: 'DEBIT',
        amountMinor: 100000
      },
      {
        entryType: 'PLATFORM_COMMISSION',
        accountType: 'PLATFORM_REVENUE',
        direction: 'CREDIT',
        amountMinor: 30000
      },
      {
        entryType: 'INSTRUCTOR_EARNINGS_HOLD',
        accountType: 'INSTRUCTOR_PAYABLE_HOLD',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'CREDIT',
        amountMinor: 70000
      }
    ]
  },
  {
    id: seedIds.ledger.releasePaidHold,
    transactionType: 'INSTRUCTOR_EARNINGS_RELEASED',
    sourceType: 'PAYOUT_HOLD_RELEASE',
    sourceId: seedIds.orderItems.paid,
    instructorProfileId: seedIds.instructorProfiles.approved,
    orderId: seedIds.orders.paid,
    paymentId: seedIds.payments.paid,
    currencyCode: 'IQD',
    memo: 'Hold expired for DEV-ORD-1001.',
    createdByEmail: 'finance@kurdcourses.local',
    createdDaysAgo: 5,
    lines: [
      {
        entryType: 'INSTRUCTOR_EARNINGS_RELEASE',
        accountType: 'INSTRUCTOR_PAYABLE_HOLD',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'DEBIT',
        amountMinor: 42000
      },
      {
        entryType: 'INSTRUCTOR_EARNINGS_RELEASE',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'CREDIT',
        amountMinor: 42000
      }
    ]
  },
  {
    id: seedIds.ledger.payoutInitiatedProcessing,
    transactionType: 'PAYOUT_INITIATED',
    sourceType: 'PAYOUT_SETTLEMENT',
    sourceId: seedIds.payouts.settlementProcessing,
    instructorProfileId: seedIds.instructorProfiles.approved,
    payoutBatchId: seedIds.payouts.batchProcessing,
    payoutSettlementId: seedIds.payouts.settlementProcessing,
    currencyCode: 'IQD',
    memo: 'Processing payout settlement reservation.',
    createdByEmail: 'finance@kurdcourses.local',
    createdDaysAgo: 1,
    lines: [
      {
        entryType: 'PAYOUT',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'DEBIT',
        amountMinor: 20000
      },
      {
        entryType: 'PAYOUT',
        accountType: 'PAYOUT_CLEARING',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'CREDIT',
        amountMinor: 20000
      }
    ]
  },
  {
    id: seedIds.ledger.payoutInitiatedSettled,
    transactionType: 'PAYOUT_INITIATED',
    sourceType: 'PAYOUT_SETTLEMENT',
    sourceId: seedIds.payouts.settlementSettled,
    instructorProfileId: seedIds.instructorProfiles.approved,
    payoutBatchId: seedIds.payouts.batchCompleted,
    payoutSettlementId: seedIds.payouts.settlementSettled,
    currencyCode: 'IQD',
    memo: 'Settled payout reservation.',
    createdByEmail: 'finance@kurdcourses.local',
    createdDaysAgo: 4,
    lines: [
      {
        entryType: 'PAYOUT',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'DEBIT',
        amountMinor: 10000
      },
      {
        entryType: 'PAYOUT',
        accountType: 'PAYOUT_CLEARING',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'CREDIT',
        amountMinor: 10000
      }
    ]
  },
  {
    id: seedIds.ledger.payoutSettled,
    transactionType: 'PAYOUT_SETTLED',
    sourceType: 'PAYOUT_SETTLEMENT',
    sourceId: seedIds.payouts.settlementSettled,
    instructorProfileId: seedIds.instructorProfiles.approved,
    payoutBatchId: seedIds.payouts.batchCompleted,
    payoutSettlementId: seedIds.payouts.settlementSettled,
    currencyCode: 'IQD',
    memo: 'Settlement confirmed with bank reference.',
    createdByEmail: 'finance@kurdcourses.local',
    createdDaysAgo: 3,
    lines: [
      {
        entryType: 'PAYOUT',
        accountType: 'PAYOUT_CLEARING',
        accountId: seedIds.instructorProfiles.approved,
        direction: 'DEBIT',
        amountMinor: 10000
      },
      {
        entryType: 'PAYOUT',
        accountType: 'PLATFORM_CASH',
        direction: 'CREDIT',
        amountMinor: 10000
      }
    ]
  }
];

export const seedBalanceSnapshots: SeedBalanceSnapshot[] = [
  {
    id: seedIds.balanceSnapshots.previous,
    instructorProfileId: seedIds.instructorProfiles.approved,
    availableMinor: 32000,
    heldMinor: 70000,
    reservedMinor: 10000,
    negativeMinor: 0,
    capturedDaysAgo: 5
  },
  {
    id: seedIds.balanceSnapshots.current,
    instructorProfileId: seedIds.instructorProfiles.approved,
    availableMinor: 12000,
    heldMinor: 70000,
    reservedMinor: 20000,
    negativeMinor: 0,
    capturedDaysAgo: 0
  }
];

export const seedPaymentWebhookEvents = [
  {
    id: 'seed-webhook-payment-1001-captured',
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1001',
    eventType: 'payment.captured',
    status: 'PROCESSED',
    orderId: seedIds.orders.paid,
    paymentId: seedIds.payments.paid,
    receivedDaysAgo: 20,
    processedDaysAgo: 20
  },
  {
    id: 'seed-webhook-payment-1002-captured',
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1002',
    eventType: 'payment.captured',
    status: 'PROCESSED',
    orderId: seedIds.orders.refundRequested,
    paymentId: seedIds.payments.refundRequested,
    receivedDaysAgo: 2,
    processedDaysAgo: 2
  }
] as const;

export const seedPaymentReconciliations = [
  {
    id: 'seed-reconciliation-payment-1001',
    paymentId: seedIds.payments.paid,
    orderId: seedIds.orders.paid,
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1001',
    reconciliationStatus: 'MATCHED',
    reconciledByEmail: 'finance@kurdcourses.local',
    reconciledDaysAgo: 19,
    notes: 'Seed reconciliation for captured payment DEV-ORD-1001.'
  },
  {
    id: 'seed-reconciliation-payment-1002',
    paymentId: seedIds.payments.refundRequested,
    orderId: seedIds.orders.refundRequested,
    providerCode: 'FIB',
    providerReference: 'FIB-SEED-1002',
    reconciliationStatus: 'MATCHED',
    reconciledByEmail: 'finance@kurdcourses.local',
    reconciledDaysAgo: 1,
    notes: 'Seed reconciliation for captured payment DEV-ORD-1002.'
  }
] as const;

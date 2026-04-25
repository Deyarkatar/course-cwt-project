import { defaultLocale, type Locale } from '@/lib/localization/locales';

type CopySection = {
  heading: string;
  body: string;
};

type CopyQuestion = {
  question: string;
  answer: string;
};

interface PublicPagesCopy {
  about: {
    eyebrow: string;
    title: string;
    description: string;
    mission: CopySection;
    region: CopySection;
    qualityControl: CopySection;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    description: string;
    studentFlow: {
      heading: string;
      steps: string[];
    };
    instructorFlow: {
      heading: string;
      steps: string[];
    };
    approvalFlow: {
      heading: string;
      steps: string[];
    };
    paymentFlow: {
      heading: string;
      steps: string[];
    };
  };
  pricing: {
    eyebrow: string;
    title: string;
    description: string;
    commissionSplit: {
      heading: string;
      platformShareLabel: string;
      platformShareBody: string;
      instructorShareLabel: string;
      instructorShareBody: string;
    };
    studentPayment: CopySection;
    payoutTiming: CopySection;
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    studentQuestions: CopyQuestion[];
    instructorQuestions: CopyQuestion[];
    paymentQuestions: CopyQuestion[];
    approvalQuestions: CopyQuestion[];
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    support: {
      heading: string;
      body: string;
      label: string;
      fallback: string;
      note: string;
    };
  };
  terms: {
    eyebrow: string;
    title: string;
    description: string;
    legalNotice: string;
    sections: CopySection[];
  };
  privacy: {
    eyebrow: string;
    title: string;
    description: string;
    legalNotice: string;
    sections: CopySection[];
  };
  refundPolicy: {
    eyebrow: string;
    title: string;
    description: string;
    legalNotice: string;
    sections: CopySection[];
  };
  instructorPolicy: {
    eyebrow: string;
    title: string;
    description: string;
    legalNotice: string;
    sections: CopySection[];
  };
}

export interface UiCopy {
  shell: Record<string, string>;
  home: Record<string, string>;
  publicPages: PublicPagesCopy;
  courses: Record<string, string>;
  courseDetail: Record<string, string>;
  instructors: Record<string, string>;
  instructorProfile: Record<string, string>;
  applyToTeach: Record<string, string>;
  checkout: Record<string, string>;
  paymentSuccess: Record<string, string>;
  paymentFailure: Record<string, string>;
  authSignIn: Record<string, string>;
  authSignUp: Record<string, string>;
  authForgotPassword: Record<string, string>;
  authPasswordReset: Record<string, string>;
  authVerifyEmail: Record<string, string>;
  notFound: Record<string, string>;
  dashboardStudent: Record<string, string>;
  dashboardInstructor: Record<string, string>;
  dashboardReviewer: Record<string, string>;
  dashboardAdmin: Record<string, string>;
  dashboardFinance: Record<string, string>;
}

const enUiCopy: UiCopy = {
  shell: {
    signedInAs: 'Signed in as',
    signOut: 'Sign out',
    overview: 'Overview'
  },
  home: {
    closedMarketplaceBadge: 'Premium closed academy',
    title: 'Reach expert level with CWT courses',
    description:
      'Browse approved technology courses, learn step by step, and build expert-level skills with a platform designed for Kurdistan.',
    heroTrustBadge: 'Approved courses only',
    heroPaymentBadge: 'Secure platform checkout',
    heroReviewBadge: 'No self-publishing',
    searchHeading: 'Find your next technology skill',
    searchPlaceholder: 'Search courses, levels, or instructors',
    searchSubmit: 'Search catalog',
    learningPathsHeading: 'Learning paths',
    learningPathsDescription: 'Start with focused tracks and move from foundations to practical, job-ready skill.',
    pathSecurityTitle: 'Cybersecurity',
    pathSecurityCopy: 'Security mindset, safe systems, and practical defensive skills.',
    pathSoftwareTitle: 'Software engineering',
    pathSoftwareCopy: 'Modern web foundations, backend logic, and production workflow.',
    pathDataTitle: 'Data and AI',
    pathDataCopy: 'Applied data skills, automation, and responsible AI tooling.',
    featuredCoursesHeading: 'Featured published courses',
    featuredCoursesDescription: 'Live catalog items come directly from approved, published course revisions.',
    emptyFeaturedCourses: 'No published courses are available yet. Once the team publishes approved courses, they will appear here.',
    viewAllCourses: 'View all courses',
    howItWorksHeading: 'How CWT learning works',
    howStepBrowseTitle: 'Browse trusted courses',
    howStepBrowseCopy: 'Only published courses from verified instructors appear in the public catalog.',
    howStepBuyTitle: 'Buy through CWT',
    howStepBuyCopy: 'Students pay the platform first; enrollment opens after verified capture.',
    howStepLearnTitle: 'Learn step by step',
    howStepLearnCopy: 'Follow lessons, track your own enrollments, and continue from your student dashboard.',
    trustHeading: 'Why students trust CWT',
    trustReviewTitle: 'Reviewed content',
    trustReviewCopy: 'Courses pass platform review before students can buy them.',
    trustFinanceTitle: 'Clear payment flow',
    trustFinanceCopy: 'Payment, refunds, instructor balances, and payouts stay controlled by backend rules.',
    trustLocalTitle: 'Built for Kurdistan',
    trustLocalCopy: 'Kurdish, Arabic, and English routes support local learners without lowering standards.',
    instructorCtaHeading: 'Teach with CWT',
    instructorCtaDescription: 'Apply as an instructor, wait for team approval, then create drafts and submit them for review.',
    instructorCtaButton: 'Apply to teach',
    featureLocaleAwareTitle: 'Locale-aware',
    featureLocaleAwareCopy: 'Kurdish, Arabic, and English public routes',
    featureFinanceSafeTitle: 'Finance-safe',
    featureFinanceSafeCopy: 'Platform-held funds and internal payable balances',
    featureApprovalFirstTitle: 'Approval-first',
    featureApprovalFirstCopy: 'Courses publish only after admin approval',
    platformRulesHeading: 'Platform rules',
    platformRuleFunds: 'Students pay the platform first.',
    platformRuleRevision: 'Instructors work through draft revisions, review, approval, and separate publication.',
    platformRulePayout: 'Payouts are manual or batched and always settlement-backed.',
    platformRulesFootnote: 'Public profile pages and course pages should be indexed only when content is approved and published.'
  },
  publicPages: {
    about: {
      eyebrow: 'About CWT',
      title: 'A closed marketplace for approved instructors',
      description: 'CWT helps learners discover verified instructors and published courses in Kurdish, Arabic, and English.',
      mission: {
        heading: 'Mission',
        body: 'The platform exists to connect learners with approved instructors through a quality-controlled marketplace that keeps the approval and publication steps separate.'
      },
      region: {
        heading: 'Built for Kurdistan',
        body: 'CWT is centered on Erbil and the wider Kurdistan Region while serving multilingual learners and instructors across the public marketplace.'
      },
      qualityControl: {
        heading: 'Closed marketplace control',
        body: 'Instructors apply first, courses are reviewed before publication, and public listings appear only after platform approval.'
      }
    },
    howItWorks: {
      eyebrow: 'Marketplace flow',
      title: 'How CWT works',
      description: 'Students browse published courses, instructors apply before teaching, and the platform approves content before publication.',
      studentFlow: {
        heading: 'For students',
        steps: [
          'Browse published courses and instructor profiles.',
          'Sign in to start checkout and payment.',
          'Access the course only after verified capture.'
        ]
      },
      instructorFlow: {
        heading: 'For instructors',
        steps: [
          'Apply to teach from the public application page.',
          'Wait for platform review and approval.',
          'Create draft revisions only after approval.'
        ]
      },
      approvalFlow: {
        heading: 'Review and publication',
        steps: [
          'Drafts move through reviewer and admin checks.',
          'Approved revisions are published separately from the draft workflow.',
          'Rejected or revised content stays private until it passes review.'
        ]
      },
      paymentFlow: {
        heading: 'Payment and access',
        steps: [
          'Students pay the platform first.',
          'Enrollment is activated only after verified payment capture.',
          'Payouts are handled later through finance controls and refund checks.'
        ]
      }
    },
    pricing: {
      eyebrow: 'Pricing and commission',
      title: 'How pricing and revenue share work',
      description: 'Students pay the platform first. The platform keeps 30 percent of eligible revenue and instructors receive 70 percent after review and hold checks.',
      commissionSplit: {
        heading: 'Revenue share',
        platformShareLabel: 'Platform share',
        platformShareBody: 'The platform retains 30 percent of eligible revenue to cover operations, moderation, and support.',
        instructorShareLabel: 'Instructor share',
        instructorShareBody: 'Instructors receive 70 percent of eligible revenue as an internal payable balance, not an instant gateway split.'
      },
      studentPayment: {
        heading: 'Student payment flow',
        body: 'Students pay the full course price to the platform first. Access is granted only after verified capture.'
      },
      payoutTiming: {
        heading: 'Payout timing',
        body: 'Instructor payouts happen later after hold windows, refund checks, and finance review. There is no automatic instant split payout.'
      }
    },
    faq: {
      eyebrow: 'Frequently asked questions',
      title: 'FAQ',
      description: 'Short answers for students, instructors, and finance questions.',
      studentQuestions: [
        {
          question: 'How do I buy a course?',
          answer: 'Browse the catalog, sign in, complete checkout, and wait for verified capture before access opens.'
        },
        {
          question: 'When do I get access?',
          answer: 'Access opens only after the payment provider confirms a successful capture.'
        }
      ],
      instructorQuestions: [
        {
          question: 'Can I publish a course myself?',
          answer: 'No. Instructors must apply, be approved, and pass review before publication.'
        },
        {
          question: 'How do I start teaching?',
          answer: 'Submit the instructor application and wait for platform approval before creating course drafts.'
        }
      ],
      paymentQuestions: [
        {
          question: 'Does CWT split payments instantly?',
          answer: 'No. Students pay the platform first and instructor earnings are tracked as internal payable balances.'
        },
        {
          question: 'Can a course still be refunded after payment?',
          answer: 'Yes, if the request fits the refund policy window and review checks.'
        }
      ],
      approvalQuestions: [
        {
          question: 'Who approves courses?',
          answer: 'Platform reviewers and admins approve courses before they are published.'
        },
        {
          question: 'What happens if my revision is rejected?',
          answer: 'You can revise the draft and resubmit it through the review workflow.'
        }
      ]
    },
    contact: {
      eyebrow: 'Support and contact',
      title: 'Contact CWT',
      description: 'Use this page to reach the team or confirm the configured support inbox for staging.',
      support: {
        heading: 'Support contact',
        body: 'If a support email is configured, use it for account, course, and payment questions. Otherwise configure SUPPORT_EMAIL before launch.',
        label: 'Support email',
        fallback: 'Support email not configured yet',
        note: 'Public contact details should be reviewed before production.'
      }
    },
    terms: {
      eyebrow: 'Platform terms',
      title: 'Terms of use',
      description: 'Draft platform terms for review before launch.',
      legalNotice: 'These terms are a product placeholder and must be reviewed by counsel before production.',
      sections: [
        {
          heading: 'Accounts and access',
          body: 'Users are responsible for keeping account credentials secure and for using the platform only for lawful activity. Access may be limited or suspended if account activity appears unsafe or abusive.'
        },
        {
          heading: 'Course access',
          body: 'Students receive access only to published content that has been approved by the platform. Unpublished drafts remain private to their owners and reviewers.'
        },
        {
          heading: 'Instructor obligations',
          body: 'Instructors must apply first, provide accurate information, respect intellectual property rights, and keep course content consistent with platform review requirements.'
        },
        {
          heading: 'Payments and refunds',
          body: 'Students pay the platform first. Refunds, holds, and payout timing are governed by the refund policy and finance controls, not by instant automatic split payout.'
        },
        {
          heading: 'Prohibited behavior',
          body: 'Abuse, fraud, impersonation, copyright misuse, policy evasion, and attempts to bypass approval or payment controls may lead to suspension or removal.'
        }
      ]
    },
    privacy: {
      eyebrow: 'Privacy policy',
      title: 'Privacy policy',
      description: 'Draft privacy policy placeholder for legal review.',
      legalNotice: 'This privacy policy is a product placeholder and must be reviewed by counsel before production.',
      sections: [
        {
          heading: 'Data we collect',
          body: 'The platform may collect account details, course enrollments, instructor application data, payment metadata, support requests, and usage information needed to operate the marketplace.'
        },
        {
          heading: 'How we use data',
          body: 'Data is used to authenticate users, approve instructors and courses, process payments, reconcile refunds, maintain audit logs, and provide support.'
        },
        {
          heading: 'Service providers',
          body: 'Payment providers, hosting infrastructure, analytics tools, and email services may process limited data on our behalf when those services are enabled.'
        },
        {
          heading: 'Cookies and sessions',
          body: 'The platform uses session cookies for sign-in and may use cookies or similar technologies for analytics, security, and product reliability.'
        },
        {
          heading: 'Retention and access',
          body: 'We retain records as needed for account management, finance, audit, and legal obligations. User requests for access or deletion should be handled according to the final privacy review.'
        }
      ]
    },
    refundPolicy: {
      eyebrow: 'Refund policy',
      title: 'Refund policy',
      description: 'Refund review rules aligned with the documented finance policy.',
      legalNotice: 'This refund policy is a product placeholder and must be reviewed before production.',
      sections: [
        {
          heading: 'Refund window',
          body: 'Refund requests are considered within the configured refund window after purchase, subject to platform review.'
        },
        {
          heading: 'Consumption limit',
          body: 'Refunds may be denied once a course has been substantially consumed or once the configured completion threshold has been crossed.'
        },
        {
          heading: 'Completion and certificates',
          body: 'If a learner has already completed the course or received a completion artifact, the request may be rejected or reviewed more strictly.'
        },
        {
          heading: 'Review process',
          body: 'Refunds are approved or rejected by the platform or finance team after reviewing order state, usage, and policy eligibility.'
        },
        {
          heading: 'Provider timing',
          body: 'Payment provider timing can affect when a refund is actually visible. The platform may issue the approval before the provider settles the reversal.'
        }
      ]
    },
    instructorPolicy: {
      eyebrow: 'Instructor policy',
      title: 'Instructor policy',
      description: 'Closed marketplace rules for instructors, publication, and payout control.',
      legalNotice: 'This instructor policy is a product placeholder and must be reviewed by counsel before production.',
      sections: [
        {
          heading: 'Closed marketplace rule',
          body: 'Instructors cannot self-publish. Every instructor must apply and receive approval before content can be published to the public catalog.'
        },
        {
          heading: 'Application and approval',
          body: 'Approved instructors create draft revisions, wait for review, and only reach public publication after the platform explicitly publishes the revision.'
        },
        {
          heading: 'Revenue and payouts',
          body: 'Eligible revenue is split 30 percent to the platform and 70 percent to the instructor as an internal payable balance, with holds and payout review before release.'
        },
        {
          heading: 'Quality and rights',
          body: 'Instructors are responsible for original or properly licensed content, accurate course claims, and content that meets the platform’s review and quality expectations.'
        },
        {
          heading: 'Enforcement',
          body: 'The platform may reject, suspend, unpublish, or archive content when a policy, security, or rights concern is identified.'
        }
      ]
    }
  },
  courses: {
    eyebrow: 'Published catalog',
    title: 'Browse approved courses',
    description: 'This catalog only shows CWT courses that have been approved and published by the platform.',
    teachCallToAction: 'Teach on CWT',
    emptyState: 'No published courses are available yet. Approved courses will appear here once the platform publishes them.',
    publishedBadge: 'Published',
    searchHeading: 'Search and filter',
    searchPlaceholder: 'Search title, instructor, category, level, or language',
    searchSubmit: 'Search',
    clearFilters: 'Clear',
    categoryFilterLabel: 'Category',
    levelFilterLabel: 'Level',
    languageFilterLabel: 'Language',
    allFilterOption: 'All',
    filteredEmptyState: 'No published courses matched the current search and filters.',
    filterNote: 'Filters use the currently published catalog.',
    levelLabel: 'Level',
    languageLabel: 'Language',
    publishedPrefix: 'Published',
    recently: 'recently',
    instructorLabel: 'Instructor',
    viewInstructor: 'View instructor',
    viewCourse: 'View course',
    notAvailable: 'N/A'
  },
  courseDetail: {
    eyebrow: 'Published course',
    backToCatalog: 'Back to catalog',
    approvedBadge: 'Approved',
    revisionDrivenBadge: 'Revision driven',
    publishedPrefix: 'Published',
    recently: 'recently',
    courseFactsHeading: 'Course facts',
    instructorLabel: 'Instructor',
    categoryLabel: 'Category',
    levelLabel: 'Level',
    lessonsLabel: 'Lessons',
    languageScopeLabel: 'Language scope',
    buyNow: 'Buy now',
    signInToBuy: 'Sign in to buy',
    checkoutNote: 'Checkout starts a real server-side payment session. Access opens only after verified capture.',
    syllabusHeading: 'Syllabus',
    lessonTypeLabel: 'Lesson type',
    syllabusEmpty: 'The public syllabus will appear after lessons are published for this revision.',
    trustHeading: 'Approval and trust',
    trustCopy: 'This course is visible because the instructor is verified, the category is active, and the current revision is published.',
    refundHeading: 'Refund note',
    refundCopy: 'Refund requests are reviewed from the student dashboard and follow the platform refund workflow.',
    learnHeading: 'What you will learn',
    learnFallback: 'Learning outcomes will be published with the course revision.',
    requirementsHeading: 'Requirements',
    requirementsFallback: 'Prerequisites will be published with the course revision.'
  },
  instructors: {
    eyebrow: 'Approved instructors',
    title: 'Instructor directory',
    description: 'Only approved CWT instructors with public profiles are listed here.',
    emptyState: 'No approved instructor profiles are published yet.',
    approvedBadge: 'Approved',
    localizedProfileBadge: 'Localized profile',
    publishedCoursesLabel: 'published course',
    publishedCoursesLabelPlural: 'published courses',
    viewProfile: 'View profile'
  },
  instructorProfile: {
    eyebrow: 'Localized instructor profile',
    browseCourses: 'Browse courses',
    applyToTeach: 'Apply to teach',
    approvedInstructorBadge: 'Approved instructor',
    publishedCoursesLabel: 'published course',
    publishedCoursesLabelPlural: 'published courses',
    profileSeoHeading: 'Public profile',
    publishedCoursesHeading: 'Published courses',
    emptyState: 'This instructor does not have any published courses yet.',
    publishedBadge: 'Published',
    publishedPrefix: 'Published',
    viewCourse: 'View course'
  },
  applyToTeach: {
    eyebrow: 'Instructor application',
    title: 'Apply to teach on CWT',
    description:
      'Applications are reviewed before publishing tools are enabled. Approved instructors work through draft revisions and platform approval.',
    processHeading: 'Instructor path',
    stepApply: 'Apply',
    stepReview: 'Team review',
    stepDrafts: 'Create course drafts',
    stepSubmit: 'Submit for review',
    stepPublish: 'Admin publishes approved courses',
    noSelfPublishRule: 'No instructor can self-publish.',
    payoutExplanation: 'CWT keeps 30 percent of eligible revenue. Instructors receive 70 percent as an internal payable balance released later through finance controls.',
    signInRequiredTitle: 'Sign in to apply',
    signInRequiredDescription: 'Create or sign in to your account before submitting an instructor application.',
    signInRequiredButton: 'Sign in',
    submittedNotice: 'Your application was submitted. The team will review it and follow up after moderation.',
    displayNameLabel: 'Display name',
    displayNamePlaceholder: 'How your public profile should appear',
    bioLabel: 'Short bio',
    bioPlaceholder: 'Summarize your teaching background and experience',
    specialtiesLabel: 'Specialties',
    specialtiesPlaceholder: 'Enter comma-separated specialties',
    submitButton: 'Submit application'
  },
  checkout: {
    eyebrow: 'Checkout status',
    titlePrefix: 'Order',
    description: 'This page reflects server-verified payment status. Access is granted only after confirmed capture.',
    backToCatalog: 'Back to catalog',
    orderStateLabel: 'Order state',
    providerLabel: 'Provider',
    referenceLabel: 'Reference',
    viewSuccess: 'View success',
    goToDashboard: 'Go to dashboard',
    viewFailureDetails: 'View failure details',
    retryPayment: 'Retry payment',
    startNewSession: 'Start a new checkout session',
    pendingMessage: 'Payment is still pending. Enrollment will not be granted until verification is complete.'
  },
  paymentSuccess: {
    eyebrow: 'Payment result',
    verifiedTitle: 'Payment verified',
    pendingTitle: 'Payment still pending verification',
    verifiedDescription: 'Your payment has been confirmed by the provider and your enrollment is active.',
    pendingDescription: 'We have not verified a successful capture yet. Access is still blocked until verification completes.',
    orderLabel: 'Order',
    goToDashboard: 'Go to dashboard',
    viewCheckoutStatus: 'View checkout status'
  },
  paymentFailure: {
    eyebrow: 'Payment result',
    recoveredTitle: 'Payment has already succeeded',
    failureTitle: 'Payment was not completed',
    recoveredDescription: 'The latest server-verified state is successful. You can continue to your dashboard.',
    failureDescription:
      'No verified successful payment was found. Access is still blocked until a successful capture is confirmed.',
    orderLabel: 'Order',
    retryPayment: 'Retry payment',
    viewCheckoutStatus: 'View checkout status',
    backToCatalog: 'Back to catalog'
  },
  authSignIn: {
    title: 'Sign in',
    description: 'Access your student, instructor, or admin workspace through a server-authenticated session.',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    submitButton: 'Sign in',
    errorInvalidInput: 'Enter a valid email and password.',
    errorInvalidCredentials: 'Email or password is incorrect.',
    errorAccountDisabled: 'This account is not active.',
    errorMissingRole: 'This account does not have a dashboard role yet.',
    errorDefault: 'Unable to sign in right now.',
    successPasswordReset: 'Your password has been updated. Sign in with the new password.'
  },
  authSignUp: {
    title: 'Create an account',
    description: 'Join as a student first. Instructor and reviewer capabilities are granted separately through server-side approval.',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'Your full name',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Create a password',
    submitButton: 'Create account',
    verificationNote: 'We will send a verification link to your inbox after sign-up.',
    errorInvalidInput: 'Fill out your name, email, and password.',
    errorEmailInUse: 'An account already exists for that email address.',
    errorDefault: 'Unable to create the account right now.'
  },
  authForgotPassword: {
    title: 'Forgot password',
    description: 'Request a password reset link for the email address attached to your account.',
    body: 'Enter the email address on the account and we will send a password reset link if the account exists.',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    submitButton: 'Send reset link',
    sentTitle: 'Check your inbox',
    sentBody: 'If an active account matched that email address, a password reset link was sent.',
    backToSignIn: 'Back to sign in',
    errorInvalidInput: 'Enter a valid email address.',
    errorDefault: 'Unable to send the reset link right now.'
  },
  authPasswordReset: {
    title: 'Reset password',
    description: 'Set a new password after following a reset link.',
    body: 'Use the token from your email to choose a new password.',
    tokenMissingTitle: 'Reset token missing',
    tokenMissingBody: 'Open the reset link from your email or request a new password reset link.',
    tokenInvalidTitle: 'Reset link expired or invalid',
    tokenInvalidBody: 'Request a fresh password reset link and try again.',
    passwordLabel: 'New password',
    confirmPasswordLabel: 'Confirm new password',
    submitButton: 'Update password',
    successTitle: 'Password updated',
    successBody: 'Your password was changed and active sessions were signed out.',
    backToSignIn: 'Back to sign in',
    errorInvalidInput: 'Enter the token and a password that meets the minimum length.',
    errorPasswordMismatch: 'The passwords do not match.',
    errorExpiredToken: 'This reset link has expired.',
    errorInvalidToken: 'This reset link is invalid.',
    errorDefault: 'Unable to reset the password right now.'
  },
  authVerifyEmail: {
    title: 'Verify email',
    description: 'Confirm ownership of the email address attached to your account.',
    body: 'Verify your email address to confirm ownership of the account.',
    tokenMissingTitle: 'Verify your email',
    tokenMissingBody: 'Enter an email address to send a verification link, or open the link from your inbox.',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    submitButton: 'Send verification link',
    sentTitle: 'Verification link sent',
    sentBody: 'If an active account matched that email address, a verification link was sent.',
    verifiedTitle: 'Email verified',
    verifiedBody: 'Your email address has been confirmed.',
    invalidTokenTitle: 'Verification link expired or invalid',
    invalidTokenBody: 'Request a new verification link and try again.',
    backToSignIn: 'Back to sign in',
    errorInvalidInput: 'Enter a valid email address.',
    errorDefault: 'Unable to process verification right now.'
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you requested does not exist or is no longer available.',
    returnHome: 'Return home'
  },
  dashboardStudent: {
    title: 'Student dashboard',
    description: 'Continue enrolled courses, review orders, and manage refund requests.',
    overviewNav: 'Overview',
    statActiveEnrollments: 'Active enrollments',
    statCompletedLessons: 'Completed lessons',
    statOpenRefundRequests: 'Open refund requests',
    sectionContinueLearning: 'Continue learning',
    progressLabel: 'Progress',
    completedLessonsLabel: 'completed lessons',
    sectionRecentEnrollments: 'Recent enrollments',
    emptyRecentEnrollments: 'No recent enrollments are available yet.',
    instructorLabel: 'Instructor',
    enrolledPrefix: 'Enrolled',
    openCourse: 'Open course',
    sectionRecentOrders: 'Recent orders',
    emptyRecentOrders: 'No recent orders are available yet.',
    orderPrefix: 'Order',
    itemLabel: 'item',
    itemLabelPlural: 'items',
    requestRefundPlaceholder: 'Why are you requesting a refund?',
    requestRefundButton: 'Request refund',
    sectionRecentRefunds: 'Recent refunds',
    emptyRecentRefunds: 'No refund requests have been filed yet.'
  },
  dashboardInstructor: {
    title: 'Instructor dashboard',
    description: 'Build draft revisions, track approval status, and review internal payable balances.',
    overviewNav: 'Overview',
    createDraftHeading: 'Create draft',
    unverifiedLabel: 'Unverified',
    categoryLabel: 'Category',
    selectCategoryPlaceholder: 'Select a category',
    priceInIqdLabel: 'Price in IQD',
    titleLabel: 'Title',
    slugLabel: 'Slug',
    shortDescriptionLabel: 'Short description',
    longDescriptionLabel: 'Long description',
    levelLabel: 'Level',
    languageScopeLabel: 'Language scope',
    primaryLessonTitleLabel: 'Primary lesson title',
    primaryLessonTypeLabel: 'Primary lesson type',
    primaryLessonContentLabel: 'Primary lesson content',
    createDraftButton: 'Create draft',
    draftCreationLocked: 'Your instructor profile must be verified before you can create course drafts.',
    draftSubmissionHeading: 'Draft submissions',
    draftSubmissionDescription: 'Draft revisions can be submitted for review once your content is ready.',
    draftSubmissionEmpty: 'No draft revisions are available for submission yet.',
    submitForReview: 'Submit for review',
    statDraftRevisions: 'Draft revisions',
    statUnderReview: 'Under review',
    statPublishedCourses: 'Published courses',
    statQueuedPayouts: 'Queued payouts',
    statAvailableBalance: 'Available balance',
    statHeldBalance: 'Held balance',
    sectionRecentSubmissions: 'Recent submissions',
    emptyRecentSubmissions: 'No submissions have been recorded yet.',
    revisionPrefix: 'Revision',
    submittedPrefix: 'Submitted',
    reviewedPrefix: 'Reviewed',
    pendingLabel: 'pending',
    notYetLabel: 'not yet',
    negativeBalanceNotice: 'Negative balance detected',
    negativeBalanceOffsetNotice: 'This must be offset before future payouts.'
  },
  dashboardReviewer: {
    title: 'Reviewer dashboard',
    description: 'Review submitted revisions and request changes before admin approval.',
    queueNav: 'Queue',
    statQueuedRevisions: 'Queued revisions',
    statChangeRequests: 'Change requests',
    statReviewedByMe: 'Reviewed by me',
    sectionReviewQueue: 'Review queue',
    emptyReviewQueue: 'No items are currently waiting in the queue.',
    unknownSubmitter: 'Unknown submitter',
    submittedPrefix: 'Submitted',
    pendingLabel: 'pending',
    startReview: 'Start review',
    moveToReview: 'Move to review',
    requestChanges: 'Request changes',
    requestChangesPlaceholder: 'Explain the required changes',
    sendBack: 'Send back',
    sectionRecentReviews: 'Recent reviews',
    emptyRecentReviews: 'You have not reviewed any revisions yet.',
    noReviewerNotes: 'No reviewer notes'
  },
  dashboardAdmin: {
    title: 'Admin dashboard',
    description:
      'Review instructor applications, approve revisions, and publish approved content as separate server actions.',
    overviewNav: 'Overview',
    statPendingInstructorApplications: 'Pending instructor applications',
    statRevisionsAwaitingReview: 'Revisions awaiting review',
    statApprovedNotPublished: 'Approved not published',
    sectionInstructorApplications: 'Instructor applications',
    emptyInstructorApplications: 'No instructor applications are waiting for review.',
    applicantLabel: 'Applicant',
    specialtiesLabel: 'Specialties',
    submittedLabel: 'Submitted',
    approveInstructorApplication: 'Approve instructor',
    rejectInstructorApplication: 'Reject application',
    rejectionReasonPlaceholder: 'Explain the rejection reason',
    sectionRevisionQueue: 'Revision queue',
    emptyRevisionQueue: 'No revisions are currently awaiting moderation.',
    courseStatusLabel: 'Course status',
    pendingSubmission: 'pending submission',
    notReviewed: 'not reviewed',
    startReview: 'Start review',
    moveToReview: 'Move to review',
    requestChanges: 'Request changes',
    requestChangesPlaceholder: 'Explain the required changes',
    sendBack: 'Send back',
    approve: 'Approve',
    approvalNotePlaceholder: 'Optional approval note',
    reject: 'Reject',
    rejectPlaceholder: 'Explain the rejection',
    publish: 'Publish',
    publicationNotePlaceholder: 'Optional publication note',
    suspendCourse: 'Suspend course',
    suspendReasonPlaceholder: 'Reason for suspension',
    suspend: 'Suspend',
    archiveCourse: 'Archive course',
    archiveReasonPlaceholder: 'Reason for archival',
    archive: 'Archive',
    resumeCourse: 'Resume course',
    resumeReasonPlaceholder: 'Reason for resuming',
    resume: 'Resume',
    sectionRecentModerationActivity: 'Recent moderation activity',
    emptyRecentModerationActivity: 'No moderation activity has been recorded yet.',
    statusLabel: 'Status',
    systemActor: 'System'
  },
  dashboardFinance: {
    title: 'Finance dashboard',
    description: 'Reconcile payments, release payable balances, and manage payout settlements with proof of transfer.',
    overviewNav: 'Overview',
    statHeldPayableBalance: 'Held payable balance',
    statAvailablePayableBalance: 'Available payable balance',
    statReservedPayableBalance: 'Reserved payable balance',
    statNegativeBalance: 'Negative balance',
    statQueuedSettlements: 'Queued settlements',
    statFinanceAttention: 'Finance attention',
    statCompletedSettlements: 'Completed settlements',
    statNegativeInstructors: 'Negative instructors',
    sectionFinanceOperations: 'Finance operations',
    runHoldReleaseAndBatch: 'Run hold release + batch',
    createBatchFromAvailable: 'Create batch from available',
    manualInstructorProfilePlaceholder: 'Instructor profile ID',
    manualAmountPlaceholder: 'Amount (minor)',
    createManualSettlement: 'Create manual settlement',
    restrictedNotice: 'These actions are restricted to finance managers and super admins. All actions are audit-logged.',
    negativeBalanceNotice: 'Negative balance detected',
    sectionPaymentStates: 'Payment states',
    sectionRefundStates: 'Refund states',
    sectionPayoutBatchStates: 'Payout batch states',
    sectionRecentPayoutSettlements: 'Recent payout settlements',
    emptyRecentPayoutSettlements: 'No payout settlements have been recorded yet.',
    batchLabel: 'Batch',
    unbatchedLabel: 'unbatched',
    pendingLabel: 'pending',
    sectionPendingRefundReview: 'Pending refund review',
    emptyPendingRefundReview: 'No pending refunds require review right now.',
    orderPrefix: 'Order',
    approve: 'Approve',
    reject: 'Reject',
    processSettlement: 'Process settlement',
    sectionPendingSettlementActions: 'Pending settlement actions',
    emptyPendingSettlementActions: 'No payout settlements need action right now.',
    manualSettlementLabel: 'manual settlement',
    proofRecordsLabel: 'Proof records',
    markSent: 'Mark sent',
    markSettled: 'Mark settled',
    fail: 'Fail',
    retry: 'Retry',
    sectionRecentPayoutItemActivity: 'Recent payout item activity',
    emptyRecentPayoutItemActivity: 'No payout item activity has been recorded yet.',
    settlementLabel: 'Settlement',
    unlinkedLabel: 'unlinked',
    retrySettlement: 'Retry settlement',
    negativeBalanceOffsetNotice: 'This must be offset before future payouts.'
  }
};

const kuUiCopy: UiCopy = {
  ...enUiCopy,
  shell: {
    ...enUiCopy.shell,
    signedInAs: 'چوونەژوورەوە وەک',
    signOut: 'دەرچوون'
  },
  home: {
    ...enUiCopy.home,
    closedMarketplaceBadge: 'ئەکادیمیای پڕیمیەم و داخراو',
    title: 'لەم کۆرسانە بگە ئاستی ئێکسپێرت لەگەڵ CWT',
    description: 'کۆرسە پەسەندکراوەکانی تەکنەلۆجیا ببینە، فێرببە، و هەنگاو بە هەنگاو ئاستت بەرز بکەرەوە.',
    heroTrustBadge: 'تەنها کۆرسی پەسەندکراو',
    heroPaymentBadge: 'پارەدانی پارێزراوی پلاتفۆرم',
    heroReviewBadge: 'هیچ مامۆستایەک خۆی بڵاوی ناکاتەوە',
    searchHeading: 'توانای تەکنەلۆجیای داهاتووت بدۆزەوە',
    searchPlaceholder: 'گەڕان بە ناوی کۆرس، ئاست، یان مامۆستا',
    searchSubmit: 'گەڕان لە کاتەلۆگ',
    learningPathsHeading: 'ڕێگاکانی فێربوون',
    learningPathsDescription: 'بە ڕێگای فۆکەسکراو دەست پێ بکە و هەنگاو بە هەنگاو بەرەو توانای کرداری بچۆ.',
    pathSecurityTitle: 'سایبەر سیکیوریتی',
    pathSecurityCopy: 'هزری پاراستن، سیستەمی سەلامەت، و توانای کرداریکردنی بەرگری.',
    pathSoftwareTitle: 'ئەندازیاری سۆفتوێر',
    pathSoftwareCopy: 'بنەمای وێبی نوێ، لۆجیکی باکئێند، و وەرکفلۆی پرۆداکشن.',
    pathDataTitle: 'داتا و AI',
    pathDataCopy: 'توانای داتای کرداریکراو، ئۆتۆمەیشن، و ئامرازی AI بە بەرپرسیاری.',
    featuredCoursesHeading: 'کۆرسە بڵاوکراوە تایبەتەکان',
    featuredCoursesDescription: 'ئەم کۆرسانە ڕاستەوخۆ لە وەشانە پەسەندکراو و بڵاوکراوەکانی داتابەیس دێن.',
    emptyFeaturedCourses: 'هێشتا هیچ کۆرسێکی بڵاوکراو نییە. کاتێک تیمەکە کۆرسی پەسەندکراو بڵاو بکاتەوە، لێرە دەردەکەوێت.',
    viewAllCourses: 'هەموو کۆرسەکان ببینە',
    howItWorksHeading: 'CWT چۆن فێربوون بەڕێوە دەبات',
    howStepBrowseTitle: 'کۆرسی باوەڕپێکراو ببینە',
    howStepBrowseCopy: 'تەنها کۆرسی بڵاوکراوی مامۆستای پەسەندکراو لە کاتەلۆگی گشتی دەردەکەوێت.',
    howStepBuyTitle: 'لە ڕێگەی CWT بکڕە',
    howStepBuyCopy: 'فێرخواز سەرەتا پارە بە پلاتفۆرم دەدات؛ دوای پشتڕاستکردنەوەی پارەدان دەچێتە ناو کۆرس.',
    howStepLearnTitle: 'هەنگاو بە هەنگاو فێرببە',
    howStepLearnCopy: 'وانەکان بەدوادا بچۆ، تۆماربوونەکانت ببینە، و لە داشبۆردی فێرخواز بەردەوام بە.',
    trustHeading: 'بۆچی فێرخوازان متمانە بە CWT دەکەن',
    trustReviewTitle: 'ناوەڕۆکی پێداچوونەوەکراو',
    trustReviewCopy: 'کۆرسەکان پێش کڕینی فێرخوازان لەلایەن پلاتفۆرمەوە پێداچوونەوەیان دەکرێت.',
    trustFinanceTitle: 'ڕێڕەوی پارەدانی ڕوون',
    trustFinanceCopy: 'پارەدان، پارەدانەوە، باڵانسی مامۆستا، و پێدانی داهات بە یاساکانی باکئێند دەڕوات.',
    trustLocalTitle: 'دروستکراو بۆ کوردستان',
    trustLocalCopy: 'ڕێگاکانی کوردی، عەرەبی، و ئینگلیزی یارمەتی فێرخوازانی ناوخۆ دەدات بە ستانداردی بەرز.',
    instructorCtaHeading: 'لەگەڵ CWT وانە بڵێرەوە',
    instructorCtaDescription: 'وەک مامۆستا داوا بکە، چاوەڕێی پەسەندی تیم بکە، پاشان دڕافت دروست بکە و بۆ پێداچوونەوە بینێرە.',
    instructorCtaButton: 'ببە بە مامۆستا',
    platformRulesHeading: 'یاساکانی پلاتفۆرم',
    platformRuleFunds: 'فێرخواز سەرەتا پارە بە پلاتفۆرم دەدات.',
    platformRuleRevision: 'مامۆستایان بە دڕافت، پێداچوونەوە، پەسەندکردن، و بڵاوکردنەوەی جیا کار دەکەن.',
    platformRulePayout: 'پێدانی داهاتی مامۆستا دواتر و بە پشتگیری دارایی ئەنجام دەدرێت.',
    platformRulesFootnote: 'لاپەڕەی کۆرس و مامۆستا تەنها کاتێک گشتی دەبن کە پەسەند و بڵاوکرابنەوە.'
  },
  courses: {
    ...enUiCopy.courses,
    eyebrow: 'کاتەلۆگی بڵاوکراو',
    title: 'کۆرسە پەسەندکراوەکان ببینە',
    description: 'ئەم کاتەلۆگە تەنها ئەو کۆرسانە پیشان دەدات کە لەلایەن پلاتفۆرمەوە پەسەند و بڵاوکراونەتەوە.',
    teachCallToAction: 'لە CWT وانە بڵێرەوە',
    emptyState: 'هێشتا هیچ کۆرسێکی بڵاوکراو نییە. کۆرسە پەسەندکراوەکان دوای بڵاوکردنەوەی پلاتفۆرم دەردەکەون.',
    publishedBadge: 'بڵاوکراوە',
    searchHeading: 'گەڕان و فلتەر',
    searchPlaceholder: 'گەڕان بە ناونیشان، مامۆستا، پۆل، ئاست، یان زمان',
    searchSubmit: 'گەڕان',
    clearFilters: 'سڕینەوە',
    categoryFilterLabel: 'پۆل',
    levelFilterLabel: 'ئاست',
    languageFilterLabel: 'زمان',
    allFilterOption: 'هەموو',
    filteredEmptyState: 'هیچ کۆرسێکی بڵاوکراو لەگەڵ ئەم گەڕان و فلتەرانە نەگونجا.',
    filterNote: 'فلتەرەکان لەسەر کاتەلۆگی بڵاوکراوی ئێستا کار دەکەن.',
    levelLabel: 'ئاست',
    languageLabel: 'زمان',
    publishedPrefix: 'بڵاوکراوە لە',
    recently: 'نوێ',
    instructorLabel: 'مامۆستا',
    viewInstructor: 'بینینی مامۆستا',
    viewCourse: 'بینینی کۆرس',
    notAvailable: 'بەردەست نییە'
  },
  courseDetail: {
    ...enUiCopy.courseDetail,
    eyebrow: 'کۆرسی بڵاوکراو',
    backToCatalog: 'گەڕانەوە بۆ کاتەلۆگ',
    approvedBadge: 'پەسەندکراو',
    revisionDrivenBadge: 'بە وەشان بەڕێوە دەچێت',
    publishedPrefix: 'بڵاوکراوە لە',
    recently: 'نوێ',
    courseFactsHeading: 'زانیاری کۆرس',
    instructorLabel: 'مامۆستا',
    categoryLabel: 'پۆل',
    levelLabel: 'ئاست',
    lessonsLabel: 'وانە',
    languageScopeLabel: 'زمان',
    buyNow: 'ئێستا بیکڕە',
    signInToBuy: 'بچۆ ژوورەوە بۆ کڕین',
    checkoutNote: 'کڕین بە سێشنی پارەدانی ڕاستەقینەی سێرڤەر دەست پێ دەکات. دەستگەیشتن تەنها دوای پشتڕاستکردنەوەی پارەدان دەکرێتەوە.',
    syllabusHeading: 'ناوەڕۆکی وانەکان',
    lessonTypeLabel: 'جۆری وانە',
    syllabusEmpty: 'لیستی وانەی گشتی دوای بڵاوکردنەوەی وانەکانی ئەم وەشانە دەردەکەوێت.',
    trustHeading: 'پەسەندکردن و متمانە',
    trustCopy: 'ئەم کۆرسە دیارە چونکە مامۆستاکە پەسەندکراوە، پۆلەکە چالاکە، و وەشانی ئێستا بڵاوکراوە.',
    refundHeading: 'تێبینی پارەدانەوە',
    refundCopy: 'داواکاری پارەدانەوە لە داشبۆردی فێرخوازەوە پێداچوونەوەی بۆ دەکرێت و بە وەرکفلۆی پلاتفۆرم دەڕوات.',
    learnHeading: 'چی فێر دەبیت',
    learnFallback: 'ئامانجەکانی فێربوون لەگەڵ وەشانی کۆرس بڵاو دەکرێنەوە.',
    requirementsHeading: 'پێداویستییەکان',
    requirementsFallback: 'پێش مەرجەکان لەگەڵ وەشانی کۆرس بڵاو دەکرێنەوە.'
  },
  instructors: {
    ...enUiCopy.instructors,
    eyebrow: 'مامۆستایانی پەسەندکراو',
    title: 'لیستی مامۆستایان',
    description: 'تەنها مامۆستایانی پەسەندکراوی CWT کە پرۆفایلی گشتییان هەیە لێرە دەردەکەون.',
    emptyState: 'هێشتا هیچ پرۆفایلێکی مامۆستای پەسەندکراو بڵاو نەکراوەتەوە.',
    approvedBadge: 'پەسەندکراو',
    localizedProfileBadge: 'پرۆفایلی زمانەوانی',
    publishedCoursesLabel: 'کۆرسی بڵاوکراو',
    publishedCoursesLabelPlural: 'کۆرسی بڵاوکراو',
    viewProfile: 'بینینی پرۆفایل'
  },
  instructorProfile: {
    ...enUiCopy.instructorProfile,
    eyebrow: 'پرۆفایلی مامۆستا',
    browseCourses: 'کۆرسەکان ببینە',
    applyToTeach: 'ببە بە مامۆستا',
    approvedInstructorBadge: 'مامۆستای پەسەندکراو',
    publishedCoursesLabel: 'کۆرسی بڵاوکراو',
    publishedCoursesLabelPlural: 'کۆرسی بڵاوکراو',
    profileSeoHeading: 'پرۆفایلی گشتی',
    publishedCoursesHeading: 'کۆرسە بڵاوکراوەکان',
    emptyState: 'ئەم مامۆستایە هێشتا هیچ کۆرسێکی بڵاوکراوی نییە.',
    publishedBadge: 'بڵاوکراوە',
    publishedPrefix: 'بڵاوکراوە لە',
    viewCourse: 'بینینی کۆرس'
  },
  applyToTeach: {
    ...enUiCopy.applyToTeach,
    eyebrow: 'داواکاری مامۆستا',
    title: 'بۆ وانەوتن لە CWT داوا بکە',
    description:
      'داواکارییەکان پێش ئەوەی ئامرازەکانی بڵاوکردنەوە چالاک ببن پێداچوونەوەیان دەکرێت. مامۆستای پەسەندکراو لە ڕێگەی وەشانە دڕافت و پێداچوونەوەی پلاتفۆرم کار دەکات.',
    processHeading: 'ڕێگای مامۆستا',
    stepApply: 'داوا بکە',
    stepReview: 'پێداچوونەوەی تیم',
    stepDrafts: 'دڕافتی کۆرس دروست بکە',
    stepSubmit: 'بینێرە بۆ پێداچوونەوە',
    stepPublish: 'ئەدمین کۆرسی پەسەندکراو بڵاو دەکاتەوە',
    noSelfPublishRule: 'هیچ مامۆستایەک ناتوانێت خۆی کۆرس بڵاو بکاتەوە.',
    payoutExplanation: 'CWT سی لەسەدی داهاتی شایستە دەهێڵێتەوە. مامۆستا حەفتا لەسەدی وەک باڵانسی ناوخۆ و دواتر بە کۆنترۆڵی دارایی وەردەگرێت.',
    signInRequiredTitle: 'چوونەژوورەوە پێویستە',
    signInRequiredDescription: 'پێش ناردنی داواکاری مامۆستا، بچۆ ناو هەژمارەکەت یان هەژمار دروست بکە.',
    signInRequiredButton: 'چوونەژوورەوە',
    submittedNotice: 'داواکارییەکەت نێردرا. تیمەکە پێداچوونەوەی دەکات و دوای پشکنین پەیوەندی دەکات.',
    displayNameLabel: 'ناوی پیشان‌دراو',
    displayNamePlaceholder: 'چۆن دەتەوێت لە profile ـی گشتی دیاربێت',
    bioLabel: 'کورتە ژیاننامە',
    bioPlaceholder: 'پێشبینی مامۆستاییت و ئەزموونت کورت بکە',
    specialtiesLabel: 'پسپۆڕییەکان',
    specialtiesPlaceholder: 'پسپۆڕییەکانت بە کۆما جیابکەوە'
  },
  authSignIn: {
    ...enUiCopy.authSignIn,
    title: 'چوونەژوورەوە',
    submitButton: 'چوونەژوورەوە',
    successPasswordReset: 'وشەی نهێنییەکەت نوێکرایەوە. بە وشەی نهێنی نوێ بچۆ ژوورەوە.'
  },
  authSignUp: {
    ...enUiCopy.authSignUp,
    title: 'هەژمار دروست بکە',
    submitButton: 'هەژمار دروست بکە',
    verificationNote: 'دوای دروستکردنی هەژمار لینکێکی پشتڕاستکردنەوە بۆ inbox ـەکەت دەنێرین.'
  },
  authForgotPassword: {
    title: 'وشەی نهێنی لەبیرت چووە',
    description: 'داوای لینکێکی نوێکردنەوەی وشەی نهێنی بکە بۆ ناونیشانی ئیمەیڵەکەت.',
    body: 'ناونیشانی ئیمەیڵی هەژمارەکەت بنووسە، ئەگەر هەژمارەکە بوونی هەبێت لینکێکی نوێکردنەوە دەنێرین.',
    emailLabel: 'ئیمەیڵ',
    emailPlaceholder: 'name@example.com',
    submitButton: 'ناردنی لینکێکی نوێکردنەوە',
    sentTitle: 'سەیری inbox ـەکەت بکە',
    sentBody: 'ئەگەر هەژمارێکی چالاک لەگەڵ ئەو ئیمەیڵە بگونجێت، لینکێکی نوێکردنەوە نێردرا.',
    backToSignIn: 'گەڕانەوە بۆ چوونەژوورەوە',
    errorInvalidInput: 'تکایە ناونیشانی ئیمەیڵێکی دروست بنووسە.',
    errorDefault: 'نەتوانرا لینکێکی نوێکردنەوە ئێستا بنێردرێت.'
  },
  authPasswordReset: {
    title: 'نۆێکردنەوەی وشەی نهێنی',
    description: 'دوای چوونەژوورەوە بە لینکێکی نوێکردنەوە، وشەی نهێنییەکی نوێ دابنێ.',
    body: 'تۆکنەکە لە ئیمەیڵەکەت وەربگرە و وشەی نهێنییەکی نوێ هەڵبژێرە.',
    tokenMissingTitle: 'تۆکنی نوێکردنەوە نییە',
    tokenMissingBody: 'لینکی نوێکردنەوەی نێردراو لە ئیمەیڵەکەت بکەرەوە یان داوای لینکێکی نوێ بکە.',
    tokenInvalidTitle: 'لینکی نوێکردنەوە بەسەرچووە یان نادروستە',
    tokenInvalidBody: 'داوای لینکێکی نوێ بکە و دووبارە هەوڵبدە.',
    passwordLabel: 'وشەی نهێنی نوێ',
    confirmPasswordLabel: 'دووبارە نووسینی وشەی نهێنی نوێ',
    submitButton: 'نوێکردنەوەی وشەی نهێنی',
    successTitle: 'وشەی نهێنی نوێکرایەوە',
    successBody: 'وشەی نهێنییەکەت گۆڕدرا و هەموو دانیشتنە چالاکەکان دەرکران.',
    backToSignIn: 'گەڕانەوە بۆ چوونەژوورەوە',
    errorInvalidInput: 'تۆکنەکە و وشەی نهێنییەکە بنووسە بە درێژیی پێویست.',
    errorPasswordMismatch: 'وشەی نهێنییەکان هاوشێوە نین.',
    errorExpiredToken: 'ئەم لینکەی نوێکردنەوە بەسەرچووە.',
    errorInvalidToken: 'ئەم لینکەی نوێکردنەوە نادروستە.',
    errorDefault: 'نەتوانرا وشەی نهێنی لە ئێستا نوێ بکرێتەوە.'
  },
  authVerifyEmail: {
    title: 'پشتڕاستکردنەوەی ئیمەیڵ',
    description: 'خاوەنداریی ناونیشانی ئیمەیڵی پەیوەست بە هەژمارەکەت پشتڕاست بکە.',
    body: 'ناونیشانی ئیمەیڵت پشتڕاست بکە بۆ دڵنیابوون لە خاوەنداریی هەژمارەکە.',
    tokenMissingTitle: 'ئیمەیڵت پشتڕاست بکە',
    tokenMissingBody: 'ناونیشانی ئیمەیڵێک بنووسە بۆ ناردنی لینکێکی پشتڕاستکردنەوە، یان لینکی ناو inbox ـەکەت بکەرەوە.',
    emailLabel: 'ئیمەیڵ',
    emailPlaceholder: 'name@example.com',
    submitButton: 'ناردنی لینکێکی پشتڕاستکردنەوە',
    sentTitle: 'لینکی پشتڕاستکردنەوە نێردرا',
    sentBody: 'ئەگەر هەژمارێکی چالاک لەگەڵ ئەو ئیمەیڵە بگونجێت، لینکێکی پشتڕاستکردنەوە نێردرا.',
    verifiedTitle: 'ئیمەیڵ پشتڕاستکرایەوە',
    verifiedBody: 'ناونیشانی ئیمەیڵەکەت پشتڕاست کرا.',
    invalidTokenTitle: 'لینکی پشتڕاستکردنەوە بەسەرچووە یان نادروستە',
    invalidTokenBody: 'داوای لینکێکی نوێ بکە و دووبارە هەوڵبدە.',
    backToSignIn: 'گەڕانەوە بۆ چوونەژوورەوە',
    errorInvalidInput: 'تکایە ناونیشانی ئیمەیڵێکی دروست بنووسە.',
    errorDefault: 'نەتوانرا پشتڕاستکردنەوە ئێستا جێبەجێ بکرێت.'
  },
  notFound: {
    ...enUiCopy.notFound,
    title: 'لاپەڕە نەدۆزرایەوە',
    returnHome: 'گەڕانەوە بۆ سەرەتا'
  }
};

const arUiCopy: UiCopy = {
  ...enUiCopy,
  shell: {
    ...enUiCopy.shell,
    signedInAs: 'تسجيل الدخول باسم',
    signOut: 'تسجيل الخروج'
  },
  home: {
    ...enUiCopy.home,
    closedMarketplaceBadge: 'أكاديمية مغلقة فاخرة',
    title: 'ارتقِ إلى مستوى خبير مع دورات CWT',
    description: 'تصفح دورات التقنية المعتمدة، تعلّم خطوة بخطوة، وطوّر مهاراتك مع منصة مصممة لكردستان.',
    heroTrustBadge: 'دورات معتمدة فقط',
    heroPaymentBadge: 'دفع آمن عبر المنصة',
    heroReviewBadge: 'لا نشر ذاتي',
    searchHeading: 'ابحث عن مهارتك التقنية التالية',
    searchPlaceholder: 'ابحث عن دورة أو مستوى أو مدرب',
    searchSubmit: 'ابحث في الكتالوج',
    learningPathsHeading: 'مسارات التعلم',
    learningPathsDescription: 'ابدأ بمسارات مركزة وانتقل من الأساسيات إلى مهارة عملية جاهزة للعمل.',
    pathSecurityTitle: 'الأمن السيبراني',
    pathSecurityCopy: 'عقلية أمنية، أنظمة آمنة، ومهارات دفاع عملية.',
    pathSoftwareTitle: 'هندسة البرمجيات',
    pathSoftwareCopy: 'أساسيات الويب الحديثة، منطق الخلفية، وسير عمل إنتاجي.',
    pathDataTitle: 'البيانات والذكاء الاصطناعي',
    pathDataCopy: 'مهارات بيانات تطبيقية، أتمتة، وأدوات ذكاء اصطناعي مسؤولة.',
    featuredCoursesHeading: 'الدورات المنشورة المختارة',
    featuredCoursesDescription: 'العناصر المعروضة تأتي مباشرة من مراجعات دورات معتمدة ومنشورة.',
    emptyFeaturedCourses: 'لا توجد دورات منشورة بعد. ستظهر هنا بعد أن ينشر الفريق الدورات المعتمدة.',
    viewAllCourses: 'عرض كل الدورات',
    howItWorksHeading: 'كيف يعمل التعلم في CWT',
    howStepBrowseTitle: 'تصفح دورات موثوقة',
    howStepBrowseCopy: 'لا تظهر في الكتالوج العام إلا الدورات المنشورة من مدربين موثقين.',
    howStepBuyTitle: 'اشتر عبر CWT',
    howStepBuyCopy: 'يدفع الطالب للمنصة أولاً، ويفتح الوصول بعد تأكيد الدفع.',
    howStepLearnTitle: 'تعلّم خطوة بخطوة',
    howStepLearnCopy: 'تابع الدروس، راقب تسجيلاتك، واستمر من لوحة الطالب.',
    trustHeading: 'لماذا يثق الطلاب بـ CWT',
    trustReviewTitle: 'محتوى مُراجع',
    trustReviewCopy: 'تمر الدورات بمراجعة المنصة قبل أن يستطيع الطلاب شراءها.',
    trustFinanceTitle: 'تدفق دفع واضح',
    trustFinanceCopy: 'الدفع والاسترداد وأرصدة المدربين والمدفوعات تتبع قواعد الخلفية.',
    trustLocalTitle: 'مصمم لكردستان',
    trustLocalCopy: 'مسارات كردية وعربية وإنجليزية تخدم المتعلمين المحليين دون خفض المعايير.',
    instructorCtaHeading: 'درّس مع CWT',
    instructorCtaDescription: 'قدّم كمدرب، انتظر موافقة الفريق، ثم أنشئ مسودات وأرسلها للمراجعة.',
    instructorCtaButton: 'قدّم للتدريس',
    platformRulesHeading: 'قواعد المنصة',
    platformRuleFunds: 'يدفع الطلاب للمنصة أولاً.',
    platformRuleRevision: 'يعمل المدربون عبر مسودات ومراجعة واعتماد ونشر منفصل.',
    platformRulePayout: 'المدفوعات لاحقة ويدعمها سجل تسوية مالي.',
    platformRulesFootnote: 'تظهر صفحات الدورات والمدربين للعامة فقط بعد الاعتماد والنشر.'
  },
  courses: {
    ...enUiCopy.courses,
    eyebrow: 'كتالوج منشور',
    title: 'تصفح الدورات المعتمدة',
    description: 'يعرض هذا الكتالوج فقط الدورات التي اعتمدتها المنصة ونشرتها.',
    teachCallToAction: 'درّس على CWT',
    emptyState: 'لا توجد دورات منشورة بعد. ستظهر الدورات المعتمدة عندما تنشرها المنصة.',
    publishedBadge: 'منشورة',
    searchHeading: 'بحث وتصفية',
    searchPlaceholder: 'ابحث بالعنوان أو المدرب أو التصنيف أو المستوى أو اللغة',
    searchSubmit: 'بحث',
    clearFilters: 'مسح',
    categoryFilterLabel: 'التصنيف',
    levelFilterLabel: 'المستوى',
    languageFilterLabel: 'اللغة',
    allFilterOption: 'الكل',
    filteredEmptyState: 'لم تطابق أي دورة منشورة البحث والتصفيات الحالية.',
    filterNote: 'تعمل التصفيات على الكتالوج المنشور حالياً.',
    levelLabel: 'المستوى',
    languageLabel: 'اللغة',
    publishedPrefix: 'نُشرت',
    recently: 'حديثاً',
    instructorLabel: 'المدرب',
    viewInstructor: 'عرض المدرب',
    viewCourse: 'عرض الدورة',
    notAvailable: 'غير متاح'
  },
  courseDetail: {
    ...enUiCopy.courseDetail,
    eyebrow: 'دورة منشورة',
    backToCatalog: 'العودة للكتالوج',
    approvedBadge: 'معتمدة',
    revisionDrivenBadge: 'مدارة بالمراجعات',
    publishedPrefix: 'نُشرت',
    recently: 'حديثاً',
    courseFactsHeading: 'معلومات الدورة',
    instructorLabel: 'المدرب',
    categoryLabel: 'التصنيف',
    levelLabel: 'المستوى',
    lessonsLabel: 'الدروس',
    languageScopeLabel: 'اللغة',
    buyNow: 'اشتر الآن',
    signInToBuy: 'سجّل الدخول للشراء',
    checkoutNote: 'يبدأ الشراء جلسة دفع حقيقية على الخادم. يفتح الوصول فقط بعد تأكيد الدفع.',
    syllabusHeading: 'المنهج',
    lessonTypeLabel: 'نوع الدرس',
    syllabusEmpty: 'سيظهر المنهج العام بعد نشر دروس هذه المراجعة.',
    trustHeading: 'الاعتماد والثقة',
    trustCopy: 'هذه الدورة ظاهرة لأن المدرب موثق، والتصنيف نشط، والمراجعة الحالية منشورة.',
    refundHeading: 'ملاحظة الاسترداد',
    refundCopy: 'تُراجع طلبات الاسترداد من لوحة الطالب وتتبع سير عمل الاسترداد في المنصة.',
    learnHeading: 'ما ستتعلمه',
    learnFallback: 'ستنشر مخرجات التعلم مع مراجعة الدورة.',
    requirementsHeading: 'المتطلبات',
    requirementsFallback: 'ستنشر المتطلبات مع مراجعة الدورة.'
  },
  instructors: {
    ...enUiCopy.instructors,
    eyebrow: 'مدربون معتمدون',
    title: 'دليل المدربين',
    description: 'لا يظهر هنا إلا مدربو CWT المعتمدون الذين لديهم ملفات عامة.',
    emptyState: 'لا توجد ملفات مدربين معتمدة منشورة بعد.',
    approvedBadge: 'معتمد',
    localizedProfileBadge: 'ملف محلي',
    publishedCoursesLabel: 'دورة منشورة',
    publishedCoursesLabelPlural: 'دورات منشورة',
    viewProfile: 'عرض الملف'
  },
  instructorProfile: {
    ...enUiCopy.instructorProfile,
    eyebrow: 'ملف المدرب',
    browseCourses: 'تصفح الدورات',
    applyToTeach: 'قدّم للتدريس',
    approvedInstructorBadge: 'مدرب معتمد',
    publishedCoursesLabel: 'دورة منشورة',
    publishedCoursesLabelPlural: 'دورات منشورة',
    profileSeoHeading: 'الملف العام',
    publishedCoursesHeading: 'الدورات المنشورة',
    emptyState: 'لا يملك هذا المدرب دورات منشورة بعد.',
    publishedBadge: 'منشورة',
    publishedPrefix: 'نُشرت',
    viewCourse: 'عرض الدورة'
  },
  applyToTeach: {
    ...enUiCopy.applyToTeach,
    eyebrow: 'طلب مدرب',
    title: 'قدّم طلباً للتدريس على CWT',
    description:
      'تُراجع الطلبات قبل تفعيل أدوات النشر. يعمل المدربون المعتمدون عبر مسودات ومراجعة المنصة.',
    processHeading: 'مسار المدرب',
    stepApply: 'قدّم الطلب',
    stepReview: 'مراجعة الفريق',
    stepDrafts: 'إنشاء مسودات الدورات',
    stepSubmit: 'الإرسال للمراجعة',
    stepPublish: 'ينشر المدير الدورات المعتمدة',
    noSelfPublishRule: 'لا يستطيع أي مدرب نشر دورة بنفسه.',
    payoutExplanation: 'تحتفظ CWT بنسبة 30 بالمئة من الإيراد المؤهل. يحصل المدربون على 70 بالمئة كرصيد داخلي يُصرف لاحقاً عبر ضوابط المالية.',
    signInRequiredTitle: 'تسجيل الدخول مطلوب',
    signInRequiredDescription: 'سجّل الدخول إلى حسابك قبل إرسال طلب التدريس.',
    signInRequiredButton: 'تسجيل الدخول',
    submittedNotice: 'تم إرسال طلبك. ستراجعه المنصة وتتابع معك بعد المراجعة.',
    displayNameLabel: 'اسم العرض',
    displayNamePlaceholder: 'كيف تريد أن يظهر اسمك في الملف العام',
    bioLabel: 'نبذة قصيرة',
    bioPlaceholder: 'لخّص خبرتك التدريسية وخلفيتك',
    specialtiesLabel: 'التخصصات',
    specialtiesPlaceholder: 'أدخل التخصصات مفصولة بفواصل'
  },
  authSignIn: {
    ...enUiCopy.authSignIn,
    title: 'تسجيل الدخول',
    submitButton: 'تسجيل الدخول',
    successPasswordReset: 'تم تحديث كلمة المرور. سجّل الدخول بالكلمة الجديدة.'
  },
  authSignUp: {
    ...enUiCopy.authSignUp,
    title: 'إنشاء حساب',
    submitButton: 'إنشاء حساب',
    verificationNote: 'سنرسل رابط تأكيد إلى صندوق الوارد بعد إنشاء الحساب.'
  },
  authForgotPassword: {
    title: 'نسيت كلمة المرور',
    description: 'اطلب رابط إعادة تعيين كلمة المرور للعنوان البريدي المرتبط بحسابك.',
    body: 'أدخل عنوان البريد المرتبط بالحساب وسنرسل رابط إعادة تعيين كلمة المرور إذا كان الحساب موجوداً.',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    submitButton: 'إرسال رابط إعادة التعيين',
    sentTitle: 'تحقق من صندوق الوارد',
    sentBody: 'إذا كان هناك حساب نشط يطابق ذلك العنوان، فقد تم إرسال رابط إعادة التعيين.',
    backToSignIn: 'العودة إلى تسجيل الدخول',
    errorInvalidInput: 'أدخل عنوان بريد إلكتروني صالحاً.',
    errorDefault: 'تعذر إرسال رابط إعادة التعيين الآن.'
  },
  authPasswordReset: {
    title: 'إعادة تعيين كلمة المرور',
    description: 'عيّن كلمة مرور جديدة بعد اتباع رابط إعادة التعيين.',
    body: 'استخدم الرمز الموجود في بريدك الإلكتروني لاختيار كلمة مرور جديدة.',
    tokenMissingTitle: 'رمز إعادة التعيين مفقود',
    tokenMissingBody: 'افتح رابط إعادة التعيين من بريدك الإلكتروني أو اطلب رابطاً جديداً.',
    tokenInvalidTitle: 'رابط إعادة التعيين منتهي أو غير صالح',
    tokenInvalidBody: 'اطلب رابط إعادة تعيين جديداً وحاول مرة أخرى.',
    passwordLabel: 'كلمة المرور الجديدة',
    confirmPasswordLabel: 'تأكيد كلمة المرور الجديدة',
    submitButton: 'تحديث كلمة المرور',
    successTitle: 'تم تحديث كلمة المرور',
    successBody: 'تم تغيير كلمة المرور وتسجيل الخروج من الجلسات النشطة.',
    backToSignIn: 'العودة إلى تسجيل الدخول',
    errorInvalidInput: 'أدخل الرمز وكلمة مرور بطول مناسب.',
    errorPasswordMismatch: 'كلمتا المرور غير متطابقتين.',
    errorExpiredToken: 'انتهت صلاحية رابط إعادة التعيين هذا.',
    errorInvalidToken: 'رابط إعادة التعيين هذا غير صالح.',
    errorDefault: 'تعذر إعادة تعيين كلمة المرور الآن.'
  },
  authVerifyEmail: {
    title: 'تأكيد البريد الإلكتروني',
    description: 'أكّد ملكية عنوان البريد الإلكتروني المرتبط بحسابك.',
    body: 'أكّد عنوان بريدك الإلكتروني للتحقق من ملكية الحساب.',
    tokenMissingTitle: 'أكّد بريدك الإلكتروني',
    tokenMissingBody: 'أدخل عنوان بريد إلكتروني لإرسال رابط التحقق، أو افتح الرابط الموجود في بريدك الوارد.',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    submitButton: 'إرسال رابط التحقق',
    sentTitle: 'تم إرسال رابط التحقق',
    sentBody: 'إذا كان هناك حساب نشط يطابق ذلك العنوان، فقد تم إرسال رابط التحقق.',
    verifiedTitle: 'تم تأكيد البريد الإلكتروني',
    verifiedBody: 'تم تأكيد عنوان بريدك الإلكتروني.',
    invalidTokenTitle: 'رابط التحقق منتهي أو غير صالح',
    invalidTokenBody: 'اطلب رابط تحقق جديداً وحاول مرة أخرى.',
    backToSignIn: 'العودة إلى تسجيل الدخول',
    errorInvalidInput: 'أدخل عنوان بريد إلكتروني صالحاً.',
    errorDefault: 'تعذر معالجة التحقق الآن.'
  },
  notFound: {
    ...enUiCopy.notFound,
    title: 'الصفحة غير موجودة',
    returnHome: 'العودة للرئيسية'
  }
};

const uiCopyMap: Record<Locale, UiCopy> = {
  en: enUiCopy,
  ku: kuUiCopy,
  ar: arUiCopy
};

export function getUiCopy(locale: Locale): UiCopy {
  return uiCopyMap[locale] ?? uiCopyMap[defaultLocale];
}

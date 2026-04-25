import { defaultLocale, type Locale } from '@/lib/localization/locales';

export type LocaleMessages = {
  siteName: string;
  siteTagline: string;
  nav: {
    courses: string;
    instructors: string;
    applyToTeach: string;
    dashboard: string;
    signIn: string;
  };
  footer: {
    heading: string;
    about: string;
    howItWorks: string;
    pricing: string;
    faq: string;
    contact: string;
    terms: string;
    privacy: string;
    refundPolicy: string;
    instructorPolicy: string;
  };
  dashboard: {
    student: string;
    instructor: string;
    reviewer: string;
    admin: string;
    finance: string;
  };
  callToAction: {
    browseCourses: string;
    becomeInstructor: string;
  };
};

const messageMap: Record<Locale, LocaleMessages> = {
  ku: {
    siteName: 'CWT',
    siteTagline: 'ئەکادیمیای تەکنەلۆجیای پڕیمیەم بۆ کوردستان',
    nav: {
      courses: 'کۆرسەکان',
      instructors: 'مامۆستایان',
      applyToTeach: 'بۆ مامۆستا ببە',
      dashboard: 'داشبۆرد',
      signIn: 'چوونەژوورەوە'
    },
    footer: {
      heading: 'لاپەڕەکانی گشتی',
      about: 'دەربارە',
      howItWorks: 'چۆنیەتی کارکردن',
      pricing: 'نرخدانان',
      faq: 'پرسیارە باوەکان',
      contact: 'پەیوەندی',
      terms: 'مەرجەکان',
      privacy: 'تایبەتمەندییەکان',
      refundPolicy: 'سیاسەتی پارەدانەوە',
      instructorPolicy: 'سیاسەتی مامۆستایان'
    },
    dashboard: {
      student: 'داشبۆردی فێرخواز',
      instructor: 'داشبۆردی مامۆستا',
      reviewer: 'داشبۆردی پێداچوونەوە',
      admin: 'داشبۆردی ئەدمین',
      finance: 'داشبۆردی دارایی'
    },
    callToAction: {
      browseCourses: 'کۆرسەکان ببینە',
      becomeInstructor: 'ببە بە مامۆستا'
    }
  },
  ar: {
    siteName: 'CWT',
    siteTagline: 'أكاديمية تقنية فاخرة لكردستان',
    nav: {
      courses: 'الدورات',
      instructors: 'المدربون',
      applyToTeach: 'قدّم للتدريس',
      dashboard: 'لوحة التحكم',
      signIn: 'تسجيل الدخول'
    },
    footer: {
      heading: 'الصفحات العامة',
      about: 'نبذة',
      howItWorks: 'كيف يعمل',
      pricing: 'الأسعار',
      faq: 'الأسئلة الشائعة',
      contact: 'اتصل بنا',
      terms: 'الشروط',
      privacy: 'الخصوصية',
      refundPolicy: 'سياسة الاسترداد',
      instructorPolicy: 'سياسة المدربين'
    },
    dashboard: {
      student: 'لوحة الطالب',
      instructor: 'لوحة المدرب',
      reviewer: 'لوحة المراجعة',
      admin: 'لوحة الإدارة',
      finance: 'لوحة المالية'
    },
    callToAction: {
      browseCourses: 'تصفح الدورات',
      becomeInstructor: 'تقديم طلب تدريس'
    }
  },
  en: {
    siteName: 'CWT',
    siteTagline: 'A premium technology academy for Kurdistan',
    nav: {
      courses: 'Courses',
      instructors: 'Instructors',
      applyToTeach: 'Teach With Us',
      dashboard: 'Dashboard',
      signIn: 'Sign in'
    },
    footer: {
      heading: 'Public pages',
      about: 'About',
      howItWorks: 'How it works',
      pricing: 'Pricing',
      faq: 'FAQ',
      contact: 'Contact',
      terms: 'Terms',
      privacy: 'Privacy',
      refundPolicy: 'Refund policy',
      instructorPolicy: 'Instructor policy'
    },
    dashboard: {
      student: 'Student dashboard',
      instructor: 'Instructor dashboard',
      reviewer: 'Reviewer dashboard',
      admin: 'Admin dashboard',
      finance: 'Finance dashboard'
    },
    callToAction: {
      browseCourses: 'Browse courses',
      becomeInstructor: 'Apply to teach'
    }
  }
};

export function getMessages(locale: Locale): LocaleMessages {
  return messageMap[locale] ?? messageMap[defaultLocale];
}

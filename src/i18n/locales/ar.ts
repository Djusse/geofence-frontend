import type { Messages } from "./fr";

/** Arabic — RTL locale (partial coverage, falls back visually via dir=rtl) */
export const ar: Messages = {
  common: {
    loading: "جاري التحميل…",
    save: "حفظ",
    cancel: "إلغاء",
    confirm: "تأكيد",
    delete: "حذف",
    retry: "إعادة المحاولة",
    close: "إغلاق",
    back: "رجوع",
    error: "خطأ",
    success: "نجاح",
    offline: "وضع عدم الاتصال — قد تكون بعض البيانات قديمة.",
  },
  nav: {
    dashboard: "لوحة التحكم",
    objects: "كائناتي",
    alerts: "تنبيهاتي",
    profile: "ملفي",
    logout: "تسجيل الخروج",
  },
  errors: {
    generic: "حدث خطأ غير متوقع.",
    network: "مشكلة في الاتصال. تحقق من الشبكة وحاول مرة أخرى.",
    unauthorized: "انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.",
    forbidden: "ليس لديك إذن لتنفيذ هذا الإجراء.",
    notFound: "المورد المطلوب غير موجود.",
    rateLimit: "طلبات كثيرة جداً. يرجى الانتظار.",
    boundaryTitle: "حدث خطأ",
    boundaryDescription:
      "واجه التطبيق مشكلة. يمكنك إعادة المحاولة أو العودة إلى الصفحة الرئيسية.",
  },
  confirm: {
    title: "تأكيد الإجراء",
    destructiveTitle: "إجراء لا رجعة فيه",
    deleteMessage: "هذا الإجراء نهائي. هل تريد المتابعة؟",
  },
  locale: {
    language: "اللغة",
    french: "Français",
    english: "English",
    arabic: "العربية",
  },
  education: {
    helpCenter: "مركز المساعدة",
    restartTour: "إعادة الجولة التعليمية",
    documentation: "وثائق API",
    faq: "الأسئلة الشائعة",
  },
  browser: {
    unsupported:
      "متصفحك غير مدعوم بالكامل. حدّث Chrome أو Firefox أو Safari أو Edge.",
  },
};

import type { Messages } from "./fr";

export type { Messages };

export const en: Messages = {
  common: {
    loading: "Loading…",
    save: "Save",
    cancel: "Cancel",
    confirm: "Confirm",
    delete: "Delete",
    retry: "Retry",
    close: "Close",
    back: "Back",
    error: "Error",
    success: "Success",
    offline: "Offline mode — some data may be outdated.",
  },
  nav: {
    dashboard: "Dashboard",
    objects: "My objects",
    alerts: "My alerts",
    profile: "My profile",
    logout: "Log out",
  },
  errors: {
    generic: "An unexpected error occurred.",
    network: "Connection problem. Check your network and try again.",
    unauthorized: "Your session has expired. Please sign in again.",
    forbidden: "You don't have permission to perform this action.",
    notFound: "The requested resource was not found.",
    rateLimit: "Too many requests. Please wait a moment.",
    boundaryTitle: "Something went wrong",
    boundaryDescription:
      "The application encountered a problem. You can retry or return to the home page.",
  },
  confirm: {
    title: "Confirm action",
    destructiveTitle: "Irreversible action",
    deleteMessage: "This action is permanent. Do you want to continue?",
  },
  locale: {
    language: "Language",
    french: "Français",
    english: "English",
    arabic: "العربية",
  },
  education: {
    helpCenter: "Help center",
    restartTour: "Restart tutorial",
    documentation: "API documentation",
    faq: "FAQ",
  },
  browser: {
    unsupported:
      "Your browser is not fully supported. Update Chrome, Firefox, Safari or Edge for the best experience.",
  },
};

export interface Messages {
  common: {
    loading: string;
    save: string;
    cancel: string;
    confirm: string;
    delete: string;
    retry: string;
    close: string;
    back: string;
    error: string;
    success: string;
    offline: string;
  };
  nav: {
    dashboard: string;
    objects: string;
    alerts: string;
    profile: string;
    logout: string;
  };
  errors: {
    generic: string;
    network: string;
    unauthorized: string;
    forbidden: string;
    notFound: string;
    rateLimit: string;
    boundaryTitle: string;
    boundaryDescription: string;
  };
  confirm: {
    title: string;
    destructiveTitle: string;
    deleteMessage: string;
  };
  locale: {
    language: string;
    french: string;
    english: string;
    arabic: string;
  };
  education: {
    helpCenter: string;
    restartTour: string;
    documentation: string;
    faq: string;
  };
  browser: {
    unsupported: string;
  };
}

export const fr: Messages = {
  common: {
    loading: "Chargement…",
    save: "Enregistrer",
    cancel: "Annuler",
    confirm: "Confirmer",
    delete: "Supprimer",
    retry: "Réessayer",
    close: "Fermer",
    back: "Retour",
    error: "Erreur",
    success: "Succès",
    offline: "Mode hors ligne — certaines données peuvent être obsolètes.",
  },
  nav: {
    dashboard: "Tableau de bord",
    objects: "Mes objets",
    alerts: "Mes alertes",
    profile: "Mon profil",
    logout: "Déconnexion",
  },
  errors: {
    generic: "Une erreur inattendue s'est produite.",
    network: "Problème de connexion. Vérifiez votre réseau et réessayez.",
    unauthorized: "Votre session a expiré. Veuillez vous reconnecter.",
    forbidden: "Vous n'avez pas la permission d'effectuer cette action.",
    notFound: "La ressource demandée est introuvable.",
    rateLimit: "Trop de requêtes. Veuillez patienter quelques instants.",
    boundaryTitle: "Une erreur est survenue",
    boundaryDescription:
      "L'application a rencontré un problème. Vous pouvez réessayer ou retourner à l'accueil.",
  },
  confirm: {
    title: "Confirmer l'action",
    destructiveTitle: "Action irréversible",
    deleteMessage: "Cette action est définitive. Souhaitez-vous continuer ?",
  },
  locale: {
    language: "Langue",
    french: "Français",
    english: "English",
    arabic: "العربية",
  },
  education: {
    helpCenter: "Centre d'aide",
    restartTour: "Relancer le tutoriel",
    documentation: "Documentation API",
    faq: "FAQ",
  },
  browser: {
    unsupported:
      "Votre navigateur n'est pas entièrement supporté. Mettez à jour Chrome, Firefox, Safari ou Edge pour une meilleure expérience.",
  },
};

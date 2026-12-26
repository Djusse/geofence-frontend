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
    description: string;
    french: string;
    english: string;
  };
  education: {
    helpCenter: string;
    helpCenterDesc: string;
    tutorialInProgress: string;
    objectsGuide: string;
    restartTour: string;
    documentation: string;
    faq: string;
  };
  browser: {
    unsupported: string;
  };
  auth: {
    login: {
      title: string;
      subtitle: string;
      email: string;
      emailPlaceholder: string;
      password: string;
      forgotPassword: string;
      showPassword: string;
      hidePassword: string;
      submit: string;
      submitting: string;
      noAccount: string;
      createAccount: string;
      invalidCredentials: string;
      emailRequired: string;
      emailInvalid: string;
      passwordRequired: string;
      passwordMinLength: string;
      emailNotVerified: string;
      resendVerification: string;
      resendVerificationSending: string;
      resendVerificationSuccess: string;
      resendVerificationError: string;
      testAccountsTitle: string;
      testAccountsDescription: string;
      testLoginLoading: string;
      testLoginAs: (label: string) => string;
      testAccounts: Record<
        "particulier" | "plateforme" | "superadmin",
        { label: string; description: string }
      >;
    };
    resetPassword: {
      title: string;
      description: string;
      email: string;
      emailPlaceholder: string;
      submit: string;
      submitting: string;
      backToLogin: string;
      globalError: string;
      emailRequired: string;
      emailInvalid: string;
      sentTitle: string;
      sentDescription: (email: string) => string;
      sentSpamHint: string;
    };
    register: {
      title: string;
      steps: { type: string; plan: string; info: string; email: string };
      stepProgressAria: string;
      accountType: {
        subtitle: string;
        particulier: { title: string; subtitle: string; bullets: string[] };
        plateforme: { title: string; subtitle: string; bullets: string[] };
        hint: string;
      };
      planStep: { title: string; subtitle: string };
      infoStep: { personalTitle: string; platformTitle: string };
      verifyStep: { title: string };
      fields: {
        firstName: string;
        lastName: string;
        email: string;
        emailPlaceholder: string;
        adminEmailPlaceholder: string;
        password: string;
        confirmPassword: string;
        platformName: string;
        platformNamePlaceholder: string;
        sector: string;
        selectSector: string;
        adminFirstName: string;
        adminLastName: string;
      };
      sectors: Record<
        | "agriculture"
        | "btp"
        | "commerce"
        | "energie"
        | "industrie"
        | "logistique"
        | "sante"
        | "services"
        | "technologie"
        | "autre",
        string
      >;
      cgu: { prefix: string; link: string };
      buttons: {
        next: string;
        back: string;
        create: string;
        submitting: string;
        resend: string;
        resending: string;
      };
      success: {
        title: string;
        emailSent: (email: string) => string;
        activateHint: string;
        spamHint: string;
        resendSuccess: string;
        resendFailed: string;
      };
      footer: {
        hasAccount: string;
        login: string;
        verificationPage: string;
        goToLogin: string;
      };
      errors: {
        accountTypeRequired: string;
        planRequired: string;
        firstNameRequired: string;
        lastNameRequired: string;
        emailRequired: string;
        emailInvalid: string;
        passwordRequired: string;
        passwordMinLength: string;
        passwordUppercase: string;
        passwordDigit: string;
        confirmRequired: string;
        confirmMismatch: string;
        cguRequired: string;
        platformNameRequired: string;
        sectorRequired: string;
        global: string;
      };
      showPassword: string;
      hidePassword: string;
    };
    emailVerification: {
      verified: string;
      failed: string;
      loading: string;
      pending: string;
      pendingDesc: string;
      resendHint: string;
      email: string;
      emailPlaceholder: string;
      resend: string;
      resending: string;
      goToLogin: string;
      emailRequired: string;
      emailInvalid: string;
      verifySuccess: string;
      verifyFailed: string;
      resendSuccess: string;
      resendFailed: string;
    };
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
    description: "Interface et formatage des dates/nombres selon votre langue.",
    french: "Français",
    english: "English",
  },
  education: {
    helpCenter: "Centre d'aide",
    helpCenterDesc: "Ressources pour prendre en main Yowfencer rapidement.",
    tutorialInProgress: "Tutoriel en cours — continuez depuis le tableau de bord.",
    objectsGuide: "Guide des objets",
    restartTour: "Relancer le tutoriel",
    documentation: "Documentation API",
    faq: "FAQ",
  },
  browser: {
    unsupported:
      "Votre navigateur n'est pas entièrement supporté. Mettez à jour Chrome, Firefox, Safari ou Edge pour une meilleure expérience.",
  },
  auth: {
    login: {
      title: "Connexion",
      subtitle: "Accédez à votre espace de surveillance",
      email: "Adresse e-mail",
      emailPlaceholder: "vous@exemple.com",
      password: "Mot de passe",
      forgotPassword: "Mot de passe oublié ?",
      showPassword: "Afficher le mot de passe",
      hidePassword: "Masquer le mot de passe",
      submit: "Se connecter",
      submitting: "Connexion en cours…",
      noAccount: "Pas encore de compte ?",
      createAccount: "Créer un compte",
      invalidCredentials: "Identifiants incorrects. Veuillez réessayer.",
      emailRequired: "L'adresse e-mail est requise.",
      emailInvalid: "Veuillez saisir une adresse e-mail valide.",
      passwordRequired: "Le mot de passe est requis.",
      passwordMinLength: "Le mot de passe doit contenir au moins 6 caractères.",
      emailNotVerified: "Votre adresse e-mail n'a pas encore été vérifiée.",
      resendVerification: "Renvoyer l'e-mail de vérification",
      resendVerificationSending: "Envoi en cours…",
      resendVerificationSuccess: "E-mail de vérification renvoyé. Vérifiez votre boîte de réception.",
      resendVerificationError: "Impossible d'envoyer l'e-mail. Réessayez dans quelques instants.",
      testAccountsTitle: "Comptes de test (sans backend)",
      testAccountsDescription:
        "Utilisez ces identifiants pour explorer les interfaces particulier, plateforme et super admin.",
      testLoginLoading: "Connexion…",
      testLoginAs: (label) => `Se connecter en ${label.toLowerCase()}`,
      testAccounts: {
        particulier: {
          label: "Particulier",
          description: "Objets, alertes, abonnement et profil",
        },
        plateforme: {
          label: "Plateforme",
          description: "Templates, webhook, clés API et statistiques",
        },
        superadmin: {
          label: "Super Admin",
          description: "Gestion globale, plateformes, plans et statistiques",
        },
      },
    },
    resetPassword: {
      title: "Mot de passe oublié ?",
      description:
        "Saisissez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.",
      email: "Adresse e-mail",
      emailPlaceholder: "vous@exemple.com",
      submit: "Envoyer le lien",
      submitting: "Envoi en cours…",
      backToLogin: "Retour à la connexion",
      globalError: "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
      emailRequired: "L'adresse e-mail est requise.",
      emailInvalid: "Veuillez saisir une adresse e-mail valide.",
      sentTitle: "E-mail envoyé",
      sentDescription: (email) =>
        `Si un compte est associé à ${email}, vous recevrez un lien de réinitialisation dans quelques minutes.`,
      sentSpamHint:
        "Pensez à vérifier votre dossier spam si vous ne trouvez pas l'e-mail.",
    },
    register: {
      title: "Créer un compte",
      steps: { type: "Type", plan: "Plan", info: "Infos", email: "E-mail" },
      stepProgressAria: "Progression de l'inscription",
      accountType: {
        subtitle: "Choisissez le type de compte qui correspond à votre usage.",
        particulier: {
          title: "Particulier",
          subtitle: "Usage personnel, monitoring direct",
          bullets: [
            "Objets libres sans template",
            "Alertes par e-mail",
            "Configuration autonome",
          ],
        },
        plateforme: {
          title: "Plateforme",
          subtitle: "Entreprise, équipe, intégration API",
          bullets: [
            "Templates d'objets standardisés",
            "Webhooks et clés API org.",
            "Statistiques multi-utilisateurs",
          ],
        },
        hint:
          "Vous hésitez ? Les particuliers créent des objets librement ; les plateformes standardisent le monitoring via des templates.",
      },
      planStep: {
        title: "Choisir un plan",
        subtitle: "Sélectionnez le type de compte",
      },
      infoStep: {
        personalTitle: "Informations personnelles",
        platformTitle: "Informations de la plateforme",
      },
      verifyStep: { title: "Vérifiez votre e-mail" },
      fields: {
        firstName: "Prénom",
        lastName: "Nom",
        email: "Adresse e-mail",
        emailPlaceholder: "vous@exemple.com",
        adminEmailPlaceholder: "admin@acme.com",
        password: "Mot de passe",
        confirmPassword: "Confirmer le mot de passe",
        platformName: "Nom de la plateforme",
        platformNamePlaceholder: "Acme SAS",
        sector: "Secteur d'activité",
        selectSector: "Sélectionner un secteur…",
        adminFirstName: "Prénom (admin)",
        adminLastName: "Nom (admin)",
      },
      sectors: {
        agriculture: "Agriculture",
        btp: "BTP / Construction",
        commerce: "Commerce & Distribution",
        energie: "Énergie & Utilities",
        industrie: "Industrie & Manufacture",
        logistique: "Logistique & Transport",
        sante: "Santé",
        services: "Services",
        technologie: "Technologie",
        autre: "Autre",
      },
      cgu: {
        prefix: "J'accepte les",
        link: "Conditions Générales d'Utilisation",
      },
      buttons: {
        next: "Suivant",
        back: "Retour",
        create: "Créer le compte",
        submitting: "Inscription…",
        resend: "Renvoyer l'e-mail de vérification",
        resending: "Envoi…",
      },
      success: {
        title: "Compte créé avec succès !",
        emailSent: (email) =>
          `Un e-mail de vérification a été envoyé à ${email}.`,
        activateHint:
          "Cliquez sur le lien dans l'e-mail pour activer votre compte avant de vous connecter.",
        spamHint: "Vous ne trouvez pas l'e-mail ? Vérifiez votre dossier spam.",
        resendSuccess: "E-mail renvoyé avec succès.",
        resendFailed: "Échec de l'envoi.",
      },
      footer: {
        hasAccount: "Déjà un compte ?",
        login: "Se connecter",
        verificationPage: "Page de vérification",
        goToLogin: "Aller à la connexion",
      },
      errors: {
        accountTypeRequired: "Veuillez sélectionner un type de compte.",
        planRequired: "Veuillez sélectionner un plan d'abonnement.",
        firstNameRequired: "Le prénom est requis.",
        lastNameRequired: "Le nom est requis.",
        emailRequired: "L'adresse e-mail est requise.",
        emailInvalid: "Veuillez saisir une adresse e-mail valide.",
        passwordRequired: "Le mot de passe est requis.",
        passwordMinLength: "Le mot de passe doit contenir au moins 8 caractères.",
        passwordUppercase: "Le mot de passe doit contenir au moins une majuscule.",
        passwordDigit: "Le mot de passe doit contenir au moins un chiffre.",
        confirmRequired: "La confirmation du mot de passe est requise.",
        confirmMismatch: "Les mots de passe ne correspondent pas.",
        cguRequired: "Vous devez accepter les CGU pour continuer.",
        platformNameRequired: "Le nom de la plateforme est requis.",
        sectorRequired: "Veuillez sélectionner un secteur.",
        global: "Une erreur est survenue lors de l'inscription.",
      },
      showPassword: "Afficher le mot de passe",
      hidePassword: "Masquer le mot de passe",
    },
    emailVerification: {
      verified: "E-mail vérifié",
      failed: "Vérification échouée",
      loading: "Vérification en cours…",
      pending: "Vérifiez votre e-mail",
      pendingDesc:
        "Consultez votre boîte de réception et cliquez sur le lien de confirmation.",
      resendHint:
        "Vous n'avez pas reçu l'e-mail ? Saisissez votre adresse pour en recevoir un nouveau.",
      email: "Adresse e-mail",
      emailPlaceholder: "vous@exemple.com",
      resend: "Renvoyer l'e-mail de vérification",
      resending: "Envoi…",
      goToLogin: "Aller à la connexion",
      emailRequired: "L'adresse e-mail est requise.",
      emailInvalid: "Adresse e-mail invalide.",
      verifySuccess: "Votre adresse e-mail a été vérifiée avec succès.",
      verifyFailed:
        "Le lien de vérification est invalide ou a expiré. Demandez un nouvel e-mail.",
      resendSuccess: "Un nouvel e-mail de vérification a été envoyé.",
      resendFailed: "Impossible d'envoyer l'e-mail. Réessayez plus tard.",
    },
  },
};

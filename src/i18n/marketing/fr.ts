import type { MarketingContent } from "./types";

export const marketingFr: MarketingContent = {
  nav: {
    features: "Fonctionnalités",
    pricing: "Tarifs",
    apiDocs: "Docs API",
    faq: "FAQ",
    login: "Connexion",
  },
  header: {
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    navMenu: "Menu de navigation",
  },
  footer: {
    tagline:
      "Monitoring intelligent pour objets connectés — alertes, cartes et API en temps réel.",
    product: "Produit",
    account: "Compte",
    contact: "Contact",
    register: "Inscription",
    login: "Connexion",
    dashboard: "Tableau de bord",
    terms: "CGU",
    privacy: "Confidentialité",
    copyright: "Tous droits réservés.",
  },
  hero: {
    badge: "La surveillance connectée, enfin simple",
    monitor: "Surveillez",
    any: "N'importe quel",
    realtime: "en temps réel",
    spacerWord: "paramètre",
    rotatingWords: ["objet", "paramètre", "endroit"],
    subtitle:
      "Regroupez vos capteurs et équipements au même endroit, suivez ce qui compte vraiment et recevez une alerte dès qu'il y a un changement important — sans configuration compliquée.",
    instantUpdates: "Mises à jour instantanées",
    securedData: "Données protégées",
    emailAlerts: "Alertes par e-mail",
    ctaStart: "Commencer gratuitement",
    ctaHowItWorks: "Voir comment ça marche",
    usedByTeams: "Utilisé par des équipes dans",
  },
  howItWorks: {
    title: "Comment ça fonctionne",
    subtitle: "De la création d'objet à la première alerte en quatre étapes simples.",
    steps: [
      {
        numero: 1,
        titre: "Créez vos objets",
        description:
          "Définissez ce que vous souhaitez surveiller : véhicules, capteurs, équipements ou actifs mobiles.",
      },
      {
        numero: 2,
        titre: "Configurez les paramètres",
        description:
          "Ajoutez des paramètres numériques, géospatiaux ou texte avec des règles d'alerte personnalisées.",
      },
      {
        numero: 3,
        titre: "Connectez vos dispositifs",
        description:
          "Envoyez les mesures via l'API REST avec votre clé dispositif — intégration en quelques minutes.",
      },
      {
        numero: 4,
        titre: "Surveillez en temps réel",
        description:
          "Visualisez les données, recevez des alertes et analysez l'historique depuis votre tableau de bord.",
      },
    ],
  },
  features: {
    badge: "Fonctionnalités",
    title: "Fonctionnalités clés",
    description:
      "Tout ce dont vous avez besoin pour monitorer, alerter et intégrer vos objets connectés.",
    items: [
      {
        id: "monitoring",
        titre: "Monitoring temps réel",
        description:
          "Graphiques interactifs et cartes mises à jour automatiquement pour suivre l'état de vos objets.",
      },
      {
        id: "alerts",
        titre: "Alertes intelligentes",
        description:
          "Seuils, zones géographiques et détection de tendances — notifications e-mail ou webhook.",
      },
      {
        id: "geolocation",
        titre: "Géolocalisation avancée",
        description:
          "Zones circulaires ou polygonales, trajets prédéfinis et calcul d'ETA sur carte interactive.",
      },
      {
        id: "multi-objects",
        titre: "Gestion multi-objets",
        description:
          "Créez et organisez autant d'objets que votre plan le permet, avec historique complet.",
      },
      {
        id: "api",
        titre: "Intégration API",
        description:
          "API REST documentée, clés dispositif et webhooks plateforme pour vos systèmes existants.",
      },
      {
        id: "security",
        titre: "Sécurité & conformité",
        description:
          "Authentification JWT, chiffrement HTTPS et contrôle d'accès par rôle (particulier, org., admin).",
      },
    ],
  },
  parameterTypes: {
    badge: "Flexibilité IoT",
    title: "Trois types de paramètres",
    description:
      "Numérique, géospatial ou chaîne — configurez les règles adaptées à chaque mesure.",
    dataTypeLabel: "Type de Donnée",
    examplesLabel: "Exemples de mesures",
    capabilitiesLabel: "Capacités intégrées",
    tabs: [
      {
        id: "numerique",
        label: "Numérique",
        titre: "Température, niveau, vitesse…",
        description:
          "Surveillez des valeurs continues avec seuils simples, plages dynamiques ou détection de tendance.",
        exemples: [
          { id: "engine-temp", label: "Température moteur (°C)" },
          { id: "fuel-level", label: "Niveau de carburant (%)" },
          { id: "pressure", label: "Pression (bar)" },
        ],
        capacites: [
          "Seuils min / max avec sévérité",
          "Plages horaires dynamiques",
          "Détection de variation en %",
          "Graphiques avec zones colorées",
        ],
      },
      {
        id: "geospatial",
        label: "Géospatial",
        titre: "Position, zones, trajets",
        description:
          "Suivez la position GPS de vos actifs et définissez des règles d'entrée/sortie de zone ou d'écart de trajet.",
        exemples: [
          { id: "vehicle-pos", label: "Position véhicule" },
          { id: "warehouse-fence", label: "Géofencing entrepôt" },
          { id: "delivery-route", label: "Itinéraire de livraison" },
        ],
        capacites: [
          "Zones cercle et polygone (PostGIS)",
          "Trajets prédéfinis avec tolérance",
          "Historique de positions sur carte",
          "Calcul d'ETA à la demande",
        ],
      },
      {
        id: "string",
        label: "Chaîne",
        titre: "Statuts et états discrets",
        description:
          "Définissez les valeurs autorisées et déclenchez des alertes sur des changements d'état spécifiques.",
        exemples: [
          { id: "machine-state", label: "État machine (marche/arrêt)" },
          { id: "operating-mode", label: "Mode opératoire" },
          { id: "fault-code", label: "Code défaut" },
        ],
        capacites: [
          "Liste de valeurs autorisées",
          "Alertes sur valeurs ciblées",
          "Timeline et fréquence",
          "Corrélation multi-paramètres",
        ],
      },
    ],
  },
  useCases: {
    badge: "Cas d'usage",
    title: "Cas d'usage par secteur",
    description: "Geofence s'adapte à de nombreux domaines — de la logistique à l'industrie.",
    sectorLabel: (index) => `Secteur ${String(index + 1).padStart(2, "0")}`,
    parametersBadge: (params) => `Paramètres : ${params}`,
    items: [
      {
        id: "transport",
        image: "/transport.png",
        imageWidth: 960,
        imageHeight: 640,
        imageVariant: "dark",
        titre: "Transport & logistique",
        description:
          "Suivez votre flotte en temps réel, recevez des alertes de déviation de trajet et optimisez les livraisons.",
        points: [
          "Alerte immédiate en cas de sortie de zone ou d'arrêt prolongé",
          "Historique complet des trajets et des températures cargo",
          "Réduction des coûts grâce à l'optimisation des tournées",
        ],
        parametres: "Position GPS, vitesse, température cargo",
        imageSide: "left",
      },
      {
        id: "agriculture",
        image: "/plante1.png",
        imageWidth: 645,
        imageHeight: 645,
        imageVariant: "dark",
        titre: "Agriculture",
        description:
          "Surveillez l'humidité des sols, la température des serres et l'état de vos équipements agricoles.",
        points: [
          "Déclenchement automatique des alertes avant que les cultures soient affectées",
          "Suivi des niveaux de réservoir et consommation d'eau en temps réel",
          "Rapports périodiques par parcelle pour affiner les pratiques",
        ],
        parametres: "Humidité, température, niveau réservoir",
        imageSide: "right",
      },
      {
        id: "industry",
        image: "/industrie1.png",
        imageWidth: 640,
        imageHeight: 430,
        imageVariant: "dark",
        titre: "Industrie",
        description:
          "Anticipez les pannes machines grâce aux seuils de vibration, température et pression en continu.",
        points: [
          "Maintenance prédictive : intervenez avant la panne, pas après",
          "Conformité automatique aux seuils réglementaires de sécurité",
          "Tableaux de bord par atelier pour vos équipes terrain",
        ],
        parametres: "Vibration, pression, statut machine",
        imageSide: "left",
      },
      {
        id: "security",
        image: "/securite.png",
        imageWidth: 417,
        imageHeight: 285,
        imageVariant: "photo",
        titre: "Sécurité",
        description:
          "Définissez des zones interdites et soyez alerté immédiatement en cas d'intrusion ou de sortie non autorisée.",
        points: [
          "Notification push en moins de 5 secondes après détection",
          "Zones personnalisables par périmètre, horaire ou type d'accès",
          "Historique complet des mouvements et des accès pour audit",
        ],
        parametres: "Position, état porte, détection mouvement",
        imageSide: "right",
      },
    ],
  },
  audiences: {
    badge: "Nos offres",
    title: "Pour qui est Geofence ?",
    description: "Que vous soyez indépendant ou entreprise, choisissez le modèle qui vous convient.",
    particulier: {
      titre: "Particuliers & indépendants",
      sousTitre: "Démarrez rapidement, sans complexité",
      points: [
        "Création libre d'objets sans template",
        "Alertes par e-mail",
        "Tableau de bord personnel",
        "Plans accessibles dès 9,99 €/mois",
        "Idéal pour flottes légères ou projets IoT",
      ],
      cta: { label: "Créer un compte particulier", href: "/register" },
    },
    entreprise: {
      titre: "Entreprises & développeurs",
      sousTitre: "Standardisez et intégrez à grande échelle",
      points: [
        "Templates d'objets pour vos équipes",
        "Webhooks et clés API plateforme",
        "Statistiques multi-utilisateurs",
        "Plans entreprise avec limites étendues",
        "Idéal pour intégrateurs et DSI",
      ],
      cta: { label: "Créer un compte plateforme", href: "/register" },
    },
  },
  pricing: {
    badge: "Tarifs",
    titleCompact: "Tarifs transparents",
    titleFull: "Choisissez votre plan",
    description:
      "Des formules adaptées aux particuliers comme aux plateformes. Changez de plan à tout moment.",
    tabParticulier: "Particuliers",
    tabPlateforme: "Plateformes",
    recommended: "Recommandé",
    free: "Gratuit",
    perMonth: "/mois",
    unlimitedObjects: "Objets illimités",
    maxObjects: (n) => `${n} objets max`,
    unlimitedParams: "Paramètres illimités",
    maxParams: (n) => `${n} paramètres / objet`,
    unlimitedUsers: "Utilisateurs illimités",
    maxUsers: (n) => `${n} utilisateurs max`,
    unlimitedHistory: "Historique illimité",
    historyDays: (n) => `Historique ${n} jours`,
    ctaFree: "Commencer gratuitement",
    ctaChoose: (plan) => `Choisir ${plan}`,
    compareLink: "Comparer les plans en détail →",
  },
  testimonials: {
    title: "Ce que disent nos utilisateurs",
    ratingLabel: (note) => `Note : ${note} sur 5`,
    prev: "Témoignage précédent",
    next: "Témoignage suivant",
    tabLabel: (i) => `Témoignage ${i + 1}`,
    items: [
      {
        id: "1",
        nom: "Marie Dupont",
        role: "Responsable logistique",
        entreprise: "TransEuro",
        note: 5,
        texte:
          "Geofence nous a permis de réduire de 30 % les alertes tardives sur notre flotte. L'interface est claire et l'intégration API rapide.",
      },
      {
        id: "2",
        nom: "Karim Benali",
        role: "CTO",
        entreprise: "AgriSense",
        note: 5,
        texte:
          "Les zones géographiques et les webhooks plateforme ont transformé notre supervision des serres connectées.",
      },
      {
        id: "3",
        nom: "Sophie Martin",
        role: "Indépendante",
        entreprise: "Projet perso IoT",
        note: 4,
        texte:
          "En tant que particulière, j'ai configuré mes capteurs en une après-midi. Les graphiques temps réel sont excellents.",
      },
      {
        id: "4",
        nom: "Thomas Leroy",
        role: "Directeur technique",
        entreprise: "InduTrack",
        note: 5,
        texte:
          "La documentation API est complète. Nous avons intégré 200 capteurs industriels en moins d'une semaine.",
      },
    ],
  },
  faq: {
    badge: "FAQ",
    title: "Questions fréquentes",
    description: "Tout ce que vous devez savoir avant de démarrer avec Geofence.",
    items: [
      {
        question: "Qu'est-ce que Geofence ?",
        reponse:
          "Geofence est une plateforme de monitoring intelligent qui permet de suivre des objets physiques (véhicules, machines, capteurs) en temps réel, de configurer des règles d'alerte et de recevoir des notifications.",
      },
      {
        question: "Ai-je besoin de matériel spécifique ?",
        reponse:
          "Non. Tout dispositif capable d'envoyer des mesures via HTTP (capteur IoT, gateway, script) peut être connecté à Geofence grâce à notre API REST.",
      },
      {
        question: "Quelle est la différence entre compte particulier et plateforme ?",
        reponse:
          "Les particuliers créent des objets librement. Les plateformes disposent de templates standardisés, de webhooks, de clés API dédiées et de statistiques agrégées pour leurs équipes.",
      },
      {
        question: "Comment fonctionnent les alertes ?",
        reponse:
          "Vous définissez des règles par paramètre (seuils numériques, zones géographiques, valeurs texte). Lorsqu'une mesure déclenche une règle, une alerte est créée et notifiée par e-mail (particulier) ou webhook (plateforme).",
      },
      {
        question: "Puis-je exporter mes données ?",
        reponse:
          "Oui. L'historique des mesures peut être exporté en CSV ou JSON depuis l'interface. Les rapports planifiés sont disponibles sur les plans Pro et Entreprise.",
      },
      {
        question: "Quels navigateurs sont supportés ?",
        reponse:
          "Geofence supporte les dernières versions de Chrome, Firefox, Safari et Edge. L'interface est responsive et optimisée pour mobile.",
      },
      {
        question: "Comment contacter le support ?",
        reponse:
          "Les utilisateurs Pro et Entreprise bénéficient d'un support prioritaire par e-mail. La documentation API et la FAQ couvrent la majorité des cas d'usage courants.",
      },
    ],
  },
  finalCta: {
    title: "Prêt à surveiller vos objets intelligemment ?",
    description:
      "Créez votre compte en quelques minutes. Aucune carte bancaire requise pour découvrir la plateforme.",
    dashboardAlt: "Aperçu du tableau de bord Geofence",
    ctaRegister: "Créer un compte gratuit",
    ctaPricing: "Voir les tarifs",
  },
  partnerLogos: ["TransEuro", "AgriSense", "InduTrack", "LogiFresh", "SecureIoT"],
  pages: {
    pricing: {
      title: "Tarifs",
      description:
        "Choisissez la formule adaptée à votre usage. Tous les plans incluent le monitoring temps réel et les alertes.",
    },
    features: {
      title: "Fonctionnalités",
      description:
        "Une plateforme complète pour monitorer, alerter et intégrer vos objets connectés — du capteur isolé à la flotte d'entreprise.",
      cta: "Essayer gratuitement",
    },
    api: {
      title: "Documentation API",
      description:
        "Intégrez Geofence à vos dispositifs et applications. Authentification JWT ou clé API dispositif, format JSON, webhooks pour les alertes plateforme.",
      navLabel: "Sections de la documentation",
      badge: "API REST v1",
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "authentification", titre: "Authentification" },
        { id: "mesures", titre: "Envoyer une mesure" },
        { id: "objets", titre: "Objets" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Codes d'erreur" },
      ],
      introduction: {
        title: "Introduction",
        body: "L'API Geofence expose des endpoints REST sous https://api.geofence.io/v1. Toutes les requêtes utilisent JSON et HTTPS. Les réponses paginées incluent les champs total, page et items.",
      },
      auth: {
        title: "Authentification",
        jwt: "JWT (utilisateurs) — Obtenez un token via POST /auth/login et passez-le dans l'en-tête Authorization: Bearer TOKEN.",
        deviceKey:
          "Clé API dispositif — Chaque dispositif possède une clé dédiée pour envoyer des mesures sans session utilisateur.",
      },
      measurements: {
        title: "Envoyer une mesure",
        description:
          "POST /v1/measurements — Corps JSON avec parameterId, value et timestamp ISO 8601.",
      },
      objects: {
        title: "Objets",
        description:
          "GET /v1/objects — Liste paginée · POST /v1/objects — Créer un objet · GET /v1/objects/:id — Détail",
      },
      webhooks: {
        title: "Webhooks",
        description:
          "Les plateformes configurent une URL webhook pour recevoir les alertes en POST. Chaque payload est signé avec HMAC-SHA256 via l'en-tête X-Geofence-Signature. En cas d'échec, 2 nouvelles tentatives sont effectuées avant notification admin.",
      },
      errors: {
        title: "Codes d'erreur",
        codeColumn: "Code",
        meaningColumn: "Signification",
        rows: [
          { code: "400", meaning: "Requête invalide — vérifiez le corps JSON" },
          { code: "401", meaning: "Non authentifié — token ou clé API manquant" },
          { code: "403", meaning: "Accès refusé — permissions insuffisantes" },
          { code: "404", meaning: "Ressource introuvable" },
          { code: "429", meaning: "Limite de débit dépassée" },
          { code: "500", meaning: "Erreur serveur — réessayez plus tard" },
        ],
      },
    },
  },
};

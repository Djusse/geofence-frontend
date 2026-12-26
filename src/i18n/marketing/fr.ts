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
    title: ["Sachez tout de suite", "quand quelque chose", "ne va pas"],
    subtitle:
      "Yowfencer surveille vos véhicules, machines et capteurs en temps réel, et vous alerte dès qu'un seuil est dépassé ou qu'une zone est franchie.",
    instantUpdates: "Mises à jour instantanées",
    securedData: "Données protégées",
    emailAlerts: "Alertes par e-mail",
    ctaStart: "Commencer gratuitement",
    ctaHowItWorks: "Voir comment ça marche",
    reassurance: "Plan gratuit, sans carte bancaire",
    usedByTeams: "Utilisé par des équipes dans",
    demo: {
      ariaLabel:
        "Démonstration : un camion quitte sa zone, une chambre froide dépasse 8 °C, une pompe s'arrête. À chaque fois, une alerte est créée puis envoyée.",
      object: "Camion B-480",
      inside: "Dans la zone Dépôt",
      outside: "Hors de la zone Dépôt",
      cold: { name: "Chambre froide" },
      pump: { name: "Pompe 2", running: "En marche", stopped: "À l'arrêt" },
      alerts: {
        truck: {
          title: "Camion B-480 a quitté la zone Dépôt",
          steps: ["Zone franchie", "Alerte créée", "E-mail envoyé"],
        },
        cold: {
          title: "Chambre froide : plus de 8 °C",
          steps: ["Seuil dépassé", "Alerte créée", "Webhook envoyé"],
        },
        pump: {
          title: "Pompe 2 s'est arrêtée",
          steps: ["État anormal", "Alerte créée", "E-mail envoyé"],
        },
      },
    },
  },
  howItWorks: {
    title: "Comment ça fonctionne",
    subtitle: "De la création de vos objets à leur supervision en trois étapes simples.",
    steps: [
      {
        numero: 1,
        titre: "Créer",
        description:
          "Déclarez vos actifs en quelques secondes : capteurs IoT, véhicules, machines ou équipements à superviser.",
      },
      {
        numero: 2,
        titre: "Configurer",
        description:
          "Définissez vos paramètres (numériques, géospatiaux ou textuels) et ajustez vos seuils d'alertes personnalisés.",
      },
      {
        numero: 3,
        titre: "Mettre en service",
        description:
          "Connectez votre dispositif via notre API REST sécurisée et pilotez l'activité en temps réel depuis le tableau de bord.",
      },
    ],
  },
  features: {
    visuals: {
      live: "8,4 °C",
      rule: "Température > 8 °C",
      sent: "E-mail envoyé",
      objects: [
        { name: "Camion B-480", value: "Hors zone", alert: true },
        { name: "Chambre froide", value: "3,8 °C" },
        { name: "Pompe 2", value: "En marche" },
      ],
      roles: ["Particulier", "Plateforme", "Administrateur"],
    },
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
    description: "Yowfencer s'adapte à de nombreux domaines — de la logistique à l'industrie.",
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
    title: "Pour qui est Yowfencer ?",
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
    loadError: "Impossible de charger les tarifs. Réessayez plus tard.",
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
          "Yowfencer nous a permis de réduire de 30 % les alertes tardives sur notre flotte. L'interface est claire et l'intégration API rapide.",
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
    description: "Tout ce que vous devez savoir avant de démarrer avec Yowfencer.",
    items: [
      {
        question: "Qu'est-ce que Yowfencer ?",
        reponse:
          "Yowfencer est une plateforme de monitoring intelligent qui permet de suivre des objets physiques (véhicules, machines, capteurs) en temps réel, de configurer des règles d'alerte et de recevoir des notifications.",
      },
      {
        question: "Ai-je besoin de matériel spécifique ?",
        reponse:
          "Non. Tout dispositif capable d'envoyer des mesures via HTTP (capteur IoT, gateway, script) peut être connecté à Yowfencer grâce à notre API REST.",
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
          "Yowfencer supporte les dernières versions de Chrome, Firefox, Safari et Edge. L'interface est responsive et optimisée pour mobile.",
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
    dashboardAlt: "Aperçu du tableau de bord Yowfencer",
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
        "Référence complète pour intégrer Yowfencer : parcours particulier (JWT), envoi de mesures (clé dispositif) et instanciation B2B (clé plateforme). Exemples cURL, JavaScript, Python et Java.",
      navLabel: "Sections de la documentation",
      navGroups: { start: "Démarrer", resources: "Ressources", platform: "Plateforme (B2B)", reference: "Référence" },
      navSelect: "Choisir une section",
      previous: "Précédent",
      next: "Suivant",
      heroExample: "Envoyer une mesure",
      badge: "API REST v1",
      baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "/v1",
      exportButtons: {
        openapi: "Télécharger OpenAPI (JSON)",
        markdown: "Télécharger en Markdown",
        hint: (count) =>
          `${count} endpoints · importable dans Postman, Insomnia, Swagger UI`,
      },
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "parcours-particulier", titre: "Parcours particulier" },
        { id: "parcours-plateforme", titre: "Parcours plateforme (B2B)" },
        { id: "authentification", titre: "Authentification" },
        { id: "inscription", titre: "Inscription" },
        { id: "objets", titre: "Objets" },
        { id: "parametres", titre: "Paramètres" },
        { id: "appareil", titre: "Appareil" },
        { id: "mesures", titre: "Mesures" },
        { id: "mesures-batch", titre: "Mesures par lot" },
        { id: "historique-mesures", titre: "Historique" },
        { id: "geospatial", titre: "Géospatial & ETA" },
        { id: "alertes", titre: "Alertes" },
        { id: "abonnement", titre: "Abonnement" },
        { id: "profil", titre: "Profil & compte" },
        { id: "photos", titre: "Photos" },
        { id: "export-rapports", titre: "Export & rapports" },
        { id: "instanciation", titre: "Instanciation (B2B)" },
        { id: "plateforme", titre: "API plateforme" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Codes d'erreur" },
      ],
      introduction: {
        title: "Introduction",
        body: "L'API Yowfencer expose des endpoints REST sous /v1. Trois modes d'authentification coexistent : JWT (dashboard et CRUD particulier), clé dispositif dev_… (envoi de mesures) et clé plateforme gf_org_… (instanciation B2B). Toutes les requêtes utilisent JSON ; les listes paginées renvoient elements, total, page, limite, totalPages, aSuivant et aPrecedent.",
        baseUrl: "URL de base",
        baseUrlValue: "/v1",
        baseUrlNote: "Configurée via la variable d'environnement NEXT_PUBLIC_API_URL.",
        format: "Format des données",
        formatValue: "JSON (Content-Type: application/json)",
        encoding: "Encodage",
        encodingValue: "UTF-8",
        pagination: "Pagination",
        paginationExample: `{
  "elements": [...],
  "total": 42,
  "page": 1,
  "limite": 20,
  "totalPages": 3,
  "aSuivant": true,
  "aPrecedent": false
}`,
        authModes: [
          { label: "JWT Bearer", usage: "Compte particulier ou plateforme : objets, paramètres, alertes, profil" },
          { label: "X-Api-Key dev_…", usage: "Capteurs et scripts : POST /v1/mesures/{objetId}" },
          { label: "Bearer gf_org_…", usage: "Intégrateurs B2B : POST /v1/instances" },
        ],
      },
      particulierWorkflow: {
        title: "Parcours particulier",
        subtitle: "Flux typique pour un compte individuel : de la connexion à l'envoi de la première mesure.",
        steps: [
          { step: 1, title: "Inscription & vérification email", endpoint: "POST /v1/auth/register puis POST /v1/auth/verify-email" },
          { step: 2, title: "Connexion JWT", endpoint: "POST /v1/auth/login → token" },
          { step: 3, title: "Créer un objet", endpoint: "POST /v1/objets (un dispositif est créé automatiquement)" },
          { step: 4, title: "Ajouter des paramètres", endpoint: "POST /v1/objets/{id}/parametres" },
          { step: 5, title: "Récupérer la clé dispositif", endpoint: "GET /v1/objets/{id}/appareil → cleAPI" },
          { step: 6, title: "Envoyer des mesures", endpoint: "POST /v1/mesures/{id} avec X-Api-Key (sans JWT)" },
          { step: 7, title: "Consulter alertes, historique & position", endpoint: "GET /v1/alertes · GET /v1/objets/{id}/mesures · GET /v1/objets/{id}/position · GET /v1/objets/{id}/eta" },
        ],
        note: "Le paramètreId utilisé dans les mesures provient de POST /v1/objets/{id}/parametres, pas de l'instanciation B2B.",
      },
      plateformeWorkflow: {
        title: "Parcours plateforme (B2B)",
        subtitle: "Flux complet pour intégrer Yowfencer dans votre SaaS : de la création du compte jusqu'à l'envoi de mesures depuis vos dispositifs clients.",
        steps: [
          {
            step: 1,
            title: "Inscription compte plateforme",
            endpoint: "POST /v1/auth/register — avec nomPlateforme",
            detail: "Créez un compte développeur en renseignant nomPlateforme, secteurActivite, prenomAdmin et nomAdmin : un compte est de type plateforme dès que nomPlateforme est renseigné. Il démarre sur le plan plateforme gratuit (3 objets, 2 paramètres par objet). Vérifiez l'email via POST /v1/auth/verify-email.",
          },
          {
            step: 2,
            title: "Connexion & obtention du JWT",
            endpoint: "POST /v1/auth/login → token JWT",
            detail: "Le token retourné sera utilisé pour toutes les opérations d'administration (templates, clés, webhooks).",
          },
          {
            step: 3,
            title: "Créer un template d'objet",
            endpoint: "POST /v1/plateforme/templates — JWT requis",
            detail: "Un template définit la structure commune (paramètres et règles par défaut) de vos objets. Chaque objet instancié en hérite.",
          },
          {
            step: 4,
            title: "Générer une clé API plateforme",
            endpoint: "POST /v1/plateforme/cles-api — JWT requis → clé gf_org_...",
            detail: "La valeur de la clé n'est visible qu'à la création. Stockez-la dans vos variables d'environnement côté serveur.",
          },
          {
            step: 5,
            title: "Instancier un objet pour un client",
            endpoint: "POST /v1/instances — clé gf_org_... → objetId + cleAPI dispositif",
            detail: "Appelez cette route depuis votre backend à chaque nouveau client. Passez typeAppareil (mobile_app ou hardware_sensor) et transmissionIntervalSeconds selon votre matériel. Stockez objetId et cleAPI côté vous.",
          },
          {
            step: 6,
            title: "Récupérer les parametreIds",
            endpoint: "GET /v1/objets/{objetId}/parametres — JWT requis",
            detail: "Chaque paramètre créé lors de l'instanciation a un UUID. Ce parametreId est obligatoire pour envoyer des mesures.",
          },
          {
            step: 7,
            title: "Choisir et configurer le mode de collecte",
            endpoint: "PATCH /v1/objets/{objetId}/appareil — JWT requis",
            detail: "Si le dispositif change de type (mobile → physique ou inversement), ou si vous souhaitez modifier l'intervalle d'envoi, appelez cet endpoint. Pour un dispositif physique, passez cleActivation (clé imprimée sur le boîtier).",
          },
          {
            step: 8,
            title: "Envoyer des mesures depuis vos dispositifs",
            endpoint: "POST /v1/mesures/{objetId} — clé dispositif dev_...",
            detail: "Vos capteurs, apps mobiles ou scripts utilisent la cleAPI dispositif (préfixe dev_) et le parametreId pour envoyer des données.",
          },
        ],
        notes: [
          "Ne jamais exposer la clé gf_org_... côté client ou dans une app mobile. Elle appartient à votre backend.",
          "La cleAPI dispositif (dev_...) est destinée aux capteurs IoT et apps mobiles — elle n'a accès qu'à l'envoi de mesures.",
          "Un template peut être réutilisé pour des milliers d'instanciations : créez-en un par type d'objet (véhicule, capteur, équipement…).",
          "Configurez le webhook (PATCH /v1/plateforme/webhook) pour recevoir les alertes en temps réel sur votre propre backend.",
          "Pour changer de type de dispositif ou modifier l'intervalle d'envoi après création, utilisez PATCH /v1/objets/{id}/appareil.",
        ],
        postInstantiationNote: "Après POST /v1/instances, appelez GET /v1/objets/{objetId}/parametres pour récupérer les parametreIds. Si vous utilisez un dispositif physique, appelez ensuite PATCH /v1/objets/{objetId}/appareil avec typeAppareil: 'hardware_sensor' et cleActivation.",
      },
      auth: {
        title: "Authentification",
        intro: "Choisissez le mode selon l'action : session utilisateur (JWT), envoi capteur (clé dispositif) ou instanciation programmatique (clé plateforme).",
        jwt: {
          title: "JWT — Connexion utilisateur",
          description: "Pour gérer objets, paramètres, alertes, profil et abonnement depuis votre application ou des scripts d'administration.",
          endpoint: "POST /v1/auth/login",
          requestBody: `{
  "email": "utilisateur@example.com",
  "motDePasse": "votreMotDePasse",
  "seRappelerDeMoi": true
}`,
          responseBody: `{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "utilisateur": {
    "id": "uuid",
    "prenom": "Marie",
    "nom": "Dupont",
    "email": "utilisateur@example.com",
    "role": "PLATEFORME_ADMIN",
    "plateformeId": "uuid",
    "preferences": { "langue": "fr", "fuseauHoraire": "Europe/Paris", "notificationsEmail": true, "resumeJournalier": false, "theme": "system" }
  },
  "tokenExpireAt": "2026-06-10T10:30:00Z"
}`,
          usage: "Incluez le token dans vos requêtes protégées :",
          usageExample: "Authorization: Bearer eyJhbGciOiJIUzI1NiIs...",
          otherEndpoints: [
            { method: "GET", path: "/v1/auth/me", description: "Profil de la session courante" },
            { method: "POST", path: "/v1/auth/refresh", description: "Renouveler le token" },
            { method: "POST", path: "/v1/auth/logout", description: "Révoquer le token courant" },
            { method: "POST", path: "/v1/auth/mot-de-passe-oublie", description: "Demande de réinitialisation par email" },
            { method: "POST", path: "/v1/auth/reinitialiser-mot-de-passe", description: "Réinitialiser avec le token reçu par email" },
            { method: "POST", path: "/v1/auth/verify-email", description: "Valider l'email après inscription (corps : { token })" },
            { method: "POST", path: "/v1/auth/resend-verification", description: "Renvoyer l'email de vérification (corps : { email })" },
          ],
        },
        platformKey: {
          title: "Clé API plateforme (B2B)",
          description: "Pour instancier des objets à partir de templates sans session utilisateur finale.",
          endpoint: "POST /v1/instances",
          usage: "Clé générée dans Paramètres plateforme (préfixe gf_org_) :",
          usageExample: "Authorization: Bearer gf_org_VOTRE_CLE",
        },
        deviceKey: {
          title: "Clé API dispositif",
          description: "Pour l'envoi de mesures depuis capteurs, gateways ou scripts — sans session JWT.",
          where: "Dashboard : Objets → [votre objet] → Dispositif, ou GET /v1/objets/{id}/appareil",
          usage: "Deux méthodes d'authentification :",
          method1: "En-tête HTTP (recommandé)",
          method1Example: "X-Api-Key: dev_VOTRE_CLE_DISPOSITIF",
          method2: "Paramètre de requête",
          method2Example: "?apiKey=dev_VOTRE_CLE_DISPOSITIF",
        },
      },
      register: {
        title: "Inscription",
        description: "Créer un compte particulier, ou un compte plateforme développeur si nomPlateforme est renseigné. Un email de vérification est envoyé avant la première connexion.",
        endpoint: "POST /v1/auth/register",
        requestBody: `{
  "prenom": "Marie",
  "nom": "Dupont",
  "email": "marie.dupont@example.com",
  "motDePasse": "MotDePasseSecurise123!",
  "confirmationMotDePasse": "MotDePasseSecurise123!",
  "acceptationCGU": true
}`,
        responseBody: `{
  "message": "Un email de vérification a été envoyé.",
  "emailVerifie": false
}`,
        notes: [
          "Pour un compte plateforme, ajoutez nomPlateforme, secteurActivite, prenomAdmin et nomAdmin au corps : la présence de nomPlateforme suffit à créer un compte plateforme (rôle PLATEFORME_ADMIN). Les champs isPlateforme et planId sont ignorés.",
          "acceptationCGU doit être true",
          "Les deux mots de passe doivent être identiques",
        ],
        verifyEmail: {
          endpoint: "POST /v1/auth/verify-email",
          requestBody: `{ "token": "token-recu-par-email" }`,
          responseBody: `{ "message": "Email vérifié avec succès.", "emailVerifie": true }`,
        },
        resendVerification: {
          endpoint: "POST /v1/auth/resend-verification",
          requestBody: `{ "email": "marie.dupont@example.com" }`,
          responseBody: `{ "message": "Si le compte existe, un email a été envoyé." }`,
        },
      },
      objects: {
        title: "Gestion des objets",
        description: "Les objets sont les entités surveillées (véhicules, capteurs, équipements). La création provisionne automatiquement un dispositif avec clé API.",
        endpoints: [
          { method: "GET", path: "/v1/objets", description: "Liste paginée de vos objets", auth: "JWT" },
          { method: "POST", path: "/v1/objets", description: "Créer un objet (+ dispositif)", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}", description: "Détail d'un objet", auth: "JWT" },
          { method: "PUT", path: "/v1/objets/{objetId}", description: "Mettre à jour nom, description, type", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}", description: "Supprimer un objet", auth: "JWT" },
        ],
        queryParams: [
          { name: "page", type: "number", default: "1", description: "Numéro de page" },
          { name: "limite", type: "number", default: "10", description: "Objets par page (max 100)" },
          { name: "recherche", type: "string", optional: true, description: "Filtre par nom" },
          { name: "statut", type: "string", optional: true, description: "ACTIF ou INACTIF" },
          { name: "triPar", type: "string", optional: true, description: "nom ou dateCreation" },
          { name: "ordreTri", type: "string", default: "desc", description: "asc ou desc" },
        ],
        objectStructure: `{
  "id": "uuid",
  "nom": "Camion 42",
  "description": "Zone nord",
  "type": "General",
  "statut": "ACTIF",
  "dateCreation": "2026-06-01T10:00:00Z",
  "appareils": [{ "id": "uuid", "cleAPI": "dev_...", "lienEnvoi": "..." }],
  "parametres": []
}`,
        createBody: `{
  "nom": "Camion 42",
  "description": "Zone nord",
  "type": "General"
}`,
      },
      parameters: {
        title: "Paramètres d'un objet",
        description: "Chaque objet possède des paramètres NUMERIQUE, CHAINE (STRING) ou GEOSPATIAL avec règles d'alerte configurables.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/parametres", description: "Liste des paramètres", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Détail d'un paramètre", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/parametres", description: "Créer un paramètre", auth: "JWT" },
          { method: "PUT", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Mettre à jour nom, valeur ou règles", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Supprimer un paramètre", auth: "JWT" },
        ],
        createBodyNumeric: `{
  "nom": "Température",
  "type": "NUMERIQUE",
  "regles": [
    { "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 35 }
  ]
}`,
        createBodyString: `{
  "nom": "Statut porte",
  "type": "CHAINE",
  "configuration": {
    "valeursAutorisees": ["OUVERTE", "FERMEE", "FORCEE"],
    "valeursDeclenchantes": ["FORCEE"]
  }
}`,
        notes: [
          "Types acceptés à la création : NUMERIQUE (ou NUMERIC), CHAINE (ou STRING), GEOSPATIAL",
          "L'id retourné est le parametreId à utiliser dans POST /v1/mesures/{objetId}",
          "Le champ derniereValeur contient la dernière valeur connue (tous types) — idéal pour un polling léger",
          "GET /v1/objets/{objetId}/parametres/{parametreId} retourne la config complète + derniereValeur",
          "Pour une position GPS structurée, préférez GET /v1/objets/{objetId}/position?parametreId=…",
          "Les règles géospatiales se configurent via le champ configuration (zonesCercle, zonesPolygone, trajetPredefini)",
        ],
        responseExample: `{
  "id": "uuid-parametre",
  "nom": "Température moteur",
  "type": "NUMERIC",
  "derniereValeur": "28.5",
  "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 35 }]
}`,
      },
      device: {
        title: "Appareil & clé API",
        description: "Chaque objet dispose d'un dispositif. Sa clé API authentifie l'envoi de mesures sans JWT.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/appareil", description: "Récupérer cleAPI et lienEnvoi", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/appareil/regenerer-cle", description: "Régénérer la clé (invalide l'ancienne)", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/appareil/qr-token", description: "Générer un jeton de configuration mobile (jeton, urlConfiguration, expireLe)", auth: "JWT" },
          { method: "GET", path: "/v1/config-mobile/{token}", description: "Lire la configuration mobile d'un jeton QR (404 inconnu, 410 expiré)", auth: "Aucune" },
        ],
        responseBody: `{
  "id": "uuid",
  "nom": "Dispositif — Camion 42",
  "cleAPI": "dev_0wt6p5i1z26lrwwdlqv9",
  "lienEnvoi": "https://{votre-domaine}/v1/mesures/uuid?apiKey=dev_...",
  "actif": true
}`,
        notes: [
          "Utilisez cleAPI dans l'en-tête X-Api-Key pour POST /v1/mesures/{objetId}",
          "lienEnvoi peut être affiché dans un QR particulier (dashboard) ou saisi manuellement dans l'app mobile",
        ],
      },
      alerts: {
        title: "Alertes",
        description: "Consultez et gérez les alertes déclenchées par le moteur de règles lors de l'ingestion de mesures.",
        endpoints: [
          { method: "GET", path: "/v1/alertes", description: "Liste paginée avec filtres", auth: "JWT" },
          { method: "GET", path: "/v1/alertes/{alerteId}", description: "Détail d'une alerte", auth: "JWT" },
          { method: "PATCH", path: "/v1/alertes/{alerteId}", description: "Mettre à jour le statut", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/{alerteId}/marquer-lue", description: "Marquer comme lue", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/{alerteId}/marquer-non-lue", description: "Marquer comme non lue", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/marquer-toutes-lues", description: "Tout marquer comme lu", auth: "JWT" },
          { method: "DELETE", path: "/v1/alertes/{alerteId}", description: "Supprimer une alerte", auth: "JWT" },
        ],
        queryParams: [
          { name: "page", type: "number", default: "1", description: "Page" },
          { name: "limite", type: "number", default: "10", description: "Alertes par page" },
          { name: "objetId", type: "UUID", optional: true, description: "Filtrer par objet" },
          { name: "parametreId", type: "UUID", optional: true, description: "Filtrer par paramètre" },
          { name: "severite", type: "string", optional: true, description: "info, avertissement ou critique (en minuscules)" },
          { name: "estLue", type: "boolean", optional: true, description: "true ou false" },
          { name: "dateDebut", type: "ISO 8601", optional: true, description: "Début de période" },
          { name: "dateFin", type: "ISO 8601", optional: true, description: "Fin de période" },
        ],
      },
      history: {
        title: "Historique des mesures",
        description: "Récupérez les mesures brutes enregistrées pour un paramètre sur une plage de dates (tous types : numérique, chaîne, géospatial).",
        endpoint: "GET /v1/objets/{objetId}/mesures",
        auth: "JWT",
        queryParams: [
          { name: "parametreId", type: "UUID", required: true, description: "Paramètre cible" },
          { name: "dateDebut", type: "ISO 8601", required: true, description: "Début inclus" },
          { name: "dateFin", type: "ISO 8601", required: true, description: "Fin inclus" },
        ],
        responseExample: `[
  {
    "id": "uuid",
    "parametreId": "uuid",
    "valeur": 24.5,
    "timestamp": "2026-06-09T10:30:00Z",
    "statut": "ENREGISTREE"
  }
]`,
        notes: [
          "Pour un trajet GPS sous forme LineString GeoJSON, utilisez plutôt GET /v1/objets/{objetId}/historique (section Géospatial)",
        ],
      },
      geospatial: {
        title: "Géospatial : position, trajet & ETA",
        description: "Endpoints dédiés aux paramètres GEOSPATIAL : dernière position connue, historique de trajet et estimation d'arrivée le long d'un trajet prédéfini actif.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/position", description: "Dernière position GPS du paramètre", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/historique", description: "Trajet GPS (LineString + points horodatés)", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/eta", description: "ETA vers la fin du trajet prédéfini (distance le long de la route)", auth: "JWT" },
        ],
        queryParams: [
          { name: "parametreId", type: "UUID", optional: true, description: "Paramètre GEOSPATIAL cible (sinon le premier géospatial de l'objet)" },
          { name: "dateDebut", type: "ISO 8601", optional: true, description: "Pour /historique uniquement — défaut : maintenant − 24 h" },
          { name: "dateFin", type: "ISO 8601", optional: true, description: "Pour /historique uniquement — défaut : maintenant" },
        ],
        positionResponse: `{
  "parametreId": "uuid",
  "objetId": "uuid",
  "mesure": {
    "position": { "type": "Point", "coordinates": [11.518, 3.864] },
    "vitesseKmh": 42.0
  },
  "timestamp": "2026-06-09T10:30:00Z"
}`,
        historiqueResponse: `{
  "parametreId": "uuid",
  "objetId": "uuid",
  "ligne": {
    "type": "LineString",
    "coordinates": [[11.5, 3.8], [11.51, 3.81], [11.52, 3.82]]
  },
  "points": [
    { "position": { "type": "Point", "coordinates": [11.5, 3.8] }, "timestamp": "2026-06-09T08:00:00Z" }
  ]
}`,
        etaResponse: `{
  "destination": "Tournée Centre-Ville",
  "distanceRestanteMetres": 4520.5,
  "vitesseMoyenneKmh": 38.2,
  "heureArriveeEstimee": "2026-06-09T11:15:00Z",
  "niveauConfiance": 0.7,
  "calculeAt": "2026-06-09T10:30:00Z"
}`,
        notes: [
          "parametreId est recommandé lorsque l'objet possède plusieurs paramètres géospatiaux",
          "GET /position retourne 404 si aucune mesure GPS n'a encore été reçue",
          "GET /eta exige un trajetPredefini actif — sinon 404 « Aucun trajet prédéfini actif »",
          "La distance ETA est calculée le long de la polyligne du trajet, pas à vol d'oiseau",
          "Pour la dernière valeur texte ou numérique (tous types), utilisez GET /v1/objets/{id}/parametres/{parametreId} → derniereValeur",
        ],
      },
      subscription: {
        title: "Abonnement & plans",
        description: "Consultez votre formule, l'historique de facturation et les plans disponibles.",
        endpoints: [
          { method: "GET", path: "/v1/abonnement", description: "Abonnement actuel", auth: "JWT" },
          { method: "GET", path: "/v1/abonnement/historique", description: "Historique des changements de plan", auth: "JWT" },
          { method: "POST", path: "/v1/abonnement/changer-plan", description: "Changer de formule", auth: "JWT" },
          { method: "GET", path: "/v1/plans", description: "Catalogue des plans (public)", auth: "Aucune" },
        ],
        changePlanBody: `{
  "nouveauPlanId": "plan-plateforme-business"
}`,
        notes: [
          "Le champ obligatoire est nouveauPlanId (identifiant texte du plan, par ex. plan-plateforme-gratuit, plan-plateforme-business, plan-plateforme-enterprise ou plan-particulier-…). Il n'existe pas de champ planId ni modePaiement.",
          "GET /v1/plans?typePlan=plateforme liste les plans plateforme actifs. Un plan désactivé n'est plus souscriptible (400), mais ses abonnés actuels le conservent.",
          "Les plans créés ou modifiés par le super administrateur s'appliquent immédiatement aux abonnés. Seules les limites maxObjets et maxParametresParObjet sont aujourd'hui contrôlées ; les autres limites sont informatives. Dépasser un quota renvoie 409 (OBJECT_LIMIT_EXCEEDED ou PARAMETER_LIMIT_EXCEEDED).",
          "Gestion du profil utilisateur : voir section Profil & compte",
        ],
      },
      profile: {
        title: "Profil & compte",
        description: "Gérez les informations personnelles, préférences, sessions et la suppression de compte.",
        endpoints: [
          { method: "PATCH", path: "/v1/profil", description: "Mettre à jour prénom et nom", auth: "JWT" },
          { method: "PATCH", path: "/v1/profil/preferences", description: "Langue, fuseau, notifications, thème", auth: "JWT" },
          { method: "POST", path: "/v1/profil/changer-mot-de-passe", description: "Changer le mot de passe (motDePasseActuel requis)", auth: "JWT" },
          { method: "POST", path: "/v1/profil/changer-email", description: "Changer l'adresse email", auth: "JWT" },
          { method: "GET", path: "/v1/profil/sessions", description: "Sessions / historique de connexion", auth: "JWT" },
          { method: "POST", path: "/v1/profil/sessions/deconnecter-autres", description: "Révoquer les autres sessions", auth: "JWT" },
          { method: "DELETE", path: "/v1/profil", description: "Supprimer le compte (motDePasse requis dans le corps)", auth: "JWT" },
        ],
        updateProfileBody: `{ "prenom": "Marie", "nom": "Dupont" }`,
        preferencesBody: `{
  "langue": "fr",
  "fuseauHoraire": "Europe/Paris",
  "notificationsEmail": true,
  "resumeJournalier": false,
  "theme": "system"
}`,
        changePasswordBody: `{
  "motDePasseActuel": "ancienMotDePasse",
  "nouveauMotDePasse": "nouveauSecurise123!",
  "confirmationMotDePasse": "nouveauSecurise123!"
}`,
        deleteAccountBody: `{ "motDePasse": "votreMotDePasse" }`,
      },
      photos: {
        title: "Photos d'objet",
        description: "Associez des images à vos objets surveillés (multipart/form-data).",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/photos", description: "Lister les photos", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/photos", description: "Uploader une photo (champ file)", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}/photos/{photoId}", description: "Supprimer une photo", auth: "JWT" },
        ],
        uploadNote: "Content-Type: multipart/form-data — champ file (image/jpeg, image/png, etc.)",
        responseExample: `{
  "id": "uuid",
  "objetId": "uuid",
  "nomFichier": "camion.jpg",
  "url": "/v1/objets/uuid/photos/uuid/contenu",
  "tailleOctets": 245760,
  "dateAjout": "2026-06-09T10:00:00Z"
}`,
      },
      exportReports: {
        title: "Export & rapports",
        description: "Exportez des mesures en masse ou générez des rapports analytiques (plans Pro/Entreprise).",
        export: {
          title: "Export de mesures",
          endpoint: "POST /v1/export/mesures",
          auth: "JWT",
          requestBody: `{
  "parametreIds": ["uuid-param-1", "uuid-param-2"],
  "plageDate": {
    "debut": "2026-06-01T00:00:00Z",
    "fin": "2026-06-09T23:59:59Z"
  },
  "objetIds": ["uuid-objet"],
  "limite": 10000,
  "echantillonnage": false,
  "inclureMetadonnees": true
}`,
          responseBody: `{
  "mesures": [
    {
      "objetId": "uuid",
      "objetNom": "Camion 42",
      "parametreId": "uuid",
      "parametreNom": "Température",
      "valeur": "24.5",
      "timestamp": "2026-06-09T10:30:00Z"
    }
  ],
  "total": 1,
  "tronque": false,
  "limiteAppliquee": 10000
}`,
        },
        reports: {
          title: "Rapports",
          endpoints: [
            { method: "POST", path: "/v1/rapports/generer", description: "Générer un rapport à la demande", auth: "JWT" },
            { method: "GET", path: "/v1/rapports/planifies", description: "Lister les rapports planifiés", auth: "JWT" },
            { method: "POST", path: "/v1/rapports/planifies", description: "Créer un rapport planifié", auth: "JWT" },
            { method: "PATCH", path: "/v1/rapports/planifies/{reportId}", description: "Modifier un rapport planifié", auth: "JWT" },
            { method: "DELETE", path: "/v1/rapports/planifies/{reportId}", description: "Supprimer un rapport planifié", auth: "JWT" },
          ],
          generateBody: `{
  "portee": "plateforme",
  "plageDate": {
    "debut": "2026-06-01T00:00:00Z",
    "fin": "2026-06-09T23:59:59Z"
  },
  "parametreIds": ["uuid-param"],
  "objetIds": ["uuid-objet"]
}`,
          scheduledBody: `{
  "titre": "Résumé hebdomadaire plateforme",
  "portee": "plateforme",
  "frequence": "hebdomadaire",
  "format": "csv",
  "emailDestinataire": "ops@example.com"
}`,
          porteeValues: ["plateforme (compte plateforme)", "objet / utilisateur (comptes particuliers)", "global (super administrateur uniquement)"],
        },
      },
      platform: {
        title: "API plateforme (B2B)",
        description: "Endpoints réservés aux comptes plateforme (rôle PLATEFORME_ADMIN) : templates, clés API, webhooks, statistiques.",
        auth: "JWT plateforme (compte développeur) ou clé API plateforme gf_org_…",
        authNote: "Deux façons d'authentifier un appel serveur à serveur : en-tête Authorization: Bearer <JWT> obtenu via POST /v1/auth/login, ou clé API plateforme (préfixe gf_org_) passée soit dans Authorization: Bearer gf_org_…, soit dans l'en-tête dédié X-Platform-Api-Key: gf_org_…. Le filtre d'authentification /v1 ne lit ce second en-tête que si sa valeur commence bien par gf_org_. Une clé inexistante, révoquée, expirée, ou rattachée à une plateforme inactive renvoie 401.",
        apiKeyFlow: {
          title: "Créer et utiliser une clé API plateforme",
          steps: [
            "1. Connectez-vous avec un compte plateforme puis appelez POST /v1/plateforme/cles-api en Bearer JWT.",
            "2. Le corps accepte uniquement nom (obligatoire) et expireAt (optionnel, ISO 8601 UTC).",
            "3. La réponse 201 contient la valeur complète de la clé (gf_org_…). Elle n'est affichée qu'une seule fois : GET /v1/plateforme/cles-api renvoie ensuite une valeur masquée.",
            "4. Stockez la clé côté serveur, jamais dans un client web ou mobile.",
            "5. Utilisez-la pour POST /v1/instances et les autres routes /v1 de votre organisation, via X-Platform-Api-Key ou Authorization: Bearer.",
            "6. Révocation immédiate : DELETE /v1/plateforme/cles-api/{keyId} — les appels suivants repassent en 401.",
          ],
          createBodyExample: `{
  "nom": "Production ERP",
  "expireAt": "2027-12-31T23:59:59Z"
}`,
          responseExample: `{
  "id": "b1f0c7a2-8d43-4e5f-9c21-6a7e3d0b5f88",
  "plateformeId": "5c9e2d17-0a4b-4f38-9e21-3b7a6d8c1f02",
  "nom": "Production ERP",
  "clePartielle": "gf_org_9f2b...",
  "cleComplete": "gf_org_9f2b7c1e4a6d8b0c3e5f7a9d1b2c4e6f",
  "expireAt": "2027-12-31T23:59:59Z",
  "estActive": true,
  "createdAt": "2026-06-09T09:00:00Z",
  "revokedAt": null
}`,
          usageExample: `# Option A — en-tête dédié
curl -X POST "https://api.geofence.io/v1/instances" \\
  -H "X-Platform-Api-Key: gf_org_9f2b..." \\
  -H "Content-Type: application/json" \\
  -d '{"typeObjetId": "uuid-template", "nom": "Camion 42", "identifiantUtilisateur": "ext_user_123"}'

# Option B — Bearer
curl -X POST "https://api.geofence.io/v1/instances" \\
  -H "Authorization: Bearer gf_org_9f2b..." \\
  -H "Content-Type: application/json" \\
  -d '{"typeObjetId": "uuid-template", "nom": "Camion 42", "identifiantUtilisateur": "ext_user_123"}'`,
          notes: [
            "Une clé API plateforme hérite du rôle DEVELOPER et de l'identifiant de plateforme de son propriétaire : elle ne peut pas appeler les routes réservées à un utilisateur final.",
            "Le préfixe gf_org_ est obligatoire : une valeur sans ce préfixe dans X-Platform-Api-Key est ignorée et l'appel est évalué comme un JWT, donc rejeté en 401.",
            "La clé n'a pas d'accès au dashboard : elle sert uniquement les appels API serveur à serveur.",
          ],
        },
        endpoints: [
          { method: "GET", path: "/v1/plateforme", description: "Informations de la plateforme", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/statistiques", description: "Statistiques organisation", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/appareils-inactifs", description: "Dispositifs sans mesure récente", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/templates", description: "Lister les templates", auth: "JWT plateforme" },
          { method: "POST", path: "/v1/plateforme/templates", description: "Créer un template", auth: "JWT plateforme" },
          { method: "PATCH", path: "/v1/plateforme/templates/{templateId}", description: "Modifier un template", auth: "JWT plateforme" },
          { method: "DELETE", path: "/v1/plateforme/templates/{templateId}", description: "Supprimer un template", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/webhook", description: "Configuration webhook actuelle", auth: "JWT plateforme" },
          { method: "PATCH", path: "/v1/plateforme/webhook", description: "Configurer URL, secret, activation", auth: "JWT plateforme" },
          { method: "POST", path: "/v1/plateforme/webhook/test", description: "Tester l'URL webhook", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/webhook/livraisons", description: "Historique des livraisons", auth: "JWT plateforme" },
          { method: "GET", path: "/v1/plateforme/cles-api", description: "Lister les clés API (gf_org_…)", auth: "JWT plateforme" },
          { method: "POST", path: "/v1/plateforme/cles-api", description: "Créer une clé API (valeur visible une seule fois, corps : nom + expireAt)", auth: "JWT plateforme" },
          { method: "DELETE", path: "/v1/plateforme/cles-api/{keyId}", description: "Révoquer une clé API", auth: "JWT plateforme" },
        ],
        templateCreateBody: `{
  "nom": "Template véhicule",
  "description": "Capteurs standard flotte",
  "typesParametres": [
    { "nom": "Position GPS", "type": "GEOSPATIAL" },
    { "nom": "Température", "type": "NUMERIQUE", "unite": "°C" }
  ]
}`,
        webhookPatchBody: `{
  "url": "https://votre-app.com/webhooks/geofence",
  "secret": "votre-secret-hmac",
  "estActive": true,
  "nombreTentativesMax": 3,
  "alerteEmailApresEchec": true
}`,
        apiKeyCreateBody: `{
  "nom": "Production ERP",
  "expireAt": "2027-12-31T23:59:59Z"
}`,
        notes: [
          "Ces endpoints nécessitent un compte plateforme (nomPlateforme renseigné à l'inscription). Un développeur ne peut avoir qu'une plateforme.",
          "Les clés gf_org_… créées ici servent pour POST /v1/instances et les autres routes /v1 de votre plateforme (objets, paramètres, alertes…)",
          "PATCH /v1/plateforme/webhook est partiel : un secret omis est conservé, et nombreTentativesMax (1 à 10) ainsi que alerteEmailApresEchec gardent leur valeur si vous ne les envoyez pas. Une valeur hors plage renvoie 400.",
          "Configurez le webhook ici ; la vérification de signature est documentée dans la section Webhooks",
          "typeObjetId pour l'instanciation = id d'un template listé via GET /plateforme/templates",
          "Une clé API plateforme peut remplacer le JWT sur ces routes : voir le bloc « Créer et utiliser une clé API plateforme ».",
        ],
      },
      instanciation: {
        title: "Instanciation B2B",
        description: "Créez dynamiquement un nouvel objet basé sur un template existant. L'API vous retourne immédiatement l'identifiant de l'objet et la clé API du dispositif généré.",
        endpoint: "POST /v1/instances",
        auth: "Clé API Plateforme (Authorization: Bearer gf_org_...)",
        requestBody: `{
  "typeObjetId": "uuid-du-template",
  "nom": "Camion 42",
  "identifiantUtilisateur": "ext_user_123",
  "parametres": [
    {
      "nom": "Position",
      "type": "GEOSPATIAL",
      "configuration": {
        "zonesPolygone": [{
          "polygone": {
            "type": "Polygon",
            "coordinates": [[[11.5, 3.8], [11.6, 3.8], [11.6, 3.9], [11.5, 3.9], [11.5, 3.8]]]
          },
          "regles": [{"type": "SORTIE"}]
        }]
      }
    }
  ]
}`,
        responseBody: `{
  "objetId": "uuid",
  "dispositif": {
    "cleAPI": "dev_abc123def456",
    "lienEnvoi": "https://api.geofence.io/v1/mesures/uuid?apiKey=dev_abc123def456"
  },
  "configurationMobile": {
    "v": 1,
    "schema": "geofence-mobile-config",
    "objet": { "id": "uuid", "nom": "Camion 42" },
    "lienEnvoi": "https://api.geofence.io/v1/mesures/uuid?apiKey=dev_abc123def456",
    "capteursCatalogue": [],
    "capteursFictifs": []
  }
}`,
        notes: [
          "typeObjetId doit être l'UUID d'un template valide créé depuis votre tableau de bord.",
          "identifiantUtilisateur vous permet d'associer cet objet à un de vos propres utilisateurs.",
          "Si parametres est vide ou absent, l'objet hérite des paramètres et règles du template. Les paramètres fournis surchargent ceux du template portant le même nom.",
          "Une même combinaison nom d'objet + identifiantUtilisateur ne peut être instanciée qu'une fois : sinon 409 (OBJECT_ALREADY_EXISTS).",
          "Le nombre d'objets est limité par le plan de la plateforme : au-delà, 409 (OBJECT_LIMIT_EXCEEDED).",
          "configurationMobile contient le payload QR v1 à afficher à l'utilisateur final dans votre app (pas sur le dashboard admin).",
          "dispositif.lienEnvoi seul reste utilisable pour une configuration manuelle mobile.",
        ],
      },
      measurements: {
        title: "Envoyer une mesure",
        description: "Envoyez une mesure unique pour un paramètre d'un objet. Le format du champ `valeur` dépend du type de paramètre (NUMERIQUE, CHAINE ou GEOSPATIAL).",
        endpoint: "POST /v1/mesures/{objetId}",
        auth: "Clé API Dispositif (X-Api-Key: dev_...)",
        requestBody: `// Paramètre NUMERIC — valeur décimale
{
  "parametreId": "param-uuid-temperature",
  "valeur": 24.5,
  "timestamp": "2026-06-09T10:30:00Z"
}

// Paramètre STRING — valeur texte discrète
{
  "parametreId": "param-uuid-statut",
  "valeur": "EN_PANNE",
  "timestamp": "2026-06-09T10:30:05Z"
}

// Paramètre GEOSPATIAL — coordonnées GPS
{
  "parametreId": "param-uuid-gps",
  "valeur": { "lat": 3.864, "lng": 11.518 },
  "timestamp": "2026-06-09T10:30:10Z"
}`,
        requestFields: [
          {
            field: "parametreId",
            type: "UUID",
            required: true,
            description: "UUID du paramètre cible (retourné par POST /v1/objets/{id}/parametres ou visible dans le détail objet).",
          },
          {
            field: "valeur",
            type: "number | string | object",
            required: true,
            description: "Valeur de la mesure. Type selon le paramètre : number pour NUMERIC, string pour STRING, objet { lat, lng } ou chaîne \"lat,lng\" pour GEOSPATIAL.",
          },
          {
            field: "parametreNom",
            type: "string",
            required: false,
            description: "Alternative à parametreId : nom exact du paramètre. Le serveur résout l'UUID à partir du nom. Fournir l'un ou l'autre.",
          },
          {
            field: "timestamp",
            type: "ISO 8601",
            required: false,
            default: "now()",
            description: "Date/heure UTC de la mesure. Si absent, le serveur utilise l'heure de réception. ⚠️ Le nom du champ est bien timestamp (pas horodatage, qui serait ignoré silencieusement).",
          },
          {
            field: "metadonnees",
            type: "object",
            required: false,
            description: "Métadonnées libres attachées à la mesure (ex. { \"batterie\": 87, \"firmware\": \"1.4.2\" }). Stockées telles quelles.",
          },
        ],
        responseBody: `{
  "accepte": true,
  "mesureId": "7f3a1c2e-9d4b-4e5f-a6b7-c8d9e0f1a2b3",
  "alertesDeclenchees": 2
}`,
        responseFields: [
          { field: "accepte", description: "true si la mesure a été enregistrée" },
          { field: "mesureId", description: "UUID unique de la mesure enregistrée" },
          { field: "alertesDeclenchees", description: "Nombre d'alertes déclenchées par le moteur de règles" },
        ],
        ping: {
          title: "Tester la connexion",
          endpoint: "GET /v1/mesures/{objetId}/ping",
          description: "Vérifiez que votre clé dispositif est valide et que l'objet existe, sans enregistrer de mesure. Une clé invalide renvoie 401.",
          response: '{"ok": true}',
        },
      },
      measurementsBatch: {
        title: "Envoyer un lot de mesures",
        description: "Envoyez jusqu'à 50 mesures en une seule requête pour optimiser les performances.",
        endpoint: "POST /v1/mesures/{objetId}/lot",
        auth: "Clé API Dispositif (X-Api-Key)",
        limit: "Maximum 50 mesures par lot",
        requestBody: `{
  "mesures": [
    {
      "parametreId": "uuid-parametre-1",
      "valeur": 24.5,
      "timestamp": "2026-06-09T10:30:00Z"
    },
    {
      "parametreId": "uuid-parametre-2",
      "valeur": 42.0,
      "timestamp": "2026-06-09T10:31:00Z"
    }
  ]
}`,
        responseBody: `{
  "accepte": 2,
  "alertesDeclenchees": 3,
  "echecs": [
    {
      "parametreId": "uuid-parametre-3",
      "parametreNom": "Température",
      "message": "Paramètre introuvable pour cet objet"
    }
  ]
}`,
        responseFields: [
          { field: "accepte", description: "Nombre de mesures effectivement enregistrées" },
          { field: "alertesDeclenchees", description: "Nombre total d'alertes déclenchées par les mesures acceptées" },
          { field: "echecs", description: "Liste des mesures rejetées : parametreId (null si le paramètre était désigné par son nom), parametreNom et message d'erreur" },
        ],
        benefits: [
          "Réduit le nombre de requêtes HTTP",
          "Améliore les performances pour les envois fréquents",
          "Idéal pour les collectes de données multi-capteurs",
          "Traitement mesure par mesure : une mesure invalide n'annule pas les autres, elle apparaît dans echecs",
        ],
      },

      webhooks: {
        title: "Webhooks",
        description: "Les webhooks permettent aux comptes plateforme de recevoir des notifications en temps réel lors d'événements (alertes déclenchées, mesures reçues).",
        availability: "Disponible uniquement pour les comptes plateforme (développeurs)",
        configNote: "Configurez l'URL et le secret via PATCH /v1/plateforme/webhook (section API plateforme).",
        configuration: "Configuration",
        configurationSteps: [
          "Accédez à votre tableau de bord plateforme",
          "Dans Paramètres > Webhooks, configurez votre URL de réception",
          "Enregistrez votre secret webhook pour vérifier les signatures",
        ],
        payloadExample: `{
  "alertId": "uuid",
  "objetId": "uuid",
  "identifiantUtilisateur": "client-123",
  "parametre": "Température cargo",
  "typeRegle": "SIMPLE_THRESHOLD",
  "severite": "critique",
  "message": "Objet 'Camion 42' : la valeur 28.5 du paramètre 'Température cargo' dépasse le maximum 20",
  "valeurDeclenchante": "28.5",
  "createdAt": "2026-06-09T10:30:00Z"
}`,
        payloadFields: [
          { field: "alertId", description: "UUID de l'alerte — également envoyé dans l'en-tête X-Geofence-Alert-Id" },
          { field: "objetId", description: "UUID de l'objet surveillé concerné" },
          { field: "identifiantUtilisateur", description: "identifiantUtilisateur fourni à l'instanciation B2B (externalUserId), pour router l'alerte vers le bon client" },
          { field: "parametre", description: "Nom du paramètre ayant déclenché l'alerte" },
          { field: "typeRegle", description: "Type de règle déclenchée (SIMPLE_THRESHOLD, …)" },
          { field: "severite", description: "info ou critique" },
          { field: "message", description: "Message décrivant le déclenchement et nommant l'objet, dans la langue du compte plateforme" },
          { field: "valeurDeclenchante", description: "Valeur de la mesure responsable du déclenchement" },
          { field: "createdAt", description: "Horodatage de création de l'alerte (ISO 8601)" },
        ],
        headers: {
          title: "En-têtes HTTP envoyés",
          rows: [
            { header: "Content-Type", value: "application/json" },
            { header: "X-Geofence-Event", value: "alert.raised — seul type d'événement émis aujourd'hui" },
            { header: "X-Geofence-Alert-Id", value: "UUID de l'alerte" },
            { header: "X-Geofence-Signature", value: "sha256=<hex> — présent uniquement si un secret webhook est configuré" },
          ],
        },
        security: {
          title: "Sécurité - Vérification de signature",
          description: "Chaque requête webhook inclut un en-tête X-Geofence-Signature avec une signature HMAC-SHA256 du corps brut. Vérifiez-la pour garantir l'authenticité.",
          header: "X-Geofence-Signature: sha256=abc123...",
          algorithm: "HMAC-SHA256 du corps JSON brut avec votre secret webhook",
          note: "Ne jamais exposer votre secret webhook publiquement. La signature est calculée sur le corps octet par octet : vérifiez avant de parser le JSON.",
        },
        retry: {
          title: "Politique de retry",
          description: "En cas d'échec (timeout de 5 s, erreur HTTP non 2xx ou exception réseau), chaque tentative est enregistrée puis retentée avec un backoff de min(500 ms × n° de tentative, 2 s) — soit 500 ms, 1 s, 1,5 s, puis 2 s. Le nombre total de tentatives est celui configuré sur la plateforme (nombreTentativesMax).",
        },
        deliveries: {
          title: "Suivi des livraisons",
          description: "Consultez l'historique des tentatives (statut, code HTTP, numéro de tentative, message d'erreur) via GET /v1/plateforme/webhook/livraisons. Testez votre URL avec POST /v1/plateforme/webhook/test.",
        },
      },
      errors: {
        title: "Codes d'erreur",
        description: "L'API retourne des codes HTTP standards avec des messages d'erreur détaillés au format JSON.",
        errorFormat: `{
  "message": "Description détaillée de l'erreur",
  "code": "BAD_REQUEST",
  "statut": 400,
  "details": {
    "email": ["format invalide"]
  }
}`,
        errorFormatNote: "Toutes les routes /v1 renvoient cette enveloppe unique. details est un objet : vide pour une erreur simple, ou map champ → liste de messages pour une erreur de validation.",
        codeColumn: "Code",
        meaningColumn: "Signification",
        descriptionColumn: "Quand cela arrive",
        rows: [
          { 
            code: "400", 
            meaning: "Requête invalide",
            description: "Corps JSON mal formé, champs manquants ou types de données incorrects"
          },
          { 
            code: "401", 
            meaning: "Non authentifié",
            description: "Token JWT manquant, expiré ou clé API dispositif invalide"
          },
          { 
            code: "403", 
            meaning: "Accès refusé",
            description: "Permissions insuffisantes pour accéder à la ressource"
          },
          { 
            code: "404", 
            meaning: "Ressource introuvable",
            description: "Objet, paramètre, alerte ou clé API plateforme (API_KEY_NOT_FOUND) inexistant, supprimé ou appartenant à une autre plateforme"
          },
          { 
            code: "409", 
            meaning: "Conflit",
            description: "Email déjà utilisé, objet déjà instancié (OBJECT_ALREADY_EXISTS), quota du plan atteint (OBJECT_LIMIT_EXCEEDED, PARAMETER_LIMIT_EXCEEDED), conflit de données (DATA_CONFLICT)"
          },
          {
            code: "500",
            meaning: "Erreur serveur",
            description: "Erreur interne ou exception non gérée (code INTERNAL_ERROR), réessayez plus tard"
          },
        ],
        codeField: {
          title: "Champ code — valeurs réellement émises",
          description: "Le champ code de l'enveloppe /v1 contient soit un code générique, soit le nom du statut HTTP, soit un code métier :",
          rows: [
            { code: "BAD_REQUEST", description: "Corps mal formé, champ obligatoire absent, IllegalArgumentException, contrainte violée" },
            { code: "VALIDATION_ERROR", description: "Erreur de binding Spring sur un corps de requête — details contient les champs fautifs" },
            { code: "AUTHENTICATION_ERROR", description: "Identifiants invalides, compte inactif ou suspendu" },
            { code: "INTERNAL_ERROR", description: "Exception non gérée côté serveur (HTTP 500)" },
            { code: "VALUE_TOO_LONG", description: "Valeur texte trop longue (par ex. nom de plus de 255 caractères)" },
            { code: "OBJECT_LIMIT_EXCEEDED / PARAMETER_LIMIT_EXCEEDED", description: "Quota d'objets ou de paramètres du plan atteint (HTTP 409)" },
            { code: "OBJECT_NOT_FOUND / PARAMETER_NOT_FOUND / ALERT_NOT_FOUND / API_KEY_NOT_FOUND", description: "Ressource introuvable (HTTP 404)" },
            { code: "<NOM_DU_STATUT>", description: "Pour les ResponseStatusException : NOT_FOUND, FORBIDDEN, UNAUTHORIZED, CONFLICT…" },
          ],
        },
        rateLimiting: {
          title: "Limitation de débit",
          description: "Aucune limitation de débit n'est actuellement appliquée par l'API. Il n'existe ni quota par clé, ni en-tête X-RateLimit-*. Si vous avez besoin de protéger votre intégration, appliquez votre propre limitation côté backend (par exemple un rate limiter sur les appels à POST /v1/instances). Seules deux bornes fonctionnelles existent réellement : 50 mesures par lot (`POST /v1/mesures/{objetId}/lot`) et 1 000 mesures par page d'historique (`GET /v1/objets/{objetId}/mesures`). Le nombre de tentatives de webhook n'est pas plafonné : il vaut la valeur `nombreTentativesMax` de la plateforme (3 par défaut), que vous pouvez augmenter via `PATCH /v1/plateforme/webhook` — c'est un réglage, pas un quota.",
        },
      },
    },
  },
};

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
      baseUrl: "http://localhost:8080",
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "authentification", titre: "Authentification" },
        { id: "instanciation", titre: "Instanciation (B2B)" },
        { id: "mesures", titre: "Mesures" },
        { id: "mesures-batch", titre: "Mesures par lot" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Codes d'erreur" },
      ],
      introduction: {
        title: "Introduction",
        body: "L'API Geofence expose des endpoints REST sous /v1. Toutes les requêtes utilisent JSON et HTTPS. Les réponses paginées suivent le format ReponsePaginee avec les champs : contenu, total, page, taillePage.",
        baseUrl: "URL de base",
        baseUrlValue: "http://localhost:8080",
        baseUrlNote: "En production, remplacez par votre domaine configuré.",
        format: "Format des données",
        formatValue: "JSON (Content-Type: application/json)",
        encoding: "Encodage",
        encodingValue: "UTF-8",
        pagination: "Pagination",
        paginationExample: `{
  "contenu": [...],
  "total": 42,
  "page": 1,
  "taillePage": 10
}`,
      },
      auth: {
        title: "Authentification",
        intro: "L'API Geofence B2B supporte deux types d'authentification selon l'action :",
        jwt: {
          title: "Clé API Plateforme (Instanciation)",
          description: "Pour la création dynamique d'objets à partir de vos templates.",
          endpoint: "POST /v1/instances",
          requestBody: `{
  "typeObjetId": "uuid-du-template",
  "nom": "Camion Test",
  "identifiantUtilisateur": "user_123"
}`,
          responseBody: `{
  "objetId": "uuid",
  "dispositif": {
    "cleAPI": "dev_xyz...",
    "lienEnvoi": "https://api.geofence.io/v1/mesures/uuid?apiKey=dev_xyz..."
  }
}`,
          usage: "Utilisez la clé API Plateforme (gf_org_...) générée depuis votre tableau de bord :",
          usageExample: "Authorization: Bearer gf_org_...",
        },
        deviceKey: {
          title: "Clé API Dispositif",
          description: "Pour l'envoi de mesures depuis vos capteurs IoT sans session utilisateur. Chaque objet dispose de sa propre clé API.",
          where: "Obtenez la clé via le tableau de bord dans Objets > [Votre objet] > Dispositif",
          usage: "Deux méthodes d'utilisation :",
          method1: "En-tête HTTP (recommandé)",
          method1Example: "X-Api-Key: VOTRE_CLE_API_DISPOSITIF",
          method2: "Paramètre de requête",
          method2Example: "?apiKey=VOTRE_CLE_API_DISPOSITIF",
        },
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
          "Les configurations de paramètres surchargent les règles de base du template.",
          "configurationMobile contient le payload QR v1 à afficher à l'utilisateur final dans votre app (pas sur le dashboard admin).",
          "dispositif.lienEnvoi seul reste utilisable pour une configuration manuelle mobile.",
        ],
      },
      measurements: {
        title: "Envoyer une mesure",
        description: "Envoyez une mesure unique pour un paramètre d'un objet. Le format du champ `valeur` dépend du type de paramètre configuré lors de l'instanciation.",
        endpoint: "POST /v1/mesures/{objetId}",
        auth: "Clé API Dispositif (X-Api-Key: dev_...)",
        requestBody: `// Paramètre NUMERIC — valeur décimale
{
  "parametreId": "param-uuid-temperature",
  "valeur": 24.5,
  "horodatage": "2026-06-09T10:30:00Z"
}

// Paramètre STRING — valeur texte discrète
{
  "parametreId": "param-uuid-statut",
  "valeur": "EN_PANNE",
  "horodatage": "2026-06-09T10:30:05Z"
}

// Paramètre GEOSPATIAL — coordonnées GPS
{
  "parametreId": "param-uuid-gps",
  "valeur": { "lat": 3.864, "lng": 11.518 },
  "horodatage": "2026-06-09T10:30:10Z"
}`,
        requestFields: [
          {
            field: "parametreId",
            type: "UUID",
            required: true,
            description: "UUID du paramètre cible (retourné à l'instanciation dans dispositif.parametresIds).",
          },
          {
            field: "valeur",
            type: "number | string | object",
            required: true,
            description: "Valeur de la mesure. Type selon le paramètre : number pour NUMERIC, string pour STRING, objet { lat, lng } ou chaîne \"lat,lng\" pour GEOSPATIAL.",
          },
          {
            field: "horodatage",
            type: "ISO 8601",
            required: false,
            default: "now()",
            description: "Date/heure UTC de la mesure. Si absent, le serveur utilise l'heure de réception.",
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
          description: "Vérifiez que votre clé API est valide et que l'objet existe, sans enregistrer de mesure.",
          response: '{"actif": true, "objetId": "39adce46-...", "objetNom": "Camion 102"}',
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
      "horodatage": "2026-06-09T10:30:00Z"
    },
    {
      "parametreId": "uuid-parametre-2",
      "valeur": 42.0,
      "horodatage": "2026-06-09T10:31:00Z"
    }
  ]
}`,
        responseBody: `{
  "acceptees": 2,
  "rejetees": 0,
  "alertesTotales": 3,
  "details": [
    {
      "index": 0,
      "accepte": true,
      "mesureId": "uuid-1",
      "alertes": 2
    },
    {
      "index": 1,
      "accepte": true,
      "mesureId": "uuid-2",
      "alertes": 1
    }
  ]
}`,
        benefits: [
          "Réduit le nombre de requêtes HTTP",
          "Améliore les performances pour les envois fréquents",
          "Idéal pour les collectes de données multi-capteurs",
          "Transaction atomique : toutes les mesures valides sont acceptées",
        ],
      },

      webhooks: {
        title: "Webhooks",
        description: "Les webhooks permettent aux comptes plateforme de recevoir des notifications en temps réel lors d'événements (alertes déclenchées, mesures reçues).",
        availability: "️ Disponible uniquement pour les comptes plateforme (développeurs)",
        configuration: "Configuration",
        configurationSteps: [
          "Accédez à votre tableau de bord plateforme",
          "Dans Paramètres > Webhooks, configurez votre URL de réception",
          "Enregistrez votre secret webhook pour vérifier les signatures",
        ],
        payloadExample: `{
  "event": "alerte.declenchee",
  "alerteId": "uuid",
  "type": "SEUIL_DEPASSE",
  "severite": "CRITIQUE",
  "objet": {
    "id": "uuid",
    "nom": "Camion 42",
    "identifiantExterne": "TRUCK-042"
  },
  "parametre": {
    "id": "uuid",
    "nom": "Température cargo",
    "type": "NUMERIQUE"
  },
  "valeur": 28.5,
  "seuil": 25.0,
  "horodatage": "2026-06-09T10:30:00Z",
  "message": "Température cargo dépasse le seuil critique"
}`,
        security: {
          title: "Sécurité - Vérification de signature",
          description: "Chaque requête webhook inclut un en-tête X-Geofence-Signature avec une signature HMAC-SHA256. Vérifiez-la pour garantir l'authenticité.",
          header: "X-Geofence-Signature: sha256=abc123...",
          algorithm: "HMAC-SHA256 du corps JSON avec votre secret webhook",
          note: "Ne jamais exposer votre secret webhook publiquement",
        },
        retry: {
          title: "Politique de retry",
          description: "En cas d'échec (timeout, erreur HTTP), Geofence effectue 2 nouvelles tentatives avec un backoff exponentiel (30s puis 5min). Après 3 échecs, une notification est envoyée à l'administrateur plateforme.",
        },
      },
      errors: {
        title: "Codes d'erreur",
        description: "L'API retourne des codes HTTP standards avec des messages d'erreur détaillés au format JSON.",
        errorFormat: `{
  "erreur": "MESSAGE_ERREUR",
  "details": "Description détaillée de l'erreur",
  "code": "ERROR_CODE",
  "timestamp": "2026-06-09T10:30:00Z"
}`,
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
            description: "Objet, paramètre ou alerte n'existe pas ou a été supprimé"
          },
          { 
            code: "409", 
            meaning: "Conflit",
            description: "Email déjà utilisé, identifiant externe en doublon"
          },
          { 
            code: "422", 
            meaning: "Entité non traitable",
            description: "Données valides mais logique métier refusée (ex: limite d'objets atteinte)"
          },
          { 
            code: "429", 
            meaning: "Limite de débit",
            description: "Trop de requêtes en peu de temps (voir en-têtes X-RateLimit-*)"
          },
          { 
            code: "500", 
            meaning: "Erreur serveur",
            description: "Erreur interne, réessayez plus tard"
          },
          { 
            code: "503", 
            meaning: "Service indisponible",
            description: "Maintenance en cours ou service temporairement hors ligne"
          },
        ],
        rateLimiting: {
          title: "Limitation de débit",
          description: "Pour protéger l'API, des limites de requêtes sont appliquées :",
          limits: [
            "Mesures : 1000 mesures/minute par objet",
            "Requêtes API générales : 60 requêtes/minute par utilisateur",
            "Batch : 20 lots/minute par objet (max 50 mesures par lot)",
          ],
          headers: "Les en-têtes de réponse indiquent votre utilisation :",
          headersExample: `X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 847
X-RateLimit-Reset: 1654789200`,
        },
      },
    },
  },
};

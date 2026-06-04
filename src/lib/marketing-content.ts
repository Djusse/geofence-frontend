/**
 * Contenu statique du site marketing — Phase 10
 */

import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Box,
  Gauge,
  MapPin,
  Shield,
  Webhook,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Hero & étapes
// ---------------------------------------------------------------------------

export const ETAPES_FONCTIONNEMENT = [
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
] as const;

// ---------------------------------------------------------------------------
// Fonctionnalités (6 cartes)
// ---------------------------------------------------------------------------

export interface FonctionnaliteMarketing {
  icon: LucideIcon;
  titre: string;
  description: string;
}

export const FONCTIONNALITES: FonctionnaliteMarketing[] = [
  {
    icon: Gauge,
    titre: "Monitoring temps réel",
    description:
      "Graphiques interactifs et cartes mises à jour automatiquement pour suivre l'état de vos objets.",
  },
  {
    icon: Bell,
    titre: "Alertes intelligentes",
    description:
      "Seuils, zones géographiques et détection de tendances — notifications e-mail ou webhook.",
  },
  {
    icon: MapPin,
    titre: "Géolocalisation avancée",
    description:
      "Zones circulaires ou polygonales, trajets prédéfinis et calcul d'ETA sur carte interactive.",
  },
  {
    icon: Box,
    titre: "Gestion multi-objets",
    description:
      "Créez et organisez autant d'objets que votre plan le permet, avec historique complet.",
  },
  {
    icon: Webhook,
    titre: "Intégration API",
    description:
      "API REST documentée, clés dispositif et webhooks plateforme pour vos systèmes existants.",
  },
  {
    icon: Shield,
    titre: "Sécurité & conformité",
    description:
      "Authentification JWT, chiffrement HTTPS et contrôle d'accès par rôle (particulier, org., admin).",
  },
];

// ---------------------------------------------------------------------------
// Types de paramètres
// ---------------------------------------------------------------------------

export const TYPES_PARAMETRES = [
  {
    id: "numerique",
    label: "Numérique",
    titre: "Température, niveau, vitesse…",
    description:
      "Surveillez des valeurs continues avec seuils simples, plages dynamiques ou détection de tendance.",
    exemples: ["Température moteur (°C)", "Niveau de carburant (%)", "Pression (bar)"],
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
    exemples: ["Position véhicule", "Géofencing entrepôt", "Itinéraire de livraison"],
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
    exemples: ["État machine (marche/arrêt)", "Mode opératoire", "Code défaut"],
    capacites: [
      "Liste de valeurs autorisées",
      "Alertes sur valeurs ciblées",
      "Timeline et fréquence",
      "Corrélation multi-paramètres",
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Cas d'usage
// ---------------------------------------------------------------------------

export const CAS_USAGE = [
  {
    image: "/transport.png",
    imageWidth: 960,
    imageHeight: 640,
    imageVariant: "dark" as const,
    titre: "Transport & logistique",
    description:
      "Suivez votre flotte en temps réel, recevez des alertes de déviation de trajet et optimisez les livraisons.",
    parametres: "Position GPS, vitesse, température cargo",
    imageSide: "left" as const,
  },
  {
    image: "/plante1.png",
    imageWidth: 645,
    imageHeight: 645,
    imageVariant: "dark" as const,
    titre: "Agriculture",
    description:
      "Surveillez l'humidité des sols, la température des serres et l'état de vos équipements agricoles.",
    parametres: "Humidité, température, niveau réservoir",
    imageSide: "right" as const,
  },
  {
    image: "/industrie1.png",
    imageWidth: 640,
    imageHeight: 430,
    imageVariant: "dark" as const,
    titre: "Industrie",
    description:
      "Anticipez les pannes machines grâce aux seuils de vibration, température et pression en continu.",
    parametres: "Vibration, pression, statut machine",
    imageSide: "left" as const,
  },
  {
    image: "/securite.png",
    imageWidth: 417,
    imageHeight: 285,
    imageVariant: "photo" as const,
    titre: "Sécurité",
    description:
      "Définissez des zones interdites et soyez alerté immédiatement en cas d'intrusion ou de sortie non autorisée.",
    parametres: "Position, état porte, détection mouvement",
    imageSide: "right" as const,
  },
];

// ---------------------------------------------------------------------------
// Comparaison audiences
// ---------------------------------------------------------------------------

export const COMPARAISON_AUDIENCES = {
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
};

// ---------------------------------------------------------------------------
// Témoignages
// ---------------------------------------------------------------------------

export const TEMOIGNAGES = [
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
];

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------

export const FAQ_ITEMS = [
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
];

// ---------------------------------------------------------------------------
// Documentation API (extraits)
// ---------------------------------------------------------------------------

export const API_SECTIONS = [
  { id: "introduction", titre: "Introduction" },
  { id: "authentification", titre: "Authentification" },
  { id: "mesures", titre: "Envoyer une mesure" },
  { id: "objets", titre: "Objets" },
  { id: "webhooks", titre: "Webhooks" },
  { id: "erreurs", titre: "Codes d'erreur" },
] as const;

export const API_CODE_EXAMPLES = {
  mesure: {
    curl: `curl -X POST "https://api.geofence.io/v1/measurements" \\
  -H "Authorization: Bearer VOTRE_CLE_API" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parameterId": "param-123",
    "value": 24.5,
    "timestamp": "2026-05-26T10:30:00Z"
  }'`,
    javascript: `const response = await fetch("https://api.geofence.io/v1/measurements", {
  method: "POST",
  headers: {
    Authorization: "Bearer VOTRE_CLE_API",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    parameterId: "param-123",
    value: 24.5,
    timestamp: new Date().toISOString(),
  }),
});
const data = await response.json();`,
    python: `import requests

response = requests.post(
    "https://api.geofence.io/v1/measurements",
    headers={"Authorization": "Bearer VOTRE_CLE_API"},
    json={
        "parameterId": "param-123",
        "value": 24.5,
        "timestamp": "2026-05-26T10:30:00Z",
    },
)
print(response.json())`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://api.geofence.io/v1/measurements"))
    .header("Authorization", "Bearer VOTRE_CLE_API")
    .header("Content-Type", "application/json")
  .POST(HttpRequest.BodyPublishers.ofString("""
    {"parameterId":"param-123","value":24.5}
  """))
    .build();
HttpResponse<String> response = client.send(request, BodyHandlers.ofString());`,
  },
};

export const LOGOS_PARTENAIRES = [
  "TransEuro",
  "AgriSense",
  "InduTrack",
  "LogiFresh",
  "SecureIoT",
];

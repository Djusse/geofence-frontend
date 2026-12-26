/**
 * Génération des exports téléchargeables de la documentation API.
 *
 * Deux formats sont proposés depuis la page /documentation-api :
 *  - OpenAPI 3.1 (JSON) : importable dans Postman, Insomnia, Swagger UI,
 *    Bruno, ou exploitable pour générer un client typé ;
 *  - Markdown : lisible hors ligne, versionnable, diff-able dans une revue.
 *
 * Le catalogue est statique et dérivé de la même source que la page : il n'y a
 * donc aucun appel réseau, l'export fonctionne même hors ligne.
 *
 * Les corps d'exemple et les codes de succès sont alignés sur les DTO réels du
 * backend (`/v1`) : un champ inventé ici se traduirait par un 400 silencieux
 * ou un champ ignoré à l'ingestion.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Schémas des règles d'alerte — exportés dans OpenAPI (components/schemas)
// et dans la section Markdown dédiée.
// ─────────────────────────────────────────────────────────────────────────────

export const RULE_SCHEMAS = {
  // ── Paramètres NUMERIQUE ──────────────────────────────────────────────────

  SeuilSimple: {
    description:
      "Seuil fixe permanent. Déclenche une alerte dès qu'une valeur franchit le seuil. " +
      "Cas d'usage : niveau carburant < 20 %, température > 90 °C.",
    type: "object" as const,
    required: ["type", "direction", "valeur"],
    properties: {
      type:      { type: "string", enum: ["SEUIL_SIMPLE"], description: "Discriminant de la règle." },
      direction: { type: "string", enum: ["min", "max"], description: '"min" → alerte si valeur < seuil. "max" → alerte si valeur > seuil.' },
      valeur:    { type: "number", description: "Valeur numérique du seuil (dans l\'unité du paramètre)." },
    },
    example: { type: "SEUIL_SIMPLE", direction: "max", valeur: 90 },
  },

  SeuilDynamique: {
    description:
      "Seuils variables selon l'heure. Chaque plage horaire définit ses propres min/max. " +
      "Cas d'usage : tolérance élargie la nuit, seuil strict en heures de production.",
    type: "object" as const,
    required: ["type", "plagesHoraires"],
    properties: {
      type: { type: "string", enum: ["SEUIL_DYNAMIQUE"] },
      plagesHoraires: {
        type: "array",
        description: "Liste de plages. Les heures doivent couvrir les 24 h sans chevauchement.",
        items: {
          type: "object",
          required: ["heureDebut", "heureFin"],
          properties: {
            heureDebut: { type: "string", pattern: "^\\d{2}:\\d{2}$", example: "08:00", description: "Heure de début HH:mm." },
            heureFin:   { type: "string", pattern: "^\\d{2}:\\d{2}$", example: "18:00", description: "Heure de fin HH:mm. Si heureFin < heureDebut, la plage passe minuit." },
            valeurMin:  { type: "number", description: "Alerte si valeur < valeurMin pendant cette plage." },
            valeurMax:  { type: "number", description: "Alerte si valeur > valeurMax pendant cette plage." },
          },
        },
      },
    },
    example: {
      type: "SEUIL_DYNAMIQUE",
      plagesHoraires: [
        { heureDebut: "08:00", heureFin: "18:00", valeurMin: 15, valeurMax: 35 },
        { heureDebut: "18:01", heureFin: "07:59", valeurMin: 5,  valeurMax: 40 },
      ],
    },
  },

  Tendance: {
    description:
      "Détection de variation anormale dans une fenêtre glissante. " +
      "Cas d'usage : chute rapide du carburant (fuite), montée brusque de température (surchauffe).",
    type: "object" as const,
    required: ["type", "direction", "deltaValeur", "fenetreSecondes"],
    properties: {
      type:             { type: "string", enum: ["TENDANCE"] },
      direction:        { type: "string", enum: ["HAUSSE", "BAISSE", "VARIATION"], description: '"HAUSSE" : montée trop rapide. "BAISSE" : descente trop rapide. "VARIATION" : les deux.' },
      deltaValeur:      { type: "number", description: "Pourcentage de variation déclencheur (ex: 15 = 15 %)." },
      fenetreSecondes:  { type: "number", description: "Durée de la fenêtre d\'analyse en secondes (ex: 600 = 10 min)." },
    },
    example: { type: "TENDANCE", direction: "BAISSE", deltaValeur: 15, fenetreSecondes: 600 },
  },

  // ── Paramètres GEOSPATIAL ─────────────────────────────────────────────────

  ZoneCercle: {
    description:
      "Zone circulaire (geofence ronde). Déclenche si l'objet entre ou sort du cercle. " +
      "Cas d'usage : surveiller qu'un camion ne quitte pas la zone du dépôt.",
    type: "object" as const,
    required: ["nom", "centre", "rayonMetres", "regles"],
    properties: {
      nom:         { type: "string", description: "Nom lisible (affiché dans les alertes)." },
      centre:      { type: "object", description: "GeoJSON Point. coordinates = [longitude, latitude].", properties: { type: { type: "string", enum: ["Point"] }, coordinates: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 } } },
      rayonMetres: { type: "number", description: "Rayon du cercle en mètres." },
      regles:      { type: "array", items: { type: "object", properties: { type: { type: "string", enum: ["ENTREE", "SORTIE"] } } }, description: '"SORTIE" → alerte si l\'objet quitte le cercle. "ENTREE" → alerte si l\'objet entre (zone interdite).' },
    },
    example: {
      nom: "Dépôt Principal",
      centre: { type: "Point", coordinates: [11.518, 3.864] },
      rayonMetres: 500,
      regles: [{ type: "SORTIE" }],
    },
  },

  ZonePolygone: {
    description:
      "Zone polygonale (périmètre précis). Plus adapté que le cercle pour les zones aux contours irréguliers. " +
      "Le premier et le dernier point du tableau doivent être identiques (polygone fermé GeoJSON).",
    type: "object" as const,
    required: ["nom", "polygone", "regles"],
    properties: {
      nom:     { type: "string", description: "Nom lisible de la zone." },
      polygone: { type: "object", description: "GeoJSON Polygon. coordinates[0] = tableau de points [lng, lat], fermé.", properties: { type: { type: "string", enum: ["Polygon"] }, coordinates: { type: "array" } } },
      regles:  { type: "array", items: { type: "object", properties: { type: { type: "string", enum: ["ENTREE", "SORTIE"] } } } },
    },
    example: {
      nom: "Zone Industrielle Ouest",
      polygone: { type: "Polygon", coordinates: [[[11.500, 3.850], [11.550, 3.850], [11.550, 3.900], [11.500, 3.900], [11.500, 3.850]]] },
      regles: [{ type: "SORTIE" }],
    },
  },

  TrajetPredefini: {
    description:
      "Suivi d'itinéraire. Déclenche si l'objet s'éloigne de la ligne de plus de toleranceMetres. " +
      "Cas d'usage : tournées de livraison, convois, transport scolaire.",
    type: "object" as const,
    required: ["nom", "toleranceMetres", "ligne"],
    properties: {
      nom:              { type: "string", description: "Nom du trajet (affiché dans les alertes)." },
      toleranceMetres:  { type: "number", description: "Distance maximale autorisée par rapport à la ligne en mètres." },
      ligne:            { type: "object", description: "GeoJSON LineString. coordinates = suite de points [longitude, latitude].", properties: { type: { type: "string", enum: ["LineString"] }, coordinates: { type: "array" } } },
    },
    example: {
      nom: "Tournée Centre-Ville A",
      toleranceMetres: 150,
      ligne: { type: "LineString", coordinates: [[11.500, 3.850], [11.510, 3.860], [11.525, 3.872], [11.540, 3.885]] },
    },
  },

  // ── Paramètres STRING ─────────────────────────────────────────────────────

  ConfigurationString: {
    description:
      "Valeurs discrètes et alertes sur états critiques. " +
      "Toute valeur hors de valeursAutorisees est rejetée (400). " +
      "Cas d'usage : statut machine (EN_MARCHE/ARRET/EN_PANNE), état porte (OUVERTE/FERMEE/FORCEE).",
    type: "object" as const,
    required: ["valeursAutorisees"],
    properties: {
      valeursAutorisees:    { type: "array", items: { type: "string" }, description: "Liste exhaustive des valeurs acceptées." },
      valeursDeclenchantes: { type: "array", items: { type: "string" }, description: "Sous-ensemble qui déclenche une alerte immédiate. Si absent : surveillance passive, aucune alerte." },
    },
    example: {
      valeursAutorisees: ["EN_MARCHE", "ARRET", "EN_PANNE"],
      valeursDeclenchantes: ["EN_PANNE"],
    },
  },
} as const;

export interface DocEndpoint {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  summary: string;
  auth: "none" | "jwt" | "platform" | "device";
  tag: string;
  /** Corps de requête d'exemple, déjà sérialisé en JSON. */
  body?: string;
  /** Code HTTP de succès réellement renvoyé par le contrôleur. */
  successStatus?: string;
  /** Nom du champ fichier lorsque le corps est un multipart/form-data. */
  multipartField?: string;
}

export const API_DOC_ENDPOINTS: DocEndpoint[] = [
  // ── Authentification ──────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/auth/register",
    summary:
      "Créer un compte. Particulier : prenom + nom ; plateforme : nomPlateforme + prenomAdmin/nomAdmin",
    auth: "none",
    tag: "Authentification",
    successStatus: "201",
    body: `{
  "email": "ops@votre-saas.com",
  "motDePasse": "MotDePasseSecurise123!",
  "confirmationMotDePasse": "MotDePasseSecurise123!",
  "acceptationCGU": true,
  "nomPlateforme": "Ma Société de Logistique",
  "secteurActivite": "logistique",
  "prenomAdmin": "Marc",
  "nomAdmin": "Martin"
}`,
  },
  {
    method: "POST",
    path: "/v1/auth/verify-email",
    summary: "Valider l'adresse email avec le jeton reçu",
    auth: "none",
    tag: "Authentification",
    body: '{ "token": "jeton-recu-par-email" }',
  },
  {
    method: "POST",
    path: "/v1/auth/resend-verification",
    summary: "Renvoyer l'email de vérification",
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com" }',
  },
  {
    method: "POST",
    path: "/v1/auth/login",
    summary: "Obtenir un jeton JWT (réponse : token, tokenExpireAt, utilisateur { id, email, role, plateformeId, preferences… })",
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com", "motDePasse": "motdepasse" }',
  },
  {
    method: "POST",
    path: "/v1/auth/mot-de-passe-oublie",
    summary: "Demander la réinitialisation du mot de passe",
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com" }',
  },
  {
    method: "POST",
    path: "/v1/auth/reinitialiser-mot-de-passe",
    summary: "Définir un nouveau mot de passe avec le jeton",
    auth: "none",
    tag: "Authentification",
    successStatus: "204",
    body: '{ "token": "jeton-recu-par-email", "nouveauMotDePasse": "nouveau-mot-de-passe" }',
  },
  { method: "GET", path: "/v1/auth/me", summary: "Profil de la session courante", auth: "jwt", tag: "Authentification" },
  { method: "POST", path: "/v1/auth/refresh", summary: "Renouveler le jeton JWT", auth: "jwt", tag: "Authentification" },
  {
    method: "POST",
    path: "/v1/auth/logout",
    summary: "Révoquer le jeton courant",
    auth: "jwt",
    tag: "Authentification",
    successStatus: "204",
  },

  // ── Objets ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets", summary: "Lister les objets (paginé, filtres recherche/statut)", auth: "jwt", tag: "Objets" },
  {
    method: "POST",
    path: "/v1/objets",
    summary: "Créer un objet et son dispositif (nom requis)",
    auth: "jwt",
    tag: "Objets",
    successStatus: "201",
    body: `{
  "nom": "Camion de Livraison 102",
  "description": "Flotte Île-de-France",
  "type": "Camion",
  "typeAppareil": "mobile_app",
  "transmissionIntervalSeconds": 30
}

/* Avec dispositif physique */
{
  "nom": "Capteur Entrepôt A",
  "type": "Capteur",
  "typeAppareil": "hardware_sensor",
  "cleActivation": "GF-XXXX-XXXX-XXXX"
}`,
  },
  { method: "GET", path: "/v1/objets/{objetId}", summary: "Détail d'un objet", auth: "jwt", tag: "Objets" },
  {
    method: "PUT",
    path: "/v1/objets/{objetId}",
    summary: "Mettre à jour nom, description, type (nom requis)",
    auth: "jwt",
    tag: "Objets",
    body: '{ "nom": "Camion 102 — Lyon", "description": "Affecté au dépôt de Lyon", "type": "Camion" }',
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}",
    summary: "Supprimer un objet",
    auth: "jwt",
    tag: "Objets",
    successStatus: "204",
  },

  // ── Paramètres ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/parametres", summary: "Lister les paramètres", auth: "jwt", tag: "Paramètres" },
  { method: "GET", path: "/v1/objets/{objetId}/parametres/{parametreId}", summary: "Détail d'un paramètre", auth: "jwt", tag: "Paramètres" },
  {
    method: "POST",
    path: "/v1/objets/{objetId}/parametres",
    summary: "Créer un paramètre (nom, type, derniereValeur, regles|configuration)",
    auth: "jwt",
    tag: "Paramètres",
    successStatus: "201",
    body: `{
  "nom": "Niveau carburant",
  "type": "NUMERIQUE",
  "regles": [
    { "type": "SEUIL_SIMPLE", "direction": "min", "valeur": 20 },
    {
      "type": "SEUIL_DYNAMIQUE",
      "plagesHoraires": [
        { "heureDebut": "08:00", "heureFin": "18:00", "valeurMin": 25, "valeurMax": 100 },
        { "heureDebut": "18:01", "heureFin": "07:59", "valeurMin": 10, "valeurMax": 100 }
      ]
    },
    { "type": "TENDANCE", "direction": "BAISSE", "deltaValeur": 15, "fenetreSecondes": 600 }
  ]
}

/* Exemple STRING */
{
  "nom": "Statut porte",
  "type": "CHAINE",
  "configuration": {
    "valeursAutorisees": ["OUVERTE", "FERMEE", "FORCEE"],
    "valeursDeclenchantes": ["FORCEE"]
  }
}

/* Exemple GEOSPATIAL — cercle + polygone + trajet */
{
  "nom": "Position GPS",
  "type": "GEOSPATIAL",
  "configuration": {
    "zonesCercle": [
      {
        "nom": "Dépôt",
        "centre": { "type": "Point", "coordinates": [11.518, 3.864] },
        "rayonMetres": 500,
        "regles": [{ "type": "SORTIE" }]
      }
    ],
    "zonesPolygone": [
      {
        "nom": "Zone Interdite",
        "polygone": {
          "type": "Polygon",
          "coordinates": [[[11.490, 3.840], [11.510, 3.840], [11.510, 3.860], [11.490, 3.860], [11.490, 3.840]]]
        },
        "regles": [{ "type": "ENTREE" }]
      }
    ],
    "trajetPredefini": {
      "nom": "Tournée A",
      "toleranceMetres": 150,
      "ligne": { "type": "LineString", "coordinates": [[11.500, 3.850], [11.520, 3.870], [11.540, 3.885]] }
    }
  }
}`,
  },
  {
    method: "PUT",
    path: "/v1/objets/{objetId}/parametres/{parametreId}",
    summary: "Mettre à jour le nom, la valeur ou les règles d'un paramètre",
    auth: "jwt",
    tag: "Paramètres",
    body: '{ "nom": "Température moteur", "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 32 }] }',
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}/parametres/{parametreId}",
    summary: "Supprimer un paramètre",
    auth: "jwt",
    tag: "Paramètres",
    successStatus: "204",
  },

  // ── Appareil ──────────────────────────────────────────────────────────────
  { method: "GET",   path: "/v1/objets/{objetId}/appareil", summary: "Récupérer cleAPI, lienEnvoi, typeAppareil et intervalle d'envoi", auth: "jwt", tag: "Appareil" },
  { method: "POST",  path: "/v1/objets/{objetId}/appareil/regenerer-cle", summary: "Régénérer la clé dispositif (invalide l'ancienne)", auth: "jwt", tag: "Appareil" },
  { method: "POST",  path: "/v1/objets/{objetId}/appareil/qr-token", summary: "Générer un jeton de configuration mobile (QR code) : jeton, urlConfiguration, expireLe", auth: "jwt", tag: "Appareil" },
  { method: "GET",   path: "/v1/config-mobile/{token}", summary: "Récupérer la configuration mobile à partir du jeton du QR (public, 404 si inconnu, 410 si expiré)", auth: "none", tag: "Appareil" },
  {
    method: "PATCH",
    path: "/v1/objets/{objetId}/appareil",
    summary: "Changer le type de dispositif (mobile_app / hardware_sensor), l'intervalle d'envoi ou la clé d'activation du boîtier",
    auth: "jwt",
    tag: "Appareil",
    body: `{
  "typeAppareil": "hardware_sensor",
  "transmissionIntervalSeconds": 30,
  "cleActivation": "GF-XXXX-XXXX-XXXX"
}

/* Changer uniquement l'intervalle (mode mobile) */
{ "transmissionIntervalSeconds": 60 }

/* Passer en dispositif physique */
{ "typeAppareil": "hardware_sensor", "cleActivation": "GF-ABCD-1234-EFGH" }`,
  },

  // ── Mesures ───────────────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/mesures/{objetId}",
    summary: "Envoyer une mesure unique (timestamp, pas horodatage)",
    auth: "device",
    tag: "Mesures",
    body: `{
  "parametreId": "uuid-du-parametre",
  "parametreNom": "temperature",
  "valeur": 28.5,
  "timestamp": "2026-06-09T10:30:00Z",
  "metadonnees": { "batterie": 87 }
}`,
  },
  {
    method: "POST",
    path: "/v1/mesures/{objetId}/lot",
    summary: "Envoyer un lot (50 mesures max, traitement mesure par mesure)",
    auth: "device",
    tag: "Mesures",
    body: `{
  "mesures": [
    { "parametreId": "uuid-parametre-1", "parametreNom": "temperature", "valeur": 24.5, "timestamp": "2026-06-09T10:30:00Z" },
    { "parametreId": "uuid-parametre-2", "parametreNom": "humidite", "valeur": 42.0, "timestamp": "2026-06-09T10:31:00Z" }
  ]
}`,
  },
  {
    method: "GET",
    path: "/v1/mesures/{objetId}/ping",
    summary: "Tester la connexion sans enregistrer (réponse : { ok: true })",
    auth: "device",
    tag: "Mesures",
  },
  {
    method: "GET",
    path: "/v1/objets/{objetId}/mesures",
    summary: "Historique des mesures (parametreId, dateDebut, dateFin requis ; limite max 1000)",
    auth: "jwt",
    tag: "Mesures",
  },

  // ── Géospatial ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/position", summary: "Dernière position GPS", auth: "jwt", tag: "Géospatial" },
  { method: "GET", path: "/v1/objets/{objetId}/historique", summary: "Trajet GPS horodaté", auth: "jwt", tag: "Géospatial" },
  { method: "GET", path: "/v1/objets/{objetId}/eta", summary: "ETA vers la fin du trajet prédéfini", auth: "jwt", tag: "Géospatial" },

  // ── Alertes ───────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/alertes", summary: "Lister les alertes (paginées ; filtres objetId, parametreId, severite = info|avertissement|critique, estLue, dateDebut, dateFin)", auth: "jwt", tag: "Alertes" },
  { method: "GET", path: "/v1/alertes/{alerteId}", summary: "Détail d'une alerte", auth: "jwt", tag: "Alertes" },
  {
    method: "PATCH",
    path: "/v1/alertes/{alerteId}",
    summary: "Mettre à jour le statut de lecture (estLue requis)",
    auth: "jwt",
    tag: "Alertes",
    body: '{ "estLue": true }',
  },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-lue", summary: "Marquer comme lue", auth: "jwt", tag: "Alertes" },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-non-lue", summary: "Marquer comme non lue", auth: "jwt", tag: "Alertes" },
  {
    method: "POST",
    path: "/v1/alertes/marquer-toutes-lues",
    summary: "Tout marquer comme lu",
    auth: "jwt",
    tag: "Alertes",
    successStatus: "204",
  },
  {
    method: "DELETE",
    path: "/v1/alertes/{alerteId}",
    summary: "Supprimer une alerte",
    auth: "jwt",
    tag: "Alertes",
    successStatus: "204",
  },

  // ── Abonnement ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/abonnement", summary: "Abonnement courant", auth: "jwt", tag: "Abonnement" },
  { method: "GET", path: "/v1/abonnement/historique", summary: "Historique des changements de plan", auth: "jwt", tag: "Abonnement" },
  {
    method: "POST",
    path: "/v1/abonnement/changer-plan",
    summary: "Changer de formule (nouveauPlanId requis)",
    auth: "jwt",
    tag: "Abonnement",
    body: `{
  "nouveauPlanId": "plan-particulier-standard"
}

/* IDs disponibles via GET /v1/plans :
   plan-particulier-gratuit
   plan-particulier-standard
   plan-particulier-premium
   plan-plateforme-gratuit
   plan-plateforme-business
   plan-plateforme-enterprise
   Filtrer par type : GET /v1/plans?typePlan=plateforme
   Les plans créés ou modifiés par l'administrateur s'appliquent immédiatement. */`,
  },
  { method: "GET", path: "/v1/plans", summary: "Catalogue des plans (public, filtre typePlan)", auth: "none", tag: "Abonnement" },

  // ── Profil ────────────────────────────────────────────────────────────────
  {
    method: "PATCH",
    path: "/v1/profil",
    summary: "Mettre à jour prénom et nom",
    auth: "jwt",
    tag: "Profil",
    body: '{ "prenom": "Marie", "nom": "Dupont" }',
  },
  {
    method: "PATCH",
    path: "/v1/profil/preferences",
    summary: "Langue, fuseau, notifications, thème",
    auth: "jwt",
    tag: "Profil",
    body: `{
  "langue": "fr",
  "fuseauHoraire": "Africa/Lagos",
  "notificationsEmail": true,
  "resumeJournalier": true,
  "theme": "sombre"
}`,
  },
  {
    method: "POST",
    path: "/v1/profil/changer-mot-de-passe",
    summary: "Changer le mot de passe (confirmation obligatoire)",
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
    body: `{
  "motDePasseActuel": "ancien-mot-de-passe",
  "nouveauMotDePasse": "nouveau-mot-de-passe",
  "confirmationMotDePasse": "nouveau-mot-de-passe"
}`,
  },
  {
    method: "POST",
    path: "/v1/profil/changer-email",
    summary: "Changer l'adresse email (mot de passe requis)",
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
    body: '{ "motDePasse": "mot-de-passe-actuel", "nouvelEmail": "nouvelle.adresse@example.com" }',
  },
  { method: "GET", path: "/v1/profil/sessions", summary: "Sessions et historique de connexion", auth: "jwt", tag: "Profil" },
  {
    method: "POST",
    path: "/v1/profil/sessions/deconnecter-autres",
    summary: "Révoquer les autres sessions",
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
  },
  {
    method: "DELETE",
    path: "/v1/profil",
    summary: "Supprimer le compte (mot de passe requis)",
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
    body: '{ "motDePasse": "mot-de-passe-actuel" }',
  },

  // ── Photos ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/photos", summary: "Lister les photos d'un objet", auth: "jwt", tag: "Photos" },
  {
    method: "POST",
    path: "/v1/objets/{objetId}/photos",
    summary: "Uploader une photo (multipart/form-data, champ file)",
    auth: "jwt",
    tag: "Photos",
    successStatus: "201",
    multipartField: "file",
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}/photos/{photoId}",
    summary: "Supprimer une photo",
    auth: "jwt",
    tag: "Photos",
    successStatus: "204",
  },

  // ── Export et rapports ────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/export/mesures",
    summary: "Exporter des mesures (parametreIds + plageDate requis)",
    auth: "jwt",
    tag: "Export et rapports",
    body: `{
  "parametreIds": ["uuid-parametre"],
  "plageDate": { "debut": "2026-06-01T00:00:00Z", "fin": "2026-06-09T23:59:59Z" },
  "limite": 10000,
  "inclureMetadonnees": true
}`,
  },
  {
    method: "POST",
    path: "/v1/rapports/generer",
    summary: "Générer un rapport à la demande (portee + plageDate requis ; compte plateforme : portee = plateforme uniquement)",
    auth: "jwt",
    tag: "Export et rapports",
    body: `{
  "portee": "plateforme",
  "plageDate": { "debut": "2026-06-01T00:00:00Z", "fin": "2026-06-09T23:59:59Z" },
  "parametreIds": ["uuid-parametre"],
  "objetIds": ["uuid-objet"],
  "inclureStatistiques": true,
  "inclureSeries": true,
  "inclureAlertes": true
}`,
  },
  { method: "GET", path: "/v1/rapports/planifies", summary: "Lister les rapports planifiés", auth: "jwt", tag: "Export et rapports" },
  {
    method: "POST",
    path: "/v1/rapports/planifies",
    summary: "Créer un rapport planifié (titre, portee, frequence, format, emailDestinataire)",
    auth: "jwt",
    tag: "Export et rapports",
    successStatus: "201",
    body: `{
  "titre": "Résumé hebdomadaire plateforme",
  "portee": "plateforme",
  "frequence": "hebdomadaire",
  "format": "csv",
  "emailDestinataire": "admin@votre-saas.com"
}`,
  },
  {
    method: "PATCH",
    path: "/v1/rapports/planifies/{reportId}",
    summary: "Modifier ou suspendre un rapport planifié (estActif)",
    auth: "jwt",
    tag: "Export et rapports",
    body: '{ "estActif": false }',
  },
  {
    method: "DELETE",
    path: "/v1/rapports/planifies/{reportId}",
    summary: "Supprimer un rapport planifié",
    auth: "jwt",
    tag: "Export et rapports",
    successStatus: "204",
  },

  // ── Instanciation B2B ─────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/instances",
    summary:
      "Instancier un objet depuis un template (rôle DEVELOPER requis ; renvoie objetId, cleAPI, configurationMobile)",
    auth: "platform",
    tag: "Instanciation",
    successStatus: "201",
    body: `{
  "typeObjetId": "uuid-du-template",
  "nom": "Camion client 102",
  "identifiantUtilisateur": "client_9821",
  "parametres": [
    {
      "nom": "Niveau carburant",
      "type": "NUMERIQUE",
      "regles": [
        { "type": "SEUIL_SIMPLE", "direction": "min", "valeur": 20 },
        { "type": "TENDANCE", "direction": "BAISSE", "deltaValeur": 15, "fenetreSecondes": 600 }
      ]
    },
    {
      "nom": "Température cargo",
      "type": "NUMERIQUE",
      "regles": [
        {
          "type": "SEUIL_DYNAMIQUE",
          "plagesHoraires": [
            { "heureDebut": "08:00", "heureFin": "18:00", "valeurMin": 2, "valeurMax": 8 },
            { "heureDebut": "18:01", "heureFin": "07:59", "valeurMin": 0, "valeurMax": 10 }
          ]
        }
      ]
    },
    {
      "nom": "Position GPS",
      "type": "GEOSPATIAL",
      "configuration": {
        "zonesCercle": [
          {
            "nom": "Dépôt Principal",
            "centre": { "type": "Point", "coordinates": [11.518, 3.864] },
            "rayonMetres": 500,
            "regles": [{ "type": "SORTIE" }]
          }
        ],
        "zonesPolygone": [
          {
            "nom": "Zone Interdite",
            "polygone": {
              "type": "Polygon",
              "coordinates": [[[11.490, 3.840], [11.510, 3.840], [11.510, 3.860], [11.490, 3.860], [11.490, 3.840]]]
            },
            "regles": [{ "type": "ENTREE" }]
          }
        ],
        "trajetPredefini": {
          "nom": "Tournée Centre-Ville A",
          "toleranceMetres": 150,
          "ligne": {
            "type": "LineString",
            "coordinates": [[11.500, 3.850], [11.515, 3.862], [11.530, 3.875], [11.540, 3.885]]
          }
        }
      }
    },
    {
      "nom": "Statut moteur",
      "type": "STRING",
      "configuration": {
        "valeursAutorisees": ["EN_MARCHE", "ARRET", "EN_PANNE", "SURCHAUFFE"],
        "valeursDeclenchantes": ["EN_PANNE", "SURCHAUFFE"]
      }
    }
  ]
}`,
  },

  // ── Plateforme ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/plateforme", summary: "Informations de la plateforme", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/statistiques", summary: "Statistiques de l'organisation", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/appareils-inactifs", summary: "Dispositifs sans mesure récente", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/templates", summary: "Lister les templates", auth: "jwt", tag: "Plateforme" },
  {
    method: "POST",
    path: "/v1/plateforme/templates",
    summary: "Créer un template (nom, description, typesParametres)",
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "201",
    body: `{
  "nom": "Véhicule flotte",
  "description": "Capteurs standard",
  "typesParametres": [
    { "nom": "Position GPS", "type": "GEOSPATIAL", "obligatoire": true, "capteurMobileId": "gps_position" },
    { "nom": "Température", "type": "NUMERIQUE", "obligatoire": true, "unite": "°C" }
  ]
}`,
  },
  {
    method: "PATCH",
    path: "/v1/plateforme/templates/{templateId}",
    summary: "Modifier un template (champs partiels acceptés)",
    auth: "jwt",
    tag: "Plateforme",
    body: '{ "nom": "Véhicule flotte v2", "description": "Ajout capteur humidité" }',
  },
  {
    method: "DELETE",
    path: "/v1/plateforme/templates/{templateId}",
    summary: "Supprimer un template",
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "204",
  },
  { method: "GET", path: "/v1/plateforme/webhook", summary: "Configuration webhook actuelle", auth: "jwt", tag: "Plateforme" },
  {
    method: "PATCH",
    path: "/v1/plateforme/webhook",
    summary: "Configurer URL, secret, activation, relances et alerte email",
    auth: "jwt",
    tag: "Plateforme",
    body: `{
  "url": "https://votre-app.com/webhooks/geofence",
  "secret": "votre-secret-hmac",
  "estActive": true,
  "nombreTentativesMax": 3,
  "alerteEmailApresEchec": true
}`,
  },
  { method: "POST", path: "/v1/plateforme/webhook/test", summary: "Tester l'URL webhook (succes/codeHttp/message)", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/webhook/livraisons", summary: "Historique des livraisons", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/cles-api", summary: "Lister les clés API (gf_org_…, valeur masquée)", auth: "jwt", tag: "Plateforme" },
  {
    method: "POST",
    path: "/v1/plateforme/cles-api",
    summary: "Créer une clé API (nom requis ; cleComplete visible une seule fois)",
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "201",
    body: '{ "nom": "Production ERP", "expireAt": "2027-12-31T23:59:59Z" }',
  },
  {
    method: "DELETE",
    path: "/v1/plateforme/cles-api/{keyId}",
    summary: "Révoquer une clé API",
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "204",
  },
];

const SECURITY_SCHEMES = {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "Jeton obtenu via POST /v1/auth/login.",
  },
  platformApiKey: {
    type: "apiKey",
    in: "header",
    name: "X-Platform-Api-Key",
    description:
      "Clé de plateforme (préfixe gf_org_) créée via POST /v1/plateforme/cles-api. Le filtre ne l'honore que si la valeur commence par gf_org_.",
  },
  platformBearer: {
    type: "http",
    scheme: "bearer",
    description: "Variante : Authorization: Bearer gf_org_… (même clé de plateforme).",
  },
  deviceApiKey: {
    type: "apiKey",
    in: "header",
    name: "X-Api-Key",
    description: "Clé dispositif (préfixe dev_), fournie par GET /v1/objets/{objetId}/appareil.",
  },
  deviceApiKeyQuery: {
    type: "apiKey",
    in: "query",
    name: "apiKey",
    description: "Variante : ?apiKey=dev_… pour les clients qui ne peuvent pas définir d'en-tête.",
  },
} as const;

function securityFor(auth: DocEndpoint["auth"]): Array<Record<string, string[]>> | undefined {
  if (auth === "jwt") return [{ bearerAuth: [] }];
  if (auth === "platform") return [{ platformApiKey: [] }, { platformBearer: [] }];
  if (auth === "device") return [{ deviceApiKey: [] }, { deviceApiKeyQuery: [] }];
  return undefined;
}

/** Convertit `/v1/objets/{objetId}` en chemin OpenAPI (même syntaxe). */
function toOpenApiPath(path: string): string {
  return path;
}

/**
 * Les chemins du catalogue portent déjà le préfixe `/v1`. Or `NEXT_PUBLIC_API_URL`
 * vaut par défaut `http://localhost:8080/v1`, lui aussi suffixé : concaténer les
 * deux produisait `http://localhost:8080/v1/v1/auth/login`, donc un 404 sur
 * chaque requête d'une collection importée dans Postman/Insomnia.
 * On retire donc le suffixe `/v1` de l'URL de serveur (et on retombe sur `/`
 * — même origine — si l'URL ne contient plus rien, OpenAPI exigeant une valeur).
 */
function toServerUrl(baseUrl: string): string {
  const trimmed = (baseUrl ?? "").trim().replace(/\/+$/, "");
  const root = trimmed.replace(/\/v1$/, "");
  return root === "" ? "/" : root;
}

function parametersFor(path: string): Array<Record<string, unknown>> {
  const params: Array<Record<string, unknown>> = [];
  const re = /\{([^}]+)\}/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(path)) !== null) {
    params.push({
      name: match[1],
      in: "path",
      required: true,
      schema: { type: "string" },
    });
  }
  return params;
}

export interface OpenApiOptions {
  baseUrl: string;
  title?: string;
  version?: string;
}

/** Construit un document OpenAPI 3.1 complet à partir du catalogue. */
export function buildOpenApiDocument({ baseUrl, title, version }: OpenApiOptions) {
  const paths: Record<string, Record<string, unknown>> = {};

  for (const endpoint of API_DOC_ENDPOINTS) {
    const key = toOpenApiPath(endpoint.path);
    if (!paths[key]) paths[key] = {};

    const success = endpoint.successStatus ?? "200";
    const responses: Record<string, unknown> = {
      [success]: {
        description: success === "204" ? "Succès, sans contenu" : "Succès",
      },
    };
    // Un DELETE en 204 n'a ni corps ni erreurs de validation de corps.
    if (success !== "204") {
      responses["400"] = { description: "Requête invalide (corps ou paramètres)" };
    }
    responses["401"] = { description: "Jeton ou clé absent, invalide ou expiré" };
    responses["403"] = { description: "Droits insuffisants" };
    responses["404"] = { description: "Ressource introuvable" };
    responses["409"] = { description: "Conflit (doublon)" };
    responses["500"] = { description: "Erreur serveur" };

    const operation: Record<string, unknown> = {
      summary: endpoint.summary,
      tags: [endpoint.tag],
      operationId: `${endpoint.method.toLowerCase()}${key
        .replace(/[{}]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/_+$/, "")}`,
      responses,
    };

    const params = parametersFor(endpoint.path);
    if (params.length > 0) operation.parameters = params;

    const security = securityFor(endpoint.auth);
    if (security) operation.security = security;

    if (endpoint.multipartField) {
      operation.requestBody = {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: [endpoint.multipartField],
              properties: {
                [endpoint.multipartField]: { type: "string", format: "binary" },
              },
            },
          },
        },
      };
    } else if (endpoint.body && ["POST", "PUT", "PATCH", "DELETE"].includes(endpoint.method)) {
      let example: unknown = {};
      try {
        example = JSON.parse(endpoint.body);
      } catch {
        example = {};
      }
      operation.requestBody = {
        required: true,
        content: { "application/json": { schema: { type: "object" }, example } },
      };
    }

    paths[key][endpoint.method.toLowerCase()] = operation;
  }

  const tags = Array.from(new Set(API_DOC_ENDPOINTS.map((e) => e.tag))).map((name) => ({ name }));

  return {
    openapi: "3.1.0",
    info: {
      title: title ?? "Yowfencer API",
      version: version ?? "1.0.0",
      description:
        "API REST de supervision temps réel : objets connectés, paramètres, règles d'alerte, mesures et webhooks. Les erreurs /v1 suivent l'enveloppe { message, code, statut, details }.",
      license: { name: "Propriétaire" },
    },
    // Les chemins incluent déjà `/v1`, donc l'URL de serveur doit être la racine.
    servers: [{ url: toServerUrl(baseUrl), description: "Serveur Yowfencer (les chemins incluent /v1)" }],
    tags,
    paths,
    components: {
      securitySchemes: SECURITY_SCHEMES,
      schemas: {
        // ── Règles NUMERIQUE ────────────────────────────────────────────────
        SeuilSimple:     RULE_SCHEMAS.SeuilSimple,
        SeuilDynamique:  RULE_SCHEMAS.SeuilDynamique,
        Tendance:        RULE_SCHEMAS.Tendance,
        // ── Règles GEOSPATIAL ───────────────────────────────────────────────
        ZoneCercle:      RULE_SCHEMAS.ZoneCercle,
        ZonePolygone:    RULE_SCHEMAS.ZonePolygone,
        TrajetPredefini: RULE_SCHEMAS.TrajetPredefini,
        // ── Configuration STRING ────────────────────────────────────────────
        ConfigurationString: RULE_SCHEMAS.ConfigurationString,
        // ── Enveloppe d'erreur ──────────────────────────────────────────────
        ErrorEnvelope: {
          description: "Enveloppe commune à toutes les erreurs /v1.",
          type: "object",
          properties: {
            message: { type: "string", description: "Description lisible." },
            code:    { type: "string", description: "BAD_REQUEST | VALIDATION_ERROR | AUTHENTICATION_ERROR | INTERNAL_ERROR | <NOM_STATUT_HTTP>" },
            statut:  { type: "integer", description: "Code HTTP." },
            details: { type: "object", additionalProperties: { type: "array", items: { type: "string" } }, description: "Champs en erreur → liste de messages (validation uniquement)." },
          },
          example: { message: "Le champ email est invalide.", code: "VALIDATION_ERROR", statut: 400, details: { email: ["format invalide"] } },
        },
        // ── Réponse mesure ──────────────────────────────────────────────────
        MeasurementResponse: {
          description: "Réponse à POST /v1/mesures/{objetId}.",
          type: "object",
          properties: {
            accepte:              { type: "boolean" },
            mesureId:             { type: "string", format: "uuid" },
            alertesDeclenchees:   { type: "integer", description: "Nombre d'alertes créées par le moteur de règles." },
          },
        },
      },
    },
  };
}

/** Sérialise le document OpenAPI en JSON lisible. */
export function buildOpenApiJson(options: OpenApiOptions): string {
  return `${JSON.stringify(buildOpenApiDocument(options), null, 2)}\n`;
}

const AUTH_LABEL: Record<DocEndpoint["auth"], string> = {
  none: "Aucune",
  jwt: "JWT (Bearer)",
  platform: "Clé plateforme (X-Platform-Api-Key ou Bearer gf_org_…)",
  device: "Clé dispositif (X-Api-Key ou ?apiKey=)",
};

/** Produit la documentation en Markdown, groupée par domaine fonctionnel. */
export function buildMarkdown(options: OpenApiOptions): string {
  const { baseUrl, title, version } = options;
  const now = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push(`# ${title ?? "Yowfencer API"} — Référence`);
  lines.push("");
  lines.push(`Version : ${version ?? "1.0.0"}  `);
  lines.push(`Exportée le : ${now}  `);
  lines.push(`URL de base : \`${toServerUrl(baseUrl)}\` (les chemins ci-dessous incluent le préfixe \`/v1\`)`);
  lines.push("");
  // Les schémas sont présentés une seule fois, en préambule. La section
  // fonctionnelle « Authentification » qui suit ne liste que les routes.
  lines.push("## Schémas d'authentification");
  lines.push("");
  lines.push("| Type | Mécanisme |");
  lines.push("|---|---|");
  lines.push("| JWT utilisateur | `Authorization: Bearer <jwt>` — obtenu via `POST /v1/auth/login` |");
  lines.push("| Clé plateforme | `X-Platform-Api-Key: gf_org_…` ou `Authorization: Bearer gf_org_…` — créée via `POST /v1/plateforme/cles-api` (valeur complète visible une seule fois) |");
  lines.push("| Clé dispositif | `X-Api-Key: dev_…` ou `?apiKey=dev_…` — fournie par `GET /v1/objets/{objetId}/appareil` |");
  lines.push("");
  lines.push("Les erreurs de la façade `/v1` renvoient `{ \"message\", \"code\", \"statut\", \"details\" }`.");
  lines.push("");

  const tags = Array.from(new Set(API_DOC_ENDPOINTS.map((e) => e.tag)));
  for (const tag of tags) {
    lines.push(`## ${tag}`);
    lines.push("");

    // Résumé narratif pour la section Plateforme
    if (tag === "Plateforme") {
      lines.push("### Workflow B2B — séquence recommandée");
      lines.push("");
      lines.push("1. `POST /v1/auth/register` avec `nomPlateforme`, `secteurActivite`, `prenomAdmin`, `nomAdmin` (un compte est « plateforme » dès que `nomPlateforme` est renseigné) → vérifier l'email");
      lines.push("2. `POST /v1/auth/login` → JWT");
      lines.push("3. `POST /v1/plateforme/templates` → templateId (réutilisable)");
      lines.push("4. `POST /v1/plateforme/cles-api` → `cleComplete` (gf_org_…, visible une seule fois, stocker côté serveur)");
      lines.push("5. `POST /v1/instances` avec `X-Platform-Api-Key: gf_org_…` → `objetId` + `dispositif.cleAPI` (dev_…)");
      lines.push("6. `GET /v1/objets/{objetId}/parametres` avec JWT → `parametreId` pour chaque paramètre");
      lines.push("7. `PATCH /v1/objets/{objetId}/appareil` → modifier `transmissionIntervalSeconds` si besoin");
      lines.push("8. `POST /v1/mesures/{objetId}` avec `X-Api-Key: dev_…` → envoyer des mesures");
      lines.push("9. `PATCH /v1/plateforme/webhook` → recevoir les alertes en temps réel");
      lines.push("");
      lines.push("> **Sécurité** : ne jamais exposer `gf_org_…` côté client. `dev_…` est destiné aux capteurs/apps mobiles.");
      lines.push("");
    }

    // Résumé narratif pour la section Instanciation
    if (tag === "Instanciation") {
      lines.push("Les paramètres passés dans `parametres[]` sont créés sur l'objet à l'instanciation.");
      lines.push("Si la liste est vide, l'objet hérite des paramètres et règles du template. Les paramètres fournis surchargent ceux du template portant le même nom.");
      lines.push("");
    }
    lines.push("| Méthode | Chemin | Description | Succès | Authentification |");
    lines.push("|---|---|---|---|---|");
    for (const endpoint of API_DOC_ENDPOINTS.filter((e) => e.tag === tag)) {
      lines.push(
        `| \`${endpoint.method}\` | \`${endpoint.path}\` | ${endpoint.summary} | ${endpoint.successStatus ?? "200"} | ${AUTH_LABEL[endpoint.auth]} |`
      );
    }
    lines.push("");

    for (const endpoint of API_DOC_ENDPOINTS.filter((e) => e.tag === tag && (e.body || e.multipartField))) {
      lines.push(`### ${endpoint.method} ${endpoint.path}`);
      lines.push("");
      lines.push("```json");
      lines.push(
        endpoint.multipartField
          ? `// multipart/form-data — champ « ${endpoint.multipartField} » de type fichier binaire`
          : (endpoint.body as string)
      );
      lines.push("```");
      lines.push("");
    }
  }

  lines.push("## Codes de statut");
  lines.push("");
  lines.push("| Code | Signification |");
  lines.push("|---|---|");
  lines.push("| 200 | Succès |");
  lines.push("| 201 | Ressource créée |");
  lines.push("| 204 | Succès sans contenu |");
  lines.push("| 400 | Requête invalide (corps ou paramètres) |");
  lines.push("| 401 | Jeton ou clé absent, invalide ou expiré |");
  lines.push("| 403 | Droits insuffisants ou appareil inactif |");
  lines.push("| 404 | Ressource introuvable |");
  lines.push("| 409 | Conflit (doublon) |");
  lines.push("| 413 | Fichier trop volumineux |");
  lines.push("| 500 | Erreur serveur |");
  lines.push("");
  lines.push(`Total : ${API_DOC_ENDPOINTS.length} endpoints documentés.`);
  lines.push("");

  // ── Section règles d'alerte ─────────────────────────────────────────────
  lines.push("## Règles d'alerte — référence des schémas");
  lines.push("");
  lines.push(
    "Les règles sont passées dans le champ `regles[]` (NUMERIQUE) ou `configuration{}` " +
    "(GEOSPATIAL, STRING) de chaque paramètre, à la création (`POST /v1/objets/{objetId}/parametres`) " +
    "ou à l'instanciation (`POST /v1/instances` → `parametres[].regles`). " +
    "Plusieurs règles peuvent coexister sur un même paramètre : chacune est évaluée indépendamment."
  );
  lines.push("");

  // ── NUMERIQUE ──────────────────────────────────────────────────────────
  lines.push("### NUMERIQUE — SEUIL_SIMPLE");
  lines.push("");
  lines.push(RULE_SCHEMAS.SeuilSimple.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `type` | `\"SEUIL_SIMPLE\"` | ✓ | Discriminant. |");
  lines.push("| `direction` | `\"min\" \\| \"max\"` | ✓ | `min` → alerte si valeur < seuil. `max` → alerte si valeur > seuil. |");
  lines.push("| `valeur` | `number` | ✓ | Valeur numérique du seuil. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.SeuilSimple.example, null, 2));
  lines.push("```");
  lines.push("");

  lines.push("### NUMERIQUE — SEUIL_DYNAMIQUE");
  lines.push("");
  lines.push(RULE_SCHEMAS.SeuilDynamique.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `type` | `\"SEUIL_DYNAMIQUE\"` | ✓ | Discriminant. |");
  lines.push("| `plagesHoraires[].heureDebut` | `\"HH:mm\"` | ✓ | Heure de début. |");
  lines.push("| `plagesHoraires[].heureFin` | `\"HH:mm\"` | ✓ | Heure de fin. Si heureFin < heureDebut, la plage passe minuit. |");
  lines.push("| `plagesHoraires[].valeurMin` | `number` | — | Alerte si valeur < valeurMin pendant cette plage. |");
  lines.push("| `plagesHoraires[].valeurMax` | `number` | — | Alerte si valeur > valeurMax pendant cette plage. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.SeuilDynamique.example, null, 2));
  lines.push("```");
  lines.push("");

  lines.push("### NUMERIQUE — TENDANCE");
  lines.push("");
  lines.push(RULE_SCHEMAS.Tendance.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `type` | `\"TENDANCE\"` | ✓ | Discriminant. |");
  lines.push("| `direction` | `\"HAUSSE\" \\| \"BAISSE\" \\| \"VARIATION\"` | ✓ | Sens de la variation surveillée. |");
  lines.push("| `deltaValeur` | `number` | ✓ | Pourcentage de variation déclencheur (ex : 15 = 15 %). |");
  lines.push("| `fenetreSecondes` | `number` | ✓ | Durée de la fenêtre glissante en secondes. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.Tendance.example, null, 2));
  lines.push("```");
  lines.push("");

  // ── GEOSPATIAL ──────────────────────────────────────────────────────────
  lines.push("### GEOSPATIAL — zonesCercle[]");
  lines.push("");
  lines.push(RULE_SCHEMAS.ZoneCercle.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `nom` | `string` | ✓ | Nom lisible (affiché dans les alertes). |");
  lines.push("| `centre` | GeoJSON Point | ✓ | `coordinates = [longitude, latitude]`. |");
  lines.push("| `rayonMetres` | `number` | ✓ | Rayon en mètres. |");
  lines.push("| `regles[].type` | `\"ENTREE\" \\| \"SORTIE\"` | ✓ | `SORTIE` : alerte si l'objet quitte. `ENTREE` : alerte si l'objet entre. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.ZoneCercle.example, null, 2));
  lines.push("```");
  lines.push("");

  lines.push("### GEOSPATIAL — zonesPolygone[]");
  lines.push("");
  lines.push(RULE_SCHEMAS.ZonePolygone.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `nom` | `string` | ✓ | Nom lisible. |");
  lines.push("| `polygone` | GeoJSON Polygon | ✓ | `coordinates[0]` = tableau de points `[lng, lat]`, fermé (premier = dernier). |");
  lines.push("| `regles[].type` | `\"ENTREE\" \\| \"SORTIE\"` | ✓ | Même logique que zonesCercle. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.ZonePolygone.example, null, 2));
  lines.push("```");
  lines.push("");

  lines.push("### GEOSPATIAL — trajetPredefini");
  lines.push("");
  lines.push(RULE_SCHEMAS.TrajetPredefini.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `nom` | `string` | ✓ | Nom du trajet. |");
  lines.push("| `toleranceMetres` | `number` | ✓ | Distance maximale autorisée par rapport à la ligne. |");
  lines.push("| `ligne` | GeoJSON LineString | ✓ | Suite de points `[longitude, latitude]` définissant l'itinéraire. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.TrajetPredefini.example, null, 2));
  lines.push("```");
  lines.push("");

  // ── STRING ──────────────────────────────────────────────────────────────
  lines.push("### STRING — configuration");
  lines.push("");
  lines.push(RULE_SCHEMAS.ConfigurationString.description);
  lines.push("");
  lines.push("| Champ | Type | Requis | Description |");
  lines.push("|---|---|---|---|");
  lines.push("| `valeursAutorisees` | `string[]` | ✓ | Liste exhaustive des valeurs acceptées. Toute valeur absente → 400. |");
  lines.push("| `valeursDeclenchantes` | `string[]` | — | Sous-ensemble qui déclenche une alerte immédiate. Si absent : surveillance passive. |");
  lines.push("");
  lines.push("```json");
  lines.push(JSON.stringify(RULE_SCHEMAS.ConfigurationString.example, null, 2));
  lines.push("```");
  lines.push("");

  return lines.join("\n");
}

/** Déclenche le téléchargement d'un contenu texte dans le navigateur. */
export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Libère la mémoire : sans cela le blob reste référencé jusqu'au rechargement.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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

import { tr } from "@/i18n/tr";

// ─────────────────────────────────────────────────────────────────────────────
// Schémas des règles d'alerte — exportés dans OpenAPI (components/schemas)
// et dans la section Markdown dédiée.
// ─────────────────────────────────────────────────────────────────────────────

export const RULE_SCHEMAS = {
  // ── Paramètres NUMERIQUE ──────────────────────────────────────────────────

  SeuilSimple: {
    get description() { return tr("Seuil fixe permanent. Déclenche une alerte dès qu'une valeur franchit le seuil. Cas d'usage : niveau carburant < 20 %, température > 90 °C."); },
    type: "object" as const,
    required: ["type", "direction", "valeur"],
    properties: {
      type:      { type: "string", enum: ["SEUIL_SIMPLE"], get description() { return tr("Discriminant de la règle."); } },
      direction: { type: "string", enum: ["min", "max"], get description() { return tr("\"min\" → alerte si valeur < seuil. \"max\" → alerte si valeur > seuil."); } },
      valeur:    { type: "number", get description() { return tr("Valeur numérique du seuil (dans l'unité du paramètre)."); } },
    },
    example: { type: "SEUIL_SIMPLE", direction: "max", valeur: 90 },
  },

  SeuilDynamique: {
    get description() { return tr("Seuils variables selon l'heure. Chaque plage horaire définit ses propres min/max. Cas d'usage : tolérance élargie la nuit, seuil strict en heures de production."); },
    type: "object" as const,
    required: ["type", "plagesHoraires"],
    properties: {
      type: { type: "string", enum: ["SEUIL_DYNAMIQUE"] },
      plagesHoraires: {
        type: "array",
        get description() { return tr("Liste de plages. Les heures doivent couvrir les 24 h sans chevauchement."); },
        items: {
          type: "object",
          required: ["heureDebut", "heureFin"],
          properties: {
            heureDebut: { type: "string", pattern: "^\\d{2}:\\d{2}$", example: "08:00", get description() { return tr("Heure de début HH:mm."); } },
            heureFin:   { type: "string", pattern: "^\\d{2}:\\d{2}$", example: "18:00", get description() { return tr("Heure de fin HH:mm. Si heureFin < heureDebut, la plage passe minuit."); } },
            valeurMin:  { type: "number", get description() { return tr("Alerte si valeur < valeurMin pendant cette plage."); } },
            valeurMax:  { type: "number", get description() { return tr("Alerte si valeur > valeurMax pendant cette plage."); } },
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
    get description() { return tr("Détection de variation anormale dans une fenêtre glissante. Cas d'usage : chute rapide du carburant (fuite), montée brusque de température (surchauffe)."); },
    type: "object" as const,
    required: ["type", "direction", "deltaValeur", "fenetreSecondes"],
    properties: {
      type:             { type: "string", enum: ["TENDANCE"] },
      direction:        { type: "string", enum: ["HAUSSE", "BAISSE", "VARIATION"], get description() { return tr("\"HAUSSE\" : montée trop rapide. \"BAISSE\" : descente trop rapide. \"VARIATION\" : les deux."); } },
      deltaValeur:      { type: "number", get description() { return tr("Pourcentage de variation déclencheur (ex: 15 = 15 %)."); } },
      fenetreSecondes:  { type: "number", get description() { return tr("Durée de la fenêtre d'analyse en secondes (ex: 600 = 10 min)."); } },
    },
    example: { type: "TENDANCE", direction: "BAISSE", deltaValeur: 15, fenetreSecondes: 600 },
  },

  // ── Paramètres GEOSPATIAL ─────────────────────────────────────────────────

  ZoneCercle: {
    get description() { return tr("Zone circulaire (geofence ronde). Déclenche si l'objet entre ou sort du cercle. Cas d'usage : surveiller qu'un camion ne quitte pas la zone du dépôt."); },
    type: "object" as const,
    required: ["nom", "centre", "rayonMetres", "regles"],
    properties: {
      nom:         { type: "string", get description() { return tr("Nom lisible (affiché dans les alertes)."); } },
      centre:      { type: "object", get description() { return tr("GeoJSON Point. coordinates = [longitude, latitude]."); }, properties: { type: { type: "string", enum: ["Point"] }, coordinates: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 } } },
      rayonMetres: { type: "number", get description() { return tr("Rayon du cercle en mètres."); } },
      regles:      { type: "array", items: { type: "object", properties: { type: { type: "string", enum: ["ENTREE", "SORTIE"] } } }, get description() { return tr("\"SORTIE\" → alerte si l'objet quitte le cercle. \"ENTREE\" → alerte si l'objet entre (zone interdite)."); } },
    },
    example: {
      get nom() { return tr("Dépôt Principal"); },
      centre: { type: "Point", coordinates: [11.518, 3.864] },
      rayonMetres: 500,
      regles: [{ type: "SORTIE" }],
    },
  },

  ZonePolygone: {
    get description() { return tr("Zone polygonale (périmètre précis). Plus adapté que le cercle pour les zones aux contours irréguliers. Le premier et le dernier point du tableau doivent être identiques (polygone fermé GeoJSON)."); },
    type: "object" as const,
    required: ["nom", "polygone", "regles"],
    properties: {
      nom:     { type: "string", get description() { return tr("Nom lisible de la zone."); } },
      polygone: { type: "object", get description() { return tr("GeoJSON Polygon. coordinates[0] = tableau de points [lng, lat], fermé."); }, properties: { type: { type: "string", enum: ["Polygon"] }, coordinates: { type: "array" } } },
      regles:  { type: "array", items: { type: "object", properties: { type: { type: "string", enum: ["ENTREE", "SORTIE"] } } } },
    },
    example: {
      get nom() { return tr("Zone Industrielle Ouest"); },
      polygone: { type: "Polygon", coordinates: [[[11.500, 3.850], [11.550, 3.850], [11.550, 3.900], [11.500, 3.900], [11.500, 3.850]]] },
      regles: [{ type: "SORTIE" }],
    },
  },

  TrajetPredefini: {
    get description() { return tr("Suivi d'itinéraire. Déclenche si l'objet s'éloigne de la ligne de plus de toleranceMetres. Cas d'usage : tournées de livraison, convois, transport scolaire."); },
    type: "object" as const,
    required: ["nom", "toleranceMetres", "ligne"],
    properties: {
      nom:              { type: "string", get description() { return tr("Nom du trajet (affiché dans les alertes)."); } },
      toleranceMetres:  { type: "number", get description() { return tr("Distance maximale autorisée par rapport à la ligne en mètres."); } },
      ligne:            { type: "object", get description() { return tr("GeoJSON LineString. coordinates = suite de points [longitude, latitude]."); }, properties: { type: { type: "string", enum: ["LineString"] }, coordinates: { type: "array" } } },
    },
    example: {
      get nom() { return tr("Tournée Centre-Ville A"); },
      toleranceMetres: 150,
      ligne: { type: "LineString", coordinates: [[11.500, 3.850], [11.510, 3.860], [11.525, 3.872], [11.540, 3.885]] },
    },
  },

  // ── Paramètres STRING ─────────────────────────────────────────────────────

  ConfigurationString: {
    get description() { return tr("Valeurs discrètes et alertes sur états critiques. Toute valeur hors de valeursAutorisees est rejetée (400). Cas d'usage : statut machine (EN_MARCHE/ARRET/EN_PANNE), état porte (OUVERTE/FERMEE/FORCEE)."); },
    type: "object" as const,
    required: ["valeursAutorisees"],
    properties: {
      valeursAutorisees:    { type: "array", items: { type: "string" }, get description() { return tr("Liste exhaustive des valeurs acceptées."); } },
      valeursDeclenchantes: { type: "array", items: { type: "string" }, get description() { return tr("Sous-ensemble qui déclenche une alerte immédiate. Si absent : surveillance passive, aucune alerte."); } },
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
    get summary() { return tr("Créer un compte. Particulier : prenom + nom ; plateforme : nomPlateforme + prenomAdmin/nomAdmin"); },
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
    get summary() { return tr("Valider l'adresse email avec le jeton reçu"); },
    auth: "none",
    tag: "Authentification",
    body: '{ "token": "jeton-recu-par-email" }',
  },
  {
    method: "POST",
    path: "/v1/auth/resend-verification",
    get summary() { return tr("Renvoyer l'email de vérification"); },
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com" }',
  },
  {
    method: "POST",
    path: "/v1/auth/login",
    get summary() { return tr("Obtenir un jeton JWT (réponse : token, tokenExpireAt, utilisateur { id, email, role, plateformeId, preferences… })"); },
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com", "motDePasse": "motdepasse" }',
  },
  {
    method: "POST",
    path: "/v1/auth/mot-de-passe-oublie",
    get summary() { return tr("Demander la réinitialisation du mot de passe"); },
    auth: "none",
    tag: "Authentification",
    body: '{ "email": "marie.dupont@example.com" }',
  },
  {
    method: "POST",
    path: "/v1/auth/reinitialiser-mot-de-passe",
    get summary() { return tr("Définir un nouveau mot de passe avec le jeton"); },
    auth: "none",
    tag: "Authentification",
    successStatus: "204",
    body: '{ "token": "jeton-recu-par-email", "nouveauMotDePasse": "nouveau-mot-de-passe" }',
  },
  { method: "GET", path: "/v1/auth/me", get summary() { return tr("Profil de la session courante"); }, auth: "jwt", tag: "Authentification" },
  { method: "POST", path: "/v1/auth/refresh", get summary() { return tr("Renouveler le jeton JWT"); }, auth: "jwt", tag: "Authentification" },
  {
    method: "POST",
    path: "/v1/auth/logout",
    get summary() { return tr("Révoquer le jeton courant"); },
    auth: "jwt",
    tag: "Authentification",
    successStatus: "204",
  },

  // ── Objets ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets", get summary() { return tr("Lister les objets (paginé, filtres recherche/statut)"); }, auth: "jwt", tag: "Objets" },
  {
    method: "POST",
    path: "/v1/objets",
    get summary() { return tr("Créer un objet et son dispositif (nom requis)"); },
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
  { method: "GET", path: "/v1/objets/{objetId}", get summary() { return tr("Détail d'un objet"); }, auth: "jwt", tag: "Objets" },
  {
    method: "PUT",
    path: "/v1/objets/{objetId}",
    get summary() { return tr("Mettre à jour nom, description, type (nom requis)"); },
    auth: "jwt",
    tag: "Objets",
    body: '{ "nom": "Camion 102 — Lyon", "description": "Affecté au dépôt de Lyon", "type": "Camion" }',
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}",
    get summary() { return tr("Supprimer un objet"); },
    auth: "jwt",
    tag: "Objets",
    successStatus: "204",
  },

  // ── Paramètres ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/parametres", get summary() { return tr("Lister les paramètres"); }, auth: "jwt", get tag() { return tr("Paramètres"); } },
  { method: "GET", path: "/v1/objets/{objetId}/parametres/{parametreId}", get summary() { return tr("Détail d'un paramètre"); }, auth: "jwt", get tag() { return tr("Paramètres"); } },
  {
    method: "POST",
    path: "/v1/objets/{objetId}/parametres",
    get summary() { return tr("Créer un paramètre (nom, type, derniereValeur, regles|configuration)"); },
    auth: "jwt",
    get tag() { return tr("Paramètres"); },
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
    get summary() { return tr("Mettre à jour le nom, la valeur ou les règles d'un paramètre"); },
    auth: "jwt",
    get tag() { return tr("Paramètres"); },
    body: '{ "nom": "Température moteur", "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 32 }] }',
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}/parametres/{parametreId}",
    get summary() { return tr("Supprimer un paramètre"); },
    auth: "jwt",
    get tag() { return tr("Paramètres"); },
    successStatus: "204",
  },

  // ── Appareil ──────────────────────────────────────────────────────────────
  { method: "GET",   path: "/v1/objets/{objetId}/appareil", get summary() { return tr("Récupérer cleAPI, lienEnvoi, typeAppareil et intervalle d'envoi"); }, auth: "jwt", tag: "Appareil" },
  { method: "POST",  path: "/v1/objets/{objetId}/appareil/regenerer-cle", get summary() { return tr("Régénérer la clé dispositif (invalide l'ancienne)"); }, auth: "jwt", tag: "Appareil" },
  { method: "POST",  path: "/v1/objets/{objetId}/appareil/qr-token", get summary() { return tr("Générer un jeton de configuration mobile (QR code) : jeton, urlConfiguration, expireLe"); }, auth: "jwt", tag: "Appareil" },
  { method: "GET",   path: "/v1/config-mobile/{token}", get summary() { return tr("Récupérer la configuration mobile à partir du jeton du QR (public, 404 si inconnu, 410 si expiré)"); }, auth: "none", tag: "Appareil" },
  {
    method: "PATCH",
    path: "/v1/objets/{objetId}/appareil",
    get summary() { return tr("Changer le type de dispositif (mobile_app / hardware_sensor), l'intervalle d'envoi ou la clé d'activation du boîtier"); },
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
    get summary() { return tr("Envoyer une mesure unique (timestamp, pas horodatage)"); },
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
    get summary() { return tr("Envoyer un lot (50 mesures max, traitement mesure par mesure)"); },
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
    get summary() { return tr("Tester la connexion sans enregistrer (réponse : { ok: true })"); },
    auth: "device",
    tag: "Mesures",
  },
  {
    method: "GET",
    path: "/v1/objets/{objetId}/mesures",
    get summary() { return tr("Historique des mesures reçues (parametreId, dateDebut, dateFin requis ; limite max 1000 ; echantillonnage=true pour couvrir toute la période)"); },
    auth: "jwt",
    tag: "Mesures",
  },

  // ── Géospatial ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/position", get summary() { return tr("Dernière position GPS"); }, auth: "jwt", get tag() { return tr("Géospatial"); } },
  { method: "GET", path: "/v1/objets/{objetId}/historique", get summary() { return tr("Trajet GPS horodaté"); }, auth: "jwt", get tag() { return tr("Géospatial"); } },
  { method: "GET", path: "/v1/objets/{objetId}/eta", get summary() { return tr("ETA vers la fin du trajet prédéfini"); }, auth: "jwt", get tag() { return tr("Géospatial"); } },

  // ── Alertes ───────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/alertes", get summary() { return tr("Lister les alertes (paginées ; filtres objetId, parametreId, severite = info|avertissement|critique, estLue, dateDebut, dateFin)"); }, auth: "jwt", tag: "Alertes" },
  { method: "GET", path: "/v1/alertes/{alerteId}", get summary() { return tr("Détail d'une alerte"); }, auth: "jwt", tag: "Alertes" },
  {
    method: "PATCH",
    path: "/v1/alertes/{alerteId}",
    get summary() { return tr("Mettre à jour le statut de lecture (estLue requis)"); },
    auth: "jwt",
    tag: "Alertes",
    body: '{ "estLue": true }',
  },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-lue", get summary() { return tr("Marquer comme lue"); }, auth: "jwt", tag: "Alertes" },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-non-lue", get summary() { return tr("Marquer comme non lue"); }, auth: "jwt", tag: "Alertes" },
  {
    method: "POST",
    path: "/v1/alertes/marquer-toutes-lues",
    get summary() { return tr("Tout marquer comme lu"); },
    auth: "jwt",
    tag: "Alertes",
    successStatus: "204",
  },
  {
    method: "DELETE",
    path: "/v1/alertes/{alerteId}",
    get summary() { return tr("Supprimer une alerte"); },
    auth: "jwt",
    tag: "Alertes",
    successStatus: "204",
  },

  // ── Abonnement ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/abonnement", get summary() { return tr("Abonnement courant"); }, auth: "jwt", tag: "Abonnement" },
  { method: "GET", path: "/v1/abonnement/historique", get summary() { return tr("Historique des changements de plan"); }, auth: "jwt", tag: "Abonnement" },
  {
    method: "POST",
    path: "/v1/abonnement/changer-plan",
    get summary() { return tr("Changer de formule (nouveauPlanId requis)"); },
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
  { method: "GET", path: "/v1/plans", get summary() { return tr("Catalogue des plans (public, filtre typePlan)"); }, auth: "none", tag: "Abonnement" },

  // ── Profil ────────────────────────────────────────────────────────────────
  {
    method: "PATCH",
    path: "/v1/profil",
    get summary() { return tr("Mettre à jour prénom et nom"); },
    auth: "jwt",
    tag: "Profil",
    body: '{ "prenom": "Marie", "nom": "Dupont" }',
  },
  {
    method: "POST",
    path: "/v1/profil/photo",
    get summary() { return tr("Changer sa photo de profil (multipart, champ « file » ; JPEG, PNG ou WebP, 5 Mo max)"); },
    auth: "jwt",
    tag: "Profil",
  },
  { method: "DELETE", path: "/v1/profil/photo", get summary() { return tr("Supprimer sa photo de profil"); }, auth: "jwt", tag: "Profil" },
  {
    method: "PATCH",
    path: "/v1/profil/preferences",
    get summary() { return tr("Langue, fuseau, notifications, thème"); },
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
    get summary() { return tr("Changer le mot de passe (confirmation obligatoire)"); },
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
    get summary() { return tr("Changer l'adresse email (mot de passe requis)"); },
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
    body: '{ "motDePasse": "mot-de-passe-actuel", "nouvelEmail": "nouvelle.adresse@example.com" }',
  },
  { method: "GET", path: "/v1/profil/sessions", get summary() { return tr("Sessions et historique de connexion"); }, auth: "jwt", tag: "Profil" },
  {
    method: "POST",
    path: "/v1/profil/sessions/deconnecter-autres",
    get summary() { return tr("Révoquer les autres sessions"); },
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
  },
  {
    method: "DELETE",
    path: "/v1/profil",
    get summary() { return tr("Supprimer le compte (mot de passe requis)"); },
    auth: "jwt",
    tag: "Profil",
    successStatus: "204",
    body: '{ "motDePasse": "mot-de-passe-actuel" }',
  },

  // ── Photos ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/photos", get summary() { return tr("Lister les photos d'un objet"); }, auth: "jwt", tag: "Photos" },
  {
    method: "POST",
    path: "/v1/objets/{objetId}/photos",
    get summary() { return tr("Uploader une photo (multipart/form-data, champ file)"); },
    auth: "jwt",
    tag: "Photos",
    successStatus: "201",
    multipartField: "file",
  },
  {
    method: "DELETE",
    path: "/v1/objets/{objetId}/photos/{photoId}",
    get summary() { return tr("Supprimer une photo"); },
    auth: "jwt",
    tag: "Photos",
    successStatus: "204",
  },

  // ── Export et rapports ────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/export/mesures",
    get summary() { return tr("Exporter des mesures (parametreIds + plageDate requis)"); },
    auth: "jwt",
    get tag() { return tr("Export et rapports"); },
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
    get summary() { return tr("Générer un rapport à la demande (portee + plageDate requis ; compte plateforme : portee = plateforme uniquement)"); },
    auth: "jwt",
    get tag() { return tr("Export et rapports"); },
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
  { method: "GET", path: "/v1/rapports/planifies", get summary() { return tr("Lister les rapports planifiés"); }, auth: "jwt", get tag() { return tr("Export et rapports"); } },
  {
    method: "POST",
    path: "/v1/rapports/planifies",
    get summary() { return tr("Créer un rapport planifié (titre, portee, frequence, format, emailDestinataire)"); },
    auth: "jwt",
    get tag() { return tr("Export et rapports"); },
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
    get summary() { return tr("Modifier ou suspendre un rapport planifié (estActif)"); },
    auth: "jwt",
    get tag() { return tr("Export et rapports"); },
    body: '{ "estActif": false }',
  },
  {
    method: "DELETE",
    path: "/v1/rapports/planifies/{reportId}",
    get summary() { return tr("Supprimer un rapport planifié"); },
    auth: "jwt",
    get tag() { return tr("Export et rapports"); },
    successStatus: "204",
  },

  // ── Instanciation B2B ─────────────────────────────────────────────────────
  {
    method: "POST",
    path: "/v1/instances",
    get summary() { return tr("Instancier un objet depuis un template (rôle DEVELOPER requis ; renvoie objetId, cleAPI, configurationMobile)"); },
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
  { method: "GET", path: "/v1/plateforme", get summary() { return tr("Informations de la plateforme"); }, auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/statistiques", get summary() { return tr("Statistiques de l'organisation"); }, auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/appareils-inactifs", get summary() { return tr("Dispositifs sans mesure récente"); }, auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/templates", get summary() { return tr("Lister les templates"); }, auth: "jwt", tag: "Plateforme" },
  {
    method: "POST",
    path: "/v1/plateforme/templates",
    get summary() { return tr("Créer un template (nom, description, typesParametres)"); },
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
    get summary() { return tr("Modifier un template (champs partiels acceptés)"); },
    auth: "jwt",
    tag: "Plateforme",
    body: '{ "nom": "Véhicule flotte v2", "description": "Ajout capteur humidité" }',
  },
  {
    method: "DELETE",
    path: "/v1/plateforme/templates/{templateId}",
    get summary() { return tr("Supprimer un template"); },
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "204",
  },
  { method: "GET", path: "/v1/plateforme/webhook", get summary() { return tr("Configuration webhook actuelle"); }, auth: "jwt", tag: "Plateforme" },
  {
    method: "PATCH",
    path: "/v1/plateforme/webhook",
    get summary() { return tr("Configurer URL, secret, activation, relances et alerte email"); },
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
  { method: "POST", path: "/v1/plateforme/webhook/test", get summary() { return tr("Tester l'URL webhook (succes/codeHttp/message)"); }, auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/webhook/livraisons", get summary() { return tr("Historique des livraisons"); }, auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/cles-api", get summary() { return tr("Lister les clés API (gf_org_…, valeur masquée)"); }, auth: "jwt", tag: "Plateforme" },
  {
    method: "POST",
    path: "/v1/plateforme/cles-api",
    get summary() { return tr("Créer une clé API (nom requis ; cleComplete visible une seule fois)"); },
    auth: "jwt",
    tag: "Plateforme",
    successStatus: "201",
    body: '{ "nom": "Production ERP", "expireAt": "2027-12-31T23:59:59Z" }',
  },
  {
    method: "DELETE",
    path: "/v1/plateforme/cles-api/{keyId}",
    get summary() { return tr("Révoquer une clé API"); },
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
    get description() { return tr("Jeton obtenu via POST /v1/auth/login."); },
  },
  platformApiKey: {
    type: "apiKey",
    in: "header",
    name: "X-Platform-Api-Key",
    get description() { return tr("Clé de plateforme (préfixe gf_org_) créée via POST /v1/plateforme/cles-api. Le filtre ne l'honore que si la valeur commence par gf_org_."); },
  },
  platformBearer: {
    type: "http",
    scheme: "bearer",
    get description() { return tr("Variante : Authorization: Bearer gf_org_… (même clé de plateforme)."); },
  },
  deviceApiKey: {
    type: "apiKey",
    in: "header",
    name: "X-Api-Key",
    get description() { return tr("Clé dispositif (préfixe dev_), fournie par GET /v1/objets/{objetId}/appareil."); },
  },
  deviceApiKeyQuery: {
    type: "apiKey",
    in: "query",
    name: "apiKey",
    get description() { return tr("Variante : ?apiKey=dev_… pour les clients qui ne peuvent pas définir d'en-tête."); },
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
        description: success === "204" ? tr("Succès, sans contenu") : tr("Succès"),
      },
    };
    // Un DELETE en 204 n'a ni corps ni erreurs de validation de corps.
    if (success !== "204") {
      responses["400"] = { description: tr("Requête invalide (corps ou paramètres)") };
    }
    responses["401"] = { description: tr("Jeton ou clé absent, invalide ou expiré") };
    responses["403"] = { description: tr("Droits insuffisants") };
    responses["404"] = { description: tr("Ressource introuvable") };
    responses["409"] = { description: tr("Conflit (doublon)") };
    responses["500"] = { description: tr("Erreur serveur") };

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
      title: title ?? tr("Yowfencer API"),
      version: version ?? "1.0.0",
      description:
        tr("API REST de supervision temps réel : objets connectés, paramètres, règles d'alerte, mesures et webhooks. Les erreurs /v1 suivent l'enveloppe { message, code, statut, details }."),
      license: { name: tr("Propriétaire") },
    },
    // Les chemins incluent déjà `/v1`, donc l'URL de serveur doit être la racine.
    servers: [{ url: toServerUrl(baseUrl), description: tr("Serveur Yowfencer (les chemins incluent /v1)") }],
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
          description: tr("Enveloppe commune à toutes les erreurs /v1."),
          type: "object",
          properties: {
            message: { type: "string", description: tr("Description lisible.") },
            code:    { type: "string", description: tr("BAD_REQUEST | VALIDATION_ERROR | AUTHENTICATION_ERROR | INTERNAL_ERROR | <NOM_STATUT_HTTP>") },
            statut:  { type: "integer", description: tr("Code HTTP.") },
            details: { type: "object", additionalProperties: { type: "array", items: { type: "string" } }, description: tr("Champs en erreur → liste de messages (validation uniquement).") },
          },
          example: { message: tr("Le champ email est invalide."), code: "VALIDATION_ERROR", statut: 400, details: { email: [tr("format invalide")] } },
        },
        // ── Réponse mesure ──────────────────────────────────────────────────
        MeasurementResponse: {
          description: tr("Réponse à POST /v1/mesures/{objetId}."),
          type: "object",
          properties: {
            accepte:              { type: "boolean" },
            mesureId:             { type: "string", format: "uuid" },
            alertesDeclenchees:   { type: "integer", description: tr("Nombre d'alertes créées par le moteur de règles.") },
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
  get platform() { return tr("Clé plateforme (X-Platform-Api-Key ou Bearer gf_org_…)"); },
  get device() { return tr("Clé dispositif (X-Api-Key ou ?apiKey=)"); },
};

/** Produit la documentation en Markdown, groupée par domaine fonctionnel. */
export function buildMarkdown(options: OpenApiOptions): string {
  const { baseUrl, title, version } = options;
  const now = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push(`# ${title ?? tr("Yowfencer API")} — Référence`);
  lines.push("");
  lines.push(`Version : ${version ?? "1.0.0"}  `);
  lines.push(tr("Exportée le : {0}  ", now));
  lines.push(tr("URL de base : `{0}` (les chemins ci-dessous incluent le préfixe `/v1`)", toServerUrl(baseUrl)));
  lines.push("");
  // Les schémas sont présentés une seule fois, en préambule. La section
  // fonctionnelle « Authentification » qui suit ne liste que les routes.
  lines.push("## Schémas d'authentification");
  lines.push("");
  lines.push(tr("| Type | Mécanisme |"));
  lines.push("|---|---|");
  lines.push(tr("| JWT utilisateur | `Authorization: Bearer <jwt>` — obtenu via `POST /v1/auth/login` |"));
  lines.push(tr("| Clé plateforme | `X-Platform-Api-Key: gf_org_…` ou `Authorization: Bearer gf_org_…` — créée via `POST /v1/plateforme/cles-api` (valeur complète visible une seule fois) |"));
  lines.push(tr("| Clé dispositif | `X-Api-Key: dev_…` ou `?apiKey=dev_…` — fournie par `GET /v1/objets/{objetId}/appareil` |"));
  lines.push("");
  lines.push(tr("Les erreurs de la façade `/v1` renvoient `{ \"message\", \"code\", \"statut\", \"details\" }`."));
  lines.push("");

  const tags = Array.from(new Set(API_DOC_ENDPOINTS.map((e) => e.tag)));
  for (const tag of tags) {
    lines.push(`## ${tag}`);
    lines.push("");

    // Résumé narratif pour la section Plateforme
    if (tag === "Plateforme") {
      lines.push("### Workflow B2B — séquence recommandée");
      lines.push("");
      lines.push(tr("1. `POST /v1/auth/register` avec `nomPlateforme`, `secteurActivite`, `prenomAdmin`, `nomAdmin` (un compte est « plateforme » dès que `nomPlateforme` est renseigné) → vérifier l'email"));
      lines.push("2. `POST /v1/auth/login` → JWT");
      lines.push(tr("3. `POST /v1/plateforme/templates` → templateId (réutilisable)"));
      lines.push(tr("4. `POST /v1/plateforme/cles-api` → `cleComplete` (gf_org_…, visible une seule fois, stocker côté serveur)"));
      lines.push("5. `POST /v1/instances` avec `X-Platform-Api-Key: gf_org_…` → `objetId` + `dispositif.cleAPI` (dev_…)");
      lines.push(tr("6. `GET /v1/objets/{objetId}/parametres` avec JWT → `parametreId` pour chaque paramètre"));
      lines.push(tr("7. `PATCH /v1/objets/{objetId}/appareil` → modifier `transmissionIntervalSeconds` si besoin"));
      lines.push(tr("8. `POST /v1/mesures/{objetId}` avec `X-Api-Key: dev_…` → envoyer des mesures"));
      lines.push(tr("9. `PATCH /v1/plateforme/webhook` → recevoir les alertes en temps réel"));
      lines.push("");
      lines.push(tr("> **Sécurité** : ne jamais exposer `gf_org_…` côté client. `dev_…` est destiné aux capteurs/apps mobiles."));
      lines.push("");
    }

    // Résumé narratif pour la section Instanciation
    if (tag === "Instanciation") {
      lines.push(tr("Les paramètres passés dans `parametres[]` sont créés sur l'objet à l'instanciation."));
      lines.push(tr("Si la liste est vide, l'objet hérite des paramètres et règles du template. Les paramètres fournis surchargent ceux du template portant le même nom."));
      lines.push("");
    }
    lines.push(tr("| Méthode | Chemin | Description | Succès | Authentification |"));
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
  lines.push(tr("| 200 | Succès |"));
  lines.push(tr("| 201 | Ressource créée |"));
  lines.push(tr("| 204 | Succès sans contenu |"));
  lines.push(tr("| 400 | Requête invalide (corps ou paramètres) |"));
  lines.push(tr("| 401 | Jeton ou clé absent, invalide ou expiré |"));
  lines.push(tr("| 403 | Droits insuffisants ou appareil inactif |"));
  lines.push(tr("| 404 | Ressource introuvable |"));
  lines.push("| 409 | Conflit (doublon) |");
  lines.push(tr("| 413 | Fichier trop volumineux |"));
  lines.push(tr("| 500 | Erreur serveur |"));
  lines.push("");
  lines.push(tr("Total : {0} endpoints documentés.", API_DOC_ENDPOINTS.length));
  lines.push("");

  // ── Section règles d'alerte ─────────────────────────────────────────────
  lines.push("## Règles d'alerte — référence des schémas");
  lines.push("");
  lines.push(
    tr("Les règles sont passées dans le champ `regles[]` (NUMERIQUE) ou `configuration{}` (GEOSPATIAL, STRING) de chaque paramètre, à la création (`POST /v1/objets/{objetId}/parametres`) ou à l'instanciation (`POST /v1/instances` → `parametres[].regles`). Plusieurs règles peuvent coexister sur un même paramètre : chacune est évaluée indépendamment.")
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
  lines.push(tr("| `direction` | `\"min\" \\| \"max\"` | ✓ | `min` → alerte si valeur < seuil. `max` → alerte si valeur > seuil. |"));
  lines.push(tr("| `valeur` | `number` | ✓ | Valeur numérique du seuil. |"));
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
  lines.push(tr("| `plagesHoraires[].heureDebut` | `\"HH:mm\"` | ✓ | Heure de début. |"));
  lines.push(tr("| `plagesHoraires[].heureFin` | `\"HH:mm\"` | ✓ | Heure de fin. Si heureFin < heureDebut, la plage passe minuit. |"));
  lines.push(tr("| `plagesHoraires[].valeurMin` | `number` | — | Alerte si valeur < valeurMin pendant cette plage. |"));
  lines.push(tr("| `plagesHoraires[].valeurMax` | `number` | — | Alerte si valeur > valeurMax pendant cette plage. |"));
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
  lines.push(tr("| `direction` | `\"HAUSSE\" \\| \"BAISSE\" \\| \"VARIATION\"` | ✓ | Sens de la variation surveillée. |"));
  lines.push(tr("| `deltaValeur` | `number` | ✓ | Pourcentage de variation déclencheur (ex : 15 = 15 %). |"));
  lines.push(tr("| `fenetreSecondes` | `number` | ✓ | Durée de la fenêtre glissante en secondes. |"));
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
  lines.push(tr("| `nom` | `string` | ✓ | Nom lisible (affiché dans les alertes). |"));
  lines.push(tr("| `centre` | GeoJSON Point | ✓ | `coordinates = [longitude, latitude]`. |"));
  lines.push(tr("| `rayonMetres` | `number` | ✓ | Rayon en mètres. |"));
  lines.push(tr("| `regles[].type` | `\"ENTREE\" \\| \"SORTIE\"` | ✓ | `SORTIE` : alerte si l'objet quitte. `ENTREE` : alerte si l'objet entre. |"));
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
  lines.push(tr("| `nom` | `string` | ✓ | Nom lisible. |"));
  lines.push(tr("| `polygone` | GeoJSON Polygon | ✓ | `coordinates[0]` = tableau de points `[lng, lat]`, fermé (premier = dernier). |"));
  lines.push(tr("| `regles[].type` | `\"ENTREE\" \\| \"SORTIE\"` | ✓ | Même logique que zonesCercle. |"));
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
  lines.push(tr("| `nom` | `string` | ✓ | Nom du trajet. |"));
  lines.push(tr("| `toleranceMetres` | `number` | ✓ | Distance maximale autorisée par rapport à la ligne. |"));
  lines.push(tr("| `ligne` | GeoJSON LineString | ✓ | Suite de points `[longitude, latitude]` définissant l'itinéraire. |"));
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
  lines.push(tr("| `valeursAutorisees` | `string[]` | ✓ | Liste exhaustive des valeurs acceptées. Toute valeur absente → 400. |"));
  lines.push(tr("| `valeursDeclenchantes` | `string[]` | — | Sous-ensemble qui déclenche une alerte immédiate. Si absent : surveillance passive. |"));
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

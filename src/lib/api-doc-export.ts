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
    summary: "Obtenir un jeton JWT (réponse : token, role, platformId)",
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
    body: '{ "nom": "Camion de Livraison 102", "description": "Flotte Île-de-France", "type": "Camion" }',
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
  "nom": "Température",
  "type": "NUMERIQUE",
  "derniereValeur": 22.5,
  "regles": [
    { "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 30 }
  ]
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
  { method: "GET", path: "/v1/objets/{objetId}/appareil", summary: "Récupérer cleAPI et lienEnvoi", auth: "jwt", tag: "Appareil" },
  { method: "POST", path: "/v1/objets/{objetId}/appareil/regenerer-cle", summary: "Régénérer la clé (invalide l'ancienne)", auth: "jwt", tag: "Appareil" },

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
  { method: "GET", path: "/v1/alertes", summary: "Lister les alertes (paginated, filtres objet/parametre/severite)", auth: "jwt", tag: "Alertes" },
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
    body: '{ "nouveauPlanId": "uuid-du-plan" }',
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
    summary: "Générer un rapport à la demande (portee + plageDate requis)",
    auth: "jwt",
    tag: "Export et rapports",
    body: `{
  "portee": "objet",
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
      "typeParametreId": "uuid-type-parametre-du-template",
      "nom": "Température",
      "type": "NUMERIQUE",
      "configuration": { "unite": "°C" },
      "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 30 }]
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
      title: title ?? "Geofence API",
      version: version ?? "1.0.0",
      description:
        "API REST de supervision temps réel : objets connectés, paramètres, règles d'alerte, mesures et webhooks. Les erreurs /v1 suivent l'enveloppe { message, code, statut, details }.",
      license: { name: "Propriétaire" },
    },
    // Les chemins incluent déjà `/v1`, donc l'URL de serveur doit être la racine.
    servers: [{ url: toServerUrl(baseUrl), description: "Serveur Geofence (les chemins incluent /v1)" }],
    tags,
    paths,
    components: { securitySchemes: SECURITY_SCHEMES },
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

  lines.push(`# ${title ?? "Geofence API"} — Référence`);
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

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
 */

export interface DocEndpoint {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  summary: string;
  auth: "none" | "jwt" | "platform" | "device";
  tag: string;
  /** Corps de requête d'exemple, déjà sérialisé en JSON. */
  body?: string;
}

export const API_DOC_ENDPOINTS: DocEndpoint[] = [
  // ── Authentification ──────────────────────────────────────────────────────
  { method: "POST", path: "/v1/auth/register", summary: "Créer un compte particulier ou plateforme", auth: "none", tag: "Authentification" },
  { method: "POST", path: "/v1/auth/verify-email", summary: "Valider l'adresse email avec le jeton reçu", auth: "none", tag: "Authentification", body: '{ "token": "jeton-recu-par-email" }' },
  { method: "POST", path: "/v1/auth/resend-verification", summary: "Renvoyer l'email de vérification", auth: "none", tag: "Authentification", body: '{ "email": "marie.dupont@example.com" }' },
  { method: "POST", path: "/v1/auth/login", summary: "Obtenir un jeton JWT", auth: "none", tag: "Authentification", body: '{ "email": "marie.dupont@example.com", "motDePasse": "motdepasse" }' },
  { method: "POST", path: "/v1/auth/mot-de-passe-oublie", summary: "Demander la réinitialisation du mot de passe", auth: "none", tag: "Authentification", body: '{ "email": "marie.dupont@example.com" }' },
  { method: "POST", path: "/v1/auth/reinitialiser-mot-de-passe", summary: "Définir un nouveau mot de passe avec le jeton", auth: "none", tag: "Authentification", body: '{ "token": "jeton-recu-par-email", "nouveauMotDePasse": "nouveau-mot-de-passe" }' },
  { method: "GET", path: "/v1/auth/me", summary: "Profil de la session courante", auth: "jwt", tag: "Authentification" },
  { method: "POST", path: "/v1/auth/refresh", summary: "Renouveler le jeton JWT", auth: "jwt", tag: "Authentification" },
  { method: "POST", path: "/v1/auth/logout", summary: "Révoquer le jeton courant", auth: "jwt", tag: "Authentification" },

  // ── Objets ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets", summary: "Lister les objets (paginé)", auth: "jwt", tag: "Objets" },
  { method: "POST", path: "/v1/objets", summary: "Créer un objet et son dispositif", auth: "jwt", tag: "Objets", body: '{ "typeObjetId": "uuid-du-template", "nom": "Camion de Livraison 102" }' },
  { method: "GET", path: "/v1/objets/{objetId}", summary: "Détail d'un objet", auth: "jwt", tag: "Objets" },
  { method: "PUT", path: "/v1/objets/{objetId}", summary: "Mettre à jour nom, description, type", auth: "jwt", tag: "Objets" },
  { method: "DELETE", path: "/v1/objets/{objetId}", summary: "Supprimer un objet", auth: "jwt", tag: "Objets" },

  // ── Paramètres ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/parametres", summary: "Lister les paramètres", auth: "jwt", tag: "Paramètres" },
  { method: "GET", path: "/v1/objets/{objetId}/parametres/{parametreId}", summary: "Détail d'un paramètre", auth: "jwt", tag: "Paramètres" },
  { method: "POST", path: "/v1/objets/{objetId}/parametres", summary: "Créer un paramètre", auth: "jwt", tag: "Paramètres" },
  { method: "PUT", path: "/v1/objets/{objetId}/parametres/{parametreId}", summary: "Mettre à jour un paramètre et ses règles", auth: "jwt", tag: "Paramètres" },
  { method: "DELETE", path: "/v1/objets/{objetId}/parametres/{parametreId}", summary: "Supprimer un paramètre", auth: "jwt", tag: "Paramètres" },

  // ── Appareil ──────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/appareil", summary: "Récupérer cleAPI et lienEnvoi", auth: "jwt", tag: "Appareil" },
  { method: "POST", path: "/v1/objets/{objetId}/appareil/regenerer-cle", summary: "Régénérer la clé (invalide l'ancienne)", auth: "jwt", tag: "Appareil" },

  // ── Mesures ───────────────────────────────────────────────────────────────
  { method: "POST", path: "/v1/mesures/{objetId}", summary: "Envoyer une mesure unique", auth: "device", tag: "Mesures", body: '{ "parametreId": "uuid-du-parametre", "valeur": 28.5, "horodatage": "2026-06-09T10:30:00Z" }' },
  { method: "POST", path: "/v1/mesures/{objetId}/lot", summary: "Envoyer un lot (50 mesures max)", auth: "device", tag: "Mesures" },
  { method: "GET", path: "/v1/mesures/{objetId}/ping", summary: "Tester la connexion sans enregistrer", auth: "device", tag: "Mesures" },
  { method: "GET", path: "/v1/objets/{objetId}/mesures", summary: "Historique des mesures sur une plage", auth: "jwt", tag: "Mesures" },

  // ── Géospatial ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/position", summary: "Dernière position GPS", auth: "jwt", tag: "Géospatial" },
  { method: "GET", path: "/v1/objets/{objetId}/historique", summary: "Trajet GPS horodaté", auth: "jwt", tag: "Géospatial" },
  { method: "GET", path: "/v1/objets/{objetId}/eta", summary: "ETA vers la fin du trajet prédéfini", auth: "jwt", tag: "Géospatial" },

  // ── Alertes ───────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/alertes", summary: "Lister les alertes (filtres)", auth: "jwt", tag: "Alertes" },
  { method: "GET", path: "/v1/alertes/{alerteId}", summary: "Détail d'une alerte", auth: "jwt", tag: "Alertes" },
  { method: "PATCH", path: "/v1/alertes/{alerteId}", summary: "Mettre à jour le statut", auth: "jwt", tag: "Alertes" },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-lue", summary: "Marquer comme lue", auth: "jwt", tag: "Alertes" },
  { method: "POST", path: "/v1/alertes/{alerteId}/marquer-non-lue", summary: "Marquer comme non lue", auth: "jwt", tag: "Alertes" },
  { method: "POST", path: "/v1/alertes/marquer-toutes-lues", summary: "Tout marquer comme lu", auth: "jwt", tag: "Alertes" },
  { method: "DELETE", path: "/v1/alertes/{alerteId}", summary: "Supprimer une alerte", auth: "jwt", tag: "Alertes" },

  // ── Abonnement ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/abonnement", summary: "Abonnement courant", auth: "jwt", tag: "Abonnement" },
  { method: "GET", path: "/v1/abonnement/historique", summary: "Historique des changements de plan", auth: "jwt", tag: "Abonnement" },
  { method: "POST", path: "/v1/abonnement/changer-plan", summary: "Changer de formule", auth: "jwt", tag: "Abonnement" },
  { method: "GET", path: "/v1/plans", summary: "Catalogue des plans (public)", auth: "none", tag: "Abonnement" },

  // ── Profil ────────────────────────────────────────────────────────────────
  { method: "PATCH", path: "/v1/profil", summary: "Mettre à jour prénom et nom", auth: "jwt", tag: "Profil" },
  { method: "PATCH", path: "/v1/profil/preferences", summary: "Langue, fuseau, notifications, thème", auth: "jwt", tag: "Profil" },
  { method: "POST", path: "/v1/profil/changer-mot-de-passe", summary: "Changer le mot de passe", auth: "jwt", tag: "Profil" },
  { method: "POST", path: "/v1/profil/changer-email", summary: "Changer l'adresse email", auth: "jwt", tag: "Profil" },
  { method: "GET", path: "/v1/profil/sessions", summary: "Sessions et historique de connexion", auth: "jwt", tag: "Profil" },
  { method: "POST", path: "/v1/profil/sessions/deconnecter-autres", summary: "Révoquer les autres sessions", auth: "jwt", tag: "Profil" },
  { method: "DELETE", path: "/v1/profil", summary: "Supprimer le compte", auth: "jwt", tag: "Profil" },

  // ── Photos ────────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/objets/{objetId}/photos", summary: "Lister les photos d'un objet", auth: "jwt", tag: "Photos" },
  { method: "POST", path: "/v1/objets/{objetId}/photos", summary: "Uploader une photo (multipart, champ file)", auth: "jwt", tag: "Photos" },
  { method: "DELETE", path: "/v1/objets/{objetId}/photos/{photoId}", summary: "Supprimer une photo", auth: "jwt", tag: "Photos" },

  // ── Export et rapports ────────────────────────────────────────────────────
  { method: "POST", path: "/v1/export/mesures", summary: "Exporter des mesures (CSV/XLSX)", auth: "jwt", tag: "Export et rapports" },
  { method: "POST", path: "/v1/rapports/generer", summary: "Générer un rapport à la demande", auth: "jwt", tag: "Export et rapports" },
  { method: "GET", path: "/v1/rapports/planifies", summary: "Lister les rapports planifiés", auth: "jwt", tag: "Export et rapports" },
  { method: "POST", path: "/v1/rapports/planifies", summary: "Créer un rapport planifié", auth: "jwt", tag: "Export et rapports" },
  { method: "PATCH", path: "/v1/rapports/planifies/{reportId}", summary: "Modifier un rapport planifié", auth: "jwt", tag: "Export et rapports" },
  { method: "DELETE", path: "/v1/rapports/planifies/{reportId}", summary: "Supprimer un rapport planifié", auth: "jwt", tag: "Export et rapports" },

  // ── Instanciation B2B ─────────────────────────────────────────────────────
  { method: "POST", path: "/v1/instances", summary: "Instancier un objet depuis un template", auth: "platform", tag: "Instanciation" },

  // ── Plateforme ────────────────────────────────────────────────────────────
  { method: "GET", path: "/v1/plateforme", summary: "Informations de la plateforme", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/statistiques", summary: "Statistiques de l'organisation", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/appareils-inactifs", summary: "Dispositifs sans mesure récente", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/templates", summary: "Lister les templates", auth: "jwt", tag: "Plateforme" },
  { method: "POST", path: "/v1/plateforme/templates", summary: "Créer un template", auth: "jwt", tag: "Plateforme" },
  { method: "PATCH", path: "/v1/plateforme/templates/{templateId}", summary: "Modifier un template", auth: "jwt", tag: "Plateforme" },
  { method: "DELETE", path: "/v1/plateforme/templates/{templateId}", summary: "Supprimer un template", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/webhook", summary: "Configuration webhook actuelle", auth: "jwt", tag: "Plateforme" },
  { method: "PATCH", path: "/v1/plateforme/webhook", summary: "Configurer URL, secret, activation", auth: "jwt", tag: "Plateforme" },
  { method: "POST", path: "/v1/plateforme/webhook/test", summary: "Tester l'URL webhook", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/webhook/livraisons", summary: "Historique des livraisons", auth: "jwt", tag: "Plateforme" },
  { method: "GET", path: "/v1/plateforme/cles-api", summary: "Lister les clés API (gf_org_…)", auth: "jwt", tag: "Plateforme" },
  { method: "POST", path: "/v1/plateforme/cles-api", summary: "Créer une clé API", auth: "jwt", tag: "Plateforme" },
  { method: "DELETE", path: "/v1/plateforme/cles-api/{keyId}", summary: "Révoquer une clé API", auth: "jwt", tag: "Plateforme" },
];

const SECURITY_SCHEMES = {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "Jeton obtenu via POST /v1/auth/login.",
  },
  platformApiKey: {
    type: "http",
    scheme: "bearer",
    description: "Clé de plateforme (préfixe gf_org_), en Authorization: Bearer.",
  },
  deviceApiKey: {
    type: "apiKey",
    in: "header",
    name: "X-Api-Key",
    description: "Clé dispositif (préfixe dev_), fournie par GET /v1/objets/{objetId}/appareil.",
  },
} as const;

function securityFor(auth: DocEndpoint["auth"]): Array<Record<string, string[]>> | undefined {
  if (auth === "jwt") return [{ bearerAuth: [] }];
  if (auth === "platform") return [{ platformApiKey: [] }];
  if (auth === "device") return [{ deviceApiKey: [] }];
  return undefined;
}

/** Convertit `/v1/objets/{objetId}` en chemin OpenAPI (même syntaxe). */
function toOpenApiPath(path: string): string {
  return path;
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

    const operation: Record<string, unknown> = {
      summary: endpoint.summary,
      tags: [endpoint.tag],
      operationId: `${endpoint.method.toLowerCase()}${key
        .replace(/[{}]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/_+$/, "")}`,
      responses: {
        "200": { description: "Succès" },
        "400": { description: "Requête invalide" },
        "401": { description: "Non authentifié" },
        "403": { description: "Accès refusé" },
        "404": { description: "Ressource introuvable" },
        "500": { description: "Erreur serveur" },
      },
    };

    const params = parametersFor(endpoint.path);
    if (params.length > 0) operation.parameters = params;

    const security = securityFor(endpoint.auth);
    if (security) operation.security = security;

    if (endpoint.body && ["POST", "PUT", "PATCH"].includes(endpoint.method)) {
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
        "API REST de supervision temps réel : objets connectés, paramètres, règles d'alerte, mesures et webhooks.",
      license: { name: "Propriétaire" },
    },
    servers: [{ url: baseUrl.replace(/\/$/, ""), description: "Serveur Geofence" }],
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
  platform: "Clé plateforme (Bearer gf_org_…)",
  device: "Clé dispositif (X-Api-Key)",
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
  lines.push(`URL de base : \`${baseUrl.replace(/\/$/, "")}\``);
  lines.push("");
  // Les schémas sont présentés une seule fois, en préambule. La section
  // fonctionnelle « Authentification » qui suit ne liste que les routes.
  lines.push("## Schémas d'authentification");
  lines.push("");
  lines.push("| Type | Mécanisme |");
  lines.push("|---|---|");
  lines.push("| JWT utilisateur | `Authorization: Bearer <jwt>` — obtenu via `POST /v1/auth/login` |");
  lines.push("| Clé plateforme | `Authorization: Bearer gf_org_…` — créée dans Paramètres plateforme |");
  lines.push("| Clé dispositif | `X-Api-Key: dev_…` — fournie par `GET /v1/objets/{objetId}/appareil` |");
  lines.push("");

  const tags = Array.from(new Set(API_DOC_ENDPOINTS.map((e) => e.tag)));
  for (const tag of tags) {
    lines.push(`## ${tag}`);
    lines.push("");
    lines.push("| Méthode | Chemin | Description | Authentification |");
    lines.push("|---|---|---|---|");
    for (const endpoint of API_DOC_ENDPOINTS.filter((e) => e.tag === tag)) {
      lines.push(
        `| \`${endpoint.method}\` | \`${endpoint.path}\` | ${endpoint.summary} | ${AUTH_LABEL[endpoint.auth]} |`
      );
    }
    lines.push("");

    for (const endpoint of API_DOC_ENDPOINTS.filter((e) => e.tag === tag && e.body)) {
      lines.push(`### ${endpoint.method} ${endpoint.path}`);
      lines.push("");
      lines.push("```json");
      lines.push(endpoint.body as string);
      lines.push("```");
      lines.push("");
    }
  }

  lines.push("## Codes de statut");
  lines.push("");
  lines.push("| Code | Signification |");
  lines.push("|---|---|");
  lines.push("| 200 / 201 | Succès |");
  lines.push("| 400 | Requête invalide (corps ou paramètres) |");
  lines.push("| 401 | Jeton absent, invalide ou expiré |");
  lines.push("| 403 | Droits insuffisants |");
  lines.push("| 404 | Ressource introuvable |");
  lines.push("| 409 | Conflit (doublon) |");
  lines.push("| 413 | Fichier trop volumineux |");
  lines.push("| 429 | Trop de requêtes |");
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

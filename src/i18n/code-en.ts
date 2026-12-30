/** Commentaires et valeurs à remplacer des exemples de code, pour la version anglaise. */
import { getActiveLocale } from "./tr";

const REPLACEMENTS: [string, string][] = [
  ["4. Clé plateforme — cleComplete n'est renvoyée qu'ici, stockez-la côté serveur", "4. Platform key — cleComplete is only returned here, store it server-side"],
  ["4. Générer une clé plateforme gf_org_ (visible UNE SEULE FOIS)", "4. Generate a platform key gf_org_ (shown ONLY ONCE)"],
  ["5. Instanciation : la réponse contient déjà les parametreId", "5. Instantiation: the response already contains the parametreId values"],
  ["2. Créer un objet (un dispositif est créé automatiquement)", "2. Create an object (a device is created automatically)"],
  ["4. Clé plateforme — seule la création renvoie cleComplete", "4. Platform key — only creation returns cleComplete"],
  ["8. Configurer le webhook pour recevoir les alertes", "8. Configure the webhook to receive alerts"],
  ["--- Paramètre GEOSPATIAL — 3 formats acceptés ---", "--- GEOSPATIAL parameter — 3 accepted formats ---"],
  ["5. Envoyer une mesure (auth dispositif, pas JWT)", "5. Send a measurement (device auth, not JWT)"],
  ["7. Vérifier la connexion (réponse : {\"ok\":true})", "7. Check the connection (response: {\"ok\":true})"],
  ["2. Vérifier l'email, puis se connecter (JWT)", "2. Verify the email, then sign in (JWT)"],
  ["(Bearer JWT) → cleComplete (une seule fois)", "(Bearer JWT) → cleComplete (only once)"],
  ["// Paramètre STRING — valeur texte discrète", "// STRING parameter — discrete text value"],
  ["6. Envoyer une mesure depuis le dispositif", "6. Send a measurement from the device"],
  ["6. Mesure depuis le dispositif (clé dev_)", "6. Measurement from the device (dev_ key)"],
  ["// Paramètre GEOSPATIAL — coordonnées GPS", "// GEOSPATIAL parameter — GPS coordinates"],
  ["// Paramètre NUMERIC — valeur décimale", "// NUMERIC parameter — decimal value"],
  ["5. Instancier un objet pour un client", "5. Instantiate an object for a customer"],
  ["2. Vérification email puis login JWT", "2. Email verification, then JWT login"],
  ["avec parametreId, valeur, timestamp", "with parametreId, valeur, timestamp"],
  ["3. Ajouter un paramètre numérique", "3. Add a numeric parameter"],
  ["3. Créer un template réutilisable", "3. Create a reusable template"],
  ["2. Vérification email puis login", "2. Email verification, then login"],
  ["4. Récupérer la clé dispositif", "4. Get the device key"],
  ["--- Paramètre GEOSPATIAL ---", "--- GEOSPATIAL parameter ---"],
  ["2. Extraire le payload QR :", "2. Extract the QR payload:"],
  ["1. Inscription plateforme", "1. Platform sign-up"],
  ["--- Paramètre NUMERIC ---", "--- NUMERIC parameter ---"],
  ["VOTRE_CLE_API_DISPOSITIF", "YOUR_DEVICE_API_KEY"],
  ["VOTRE_CLE_API_PLATEFORME", "YOUR_PLATFORM_API_KEY"],
  ["3. Template réutilisable", "3. Reusable template"],
  ["--- Paramètre STRING ---", "--- STRING parameter ---"],
  ["--- Envoi générique ---", "--- Generic send ---"],
  ["7. Ping : { ok: true }", "7. Ping: { ok: true }"],
  ["VOTRE_JWT_PLATEFORME", "YOUR_PLATFORM_JWT"],
  ["VOTRE_SECRET_WEBHOOK", "YOUR_WEBHOOK_SECRET"],
  ["VOTRE_SECRET_HMAC", "YOUR_HMAC_SECRET"],
  ["5. Instanciation", "5. Instantiation"],
  ["VOTRE_TOKEN_JWT", "YOUR_JWT_TOKEN"],
  ["votre-objet", "your-object"],
  ["votre-saas", "your-saas"],
  ["votre-app", "your-app"],
  ["6. Mesure", "6. Measurement"],
];

export function localizeCode(code: string): string {
  if (getActiveLocale() !== "en") return code;
  return REPLACEMENTS.reduce((text, [french, english]) => text.replaceAll(french, english), code);
}

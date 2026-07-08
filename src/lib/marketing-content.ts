/**
 * Contenu marketing non traduit (exemples de code) et icônes partagées.
 */

import type { LucideIcon } from "lucide-react";
import { Bell, Box, Gauge, MapPin, Shield, Webhook } from "lucide-react";

export const FEATURE_ICONS: Record<string, LucideIcon> = {
  monitoring: Gauge,
  alerts: Bell,
  geolocation: MapPin,
  "multi-objects": Box,
  api: Webhook,
  security: Shield,
};

// URL de base /v1 — NEXT_PUBLIC_API_URL inclut déjà le suffixe /v1
export const API_V1_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/v1").replace(/\/$/, "");
export const API_HOST = API_V1_BASE.replace(/\/v1$/, "");
/** @deprecated Préférez API_V1_BASE pour les exemples d'endpoints */
export const API_BASE_URL = API_HOST;

export const API_CODE_EXAMPLES = {
  // Authentification - Login
  login: {
    curl: `curl -X POST "${API_V1_BASE}/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "utilisateur@example.com",
    "motDePasse": "votreMotDePasse",
    "seRappelerDeMoi": true
  }'`,
    javascript: `const response = await fetch("${API_V1_BASE}/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: "utilisateur@example.com",
    motDePasse: "votreMotDePasse",
    seRappelerDeMoi: true,
  }),
});
const data = await response.json();
// data contient: { token, utilisateur, plateformeId }
const token = data.token;`,
    python: `import requests

response = requests.post(
    "${API_V1_BASE}/auth/login",
    json={
        "email": "utilisateur@example.com",
        "motDePasse": "votreMotDePasse",
        "seRappelerDeMoi": True,
    },
)
data = response.json()
token = data["token"]
print(f"Token: {token}")`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/auth/login"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "email": "utilisateur@example.com",
          "motDePasse": "votreMotDePasse",
          "seRappelerDeMoi": true
        }
    """))
    .build();
HttpResponse<String> response = client.send(request, 
    HttpResponse.BodyHandlers.ofString());`,
  },
  // Instanciation d'un template
  instanciation: {
    curl: `curl -X POST "${API_V1_BASE}/instances" \\
  -H "Authorization: Bearer gf_org_VOTRE_CLE_API_PLATEFORME" \\
  -H "Content-Type: application/json" \\
  -d '{
    "typeObjetId": "81148ec2-f563-4646-b838-d0c05a66fb75",
    "nom": "Camion de Livraison 102",
    "identifiantUtilisateur": "usr_client_9821",
    "parametres": [
      {
        "nom": "Niveau carburant",
        "type": "NUMERIC",
        "unite": "%",
        "regles": [
          {
            "type": "SEUIL_SIMPLE",
            "direction": "min",
            "valeur": 20.0
          }
        ]
      },
      {
        "nom": "Statut moteur",
        "type": "STRING",
        "configuration": {
          "valeursAutorisees": ["EN_MARCHE", "ARRET", "EN_PANNE"],
          "valeursDeclenchantes": ["EN_PANNE"]
        }
      },
      {
        "nom": "Position GPS",
        "type": "GEOSPATIAL",
        "configuration": {
          "zonesCercle": [
            {
              "nom": "Dépôt Principal",
              "centre": { "type": "Point", "coordinates": [11.518, 3.864] },
              "rayonMetres": 1000,
              "regles": [{ "type": "SORTIE" }]
            }
          ]
        }
      }
    ]
  }'`,
    javascript: `const response = await fetch("${API_V1_BASE}/instances", {
  method: "POST",
  headers: {
    "Authorization": "Bearer gf_org_VOTRE_CLE_API_PLATEFORME",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    typeObjetId: "81148ec2-f563-4646-b838-d0c05a66fb75",
    nom: "Camion de Livraison 102",
    identifiantUtilisateur: "usr_client_9821",
    parametres: [
      {
        nom: "Niveau carburant",
        type: "NUMERIC",
        unite: "%",
        regles: [
          { type: "SEUIL_SIMPLE", direction: "min", valeur: 20.0 }
        ],
      },
      {
        nom: "Statut moteur",
        type: "STRING",
        configuration: {
          valeursAutorisees: ["EN_MARCHE", "ARRET", "EN_PANNE"],
          valeursDeclenchantes: ["EN_PANNE"],
        },
      },
      {
        nom: "Position GPS",
        type: "GEOSPATIAL",
        configuration: {
          zonesCercle: [
            {
              nom: "Dépôt Principal",
              centre: { type: "Point", coordinates: [11.518, 3.864] },
              rayonMetres: 1000,
              regles: [{ type: "SORTIE" }],
            },
          ],
        },
      },
    ],
  }),
});

const data = await response.json();
// Réponse : { objetId, dispositif: { cleAPI, lienEnvoi }, configurationMobile }
// configurationMobile = payload QR v1 (schema geofence-mobile-config) prêt à encoder
console.log("Objet créé :", data.objetId);
console.log("Clé dispositif :", data.dispositif.cleAPI);
console.log("Payload QR mobile :", data.configurationMobile);`,
    python: `import requests

response = requests.post(
    "${API_V1_BASE}/instances",
    headers={"Authorization": "Bearer gf_org_VOTRE_CLE_API_PLATEFORME"},
    json={
        "typeObjetId": "81148ec2-f563-4646-b838-d0c05a66fb75",
        "nom": "Camion de Livraison 102",
        "identifiantUtilisateur": "usr_client_9821",
        "parametres": [
            {
                "nom": "Niveau carburant",
                "type": "NUMERIC",
                "unite": "%",
                "regles": [
                    {"type": "SEUIL_SIMPLE", "direction": "min", "valeur": 20.0}
                ],
            },
            {
                "nom": "Statut moteur",
                "type": "STRING",
                "configuration": {
                    "valeursAutorisees": ["EN_MARCHE", "ARRET", "EN_PANNE"],
                    "valeursDeclenchantes": ["EN_PANNE"],
                },
            },
            {
                "nom": "Position GPS",
                "type": "GEOSPATIAL",
                "configuration": {
                    "zonesCercle": [
                        {
                            "nom": "Dépôt Principal",
                            "centre": {"type": "Point", "coordinates": [11.518, 3.864]},
                            "rayonMetres": 1000,
                            "regles": [{"type": "SORTIE"}],
                        }
                    ]
                },
            },
        ],
    },
)
data = response.json()
print(f"Objet créé : {data['objetId']}")
print(f"Clé dispositif : {data['dispositif']['cleAPI']}")
print("Payload QR mobile :", data.get("configurationMobile"))`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/instances"))
    .header("Authorization", "Bearer gf_org_VOTRE_CLE_API_PLATEFORME")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "typeObjetId": "81148ec2-f563-4646-b838-d0c05a66fb75",
          "nom": "Camion de Livraison 102",
          "identifiantUtilisateur": "usr_client_9821",
          "parametres": [
            {
              "nom": "Niveau carburant",
              "type": "NUMERIC",
              "unite": "%",
              "regles": [
                { "type": "SEUIL_SIMPLE", "direction": "min", "valeur": 20.0 }
              ]
            },
            {
              "nom": "Statut moteur",
              "type": "STRING",
              "configuration": {
                "valeursAutorisees": ["EN_MARCHE", "ARRET", "EN_PANNE"],
                "valeursDeclenchantes": ["EN_PANNE"]
              }
            },
            {
              "nom": "Position GPS",
              "type": "GEOSPATIAL",
              "configuration": {
                "zonesCercle": [{
                  "nom": "Dépôt Principal",
                  "centre": { "type": "Point", "coordinates": [11.518, 3.864] },
                  "rayonMetres": 1000,
                  "regles": [{ "type": "SORTIE" }]
                }]
              }
            }
          ]
        }
    """))
    .build();
HttpResponse<String> resp = client.send(request,
    HttpResponse.BodyHandlers.ofString());
// JSON : objetId, dispositif, configurationMobile (payload QR mobile v1)`,
  },
  configurationMobileQr: {
    curl: `# 1. Instancier (voir exemple "instanciation")
# 2. Extraire le payload QR :
echo "$RESP_BODY" | jq -c '.configurationMobile' > setup-payload.json
# 3. Encoder setup-payload.json en PNG avec qrcode, segno, zxing, etc.`,
    javascript: `// npm install qrcode
import QRCode from "qrcode";

/** Affiche un QR scannable par l'app Geofence mobile. */
export async function renderSetupQrDataUrl(configurationMobile) {
  const payload = JSON.stringify(configurationMobile);
  return QRCode.toDataURL(payload, { width: 320, margin: 2 });
}

// Après POST /v1/instances :
const { configurationMobile } = await instanciationResponse.json();
const qrSrc = await renderSetupQrDataUrl(configurationMobile);
// <img src={qrSrc} alt="Configurer l'app Geofence" />`,
    python: `# pip install qrcode[pil]
import json
import qrcode

def save_setup_qr(configuration_mobile: dict, path: str = "geofence-setup.png") -> str:
    payload = json.dumps(configuration_mobile, separators=(",", ":"))
    qrcode.make(payload).save(path)
    return path

# usage après instanciation :
# save_setup_qr(response.json()["configurationMobile"])`,
    java: `// Utilisez une lib QR (ZXing, etc.) sur le JSON configurationMobile
ObjectMapper mapper = new ObjectMapper();
JsonNode root = mapper.readTree(response.body());
JsonNode configMobile = root.get("configurationMobile");
String qrPayload = mapper.writeValueAsString(configMobile);
// byte[] png = qrEncoder.encode(qrPayload);`,
  },
  // Envoyer une mesure simple
  mesure: {
    curl: `# Exemple 1 — Paramètre numérique (température)
curl -X POST "${API_V1_BASE}/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-temperature",
    "valeur": 24.5,
    "horodatage": "2026-06-09T10:30:00Z"
  }'

# Exemple 2 — Paramètre STRING (statut machine)
curl -X POST "${API_V1_BASE}/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-statut",
    "valeur": "EN_PANNE",
    "horodatage": "2026-06-09T10:30:05Z"
  }'

# Exemple 3 — Paramètre GEOSPATIAL (position GPS)
curl -X POST "${API_V1_BASE}/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-gps",
    "valeur": { "lat": 3.864, "lng": 11.518 },
    "horodatage": "2026-06-09T10:30:10Z"
  }'`,
    javascript: `const objetId = "39adce46-86f4-4520-819c-d82ea7dfecae";
const apiKey  = "dev_0wt6p5i1z26lrwwdlqv9";
const baseUrl = "${API_V1_BASE}/mesures";

async function envoyerMesure(parametreId, valeur) {
  const response = await fetch(\`\${baseUrl}/\${objetId}\`, {
    method: "POST",
    headers: {
      "X-Api-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parametreId,
      valeur,
      horodatage: new Date().toISOString(),
    }),
  });
  return response.json();
  // Réponse : { accepte, mesureId, alertesDeclenchees }
}

// --- Paramètre NUMERIC ---
await envoyerMesure("param-uuid-temperature", 24.5);

// --- Paramètre STRING ---
await envoyerMesure("param-uuid-statut", "EN_PANNE");
// Valeur = l'une des valeursAutorisees configurées lors de l'instanciation

// --- Paramètre GEOSPATIAL — 3 formats acceptés ---
await envoyerMesure("param-uuid-gps", { lat: 3.864, lng: 11.518 }); // objet
await envoyerMesure("param-uuid-gps", "3.864,11.518");               // "lat,lng"
await envoyerMesure("param-uuid-gps", '{"lat":3.864,"lng":11.518}'); // JSON string`,
    python: `import requests
from datetime import datetime

objet_id = "39adce46-86f4-4520-819c-d82ea7dfecae"
api_key  = "dev_0wt6p5i1z26lrwwdlqv9"
base_url = f"${API_V1_BASE}/mesures/{objet_id}"

def envoyer_mesure(parametre_id: str, valeur):
    resp = requests.post(
        base_url,
        headers={"X-Api-Key": api_key},
        json={
            "parametreId": parametre_id,
            "valeur": valeur,
            "horodatage": datetime.utcnow().isoformat() + "Z",
        },
    )
    data = resp.json()
    print(f"Accepté: {data['accepte']} | Alertes: {data['alertesDeclenchees']}")
    return data

# --- Paramètre NUMERIC ---
envoyer_mesure("param-uuid-temperature", 24.5)

# --- Paramètre STRING ---
# valeur = l'une des valeursAutorisees configurées à l'instanciation
envoyer_mesure("param-uuid-statut", "EN_PANNE")

# --- Paramètre GEOSPATIAL ---
envoyer_mesure("param-uuid-gps", {"lat": 3.864, "lng": 11.518})  # objet
envoyer_mesure("param-uuid-gps", "3.864,11.518")                 # "lat,lng"`,
    java: `String objetId = "39adce46-86f4-4520-819c-d82ea7dfecae";
String apiKey  = "dev_0wt6p5i1z26lrwwdlqv9";

// --- Envoi générique ---
private static HttpResponse<String> envoyerMesure(
    HttpClient client, String objetId, String apiKey,
    String parametreId, String valeurJson
) throws Exception {
    String body = """
        {
          "parametreId": "%s",
          "valeur": %s,
          "horodatage": "%s"
        }
    """.formatted(parametreId, valeurJson, Instant.now().toString());

    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("${API_V1_BASE}/mesures/" + objetId))
        .header("X-Api-Key", apiKey)
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString(body))
        .build();

    return client.send(request, HttpResponse.BodyHandlers.ofString());
}

// --- Paramètre NUMERIC ---
envoyerMesure(client, objetId, apiKey, "param-uuid-temperature", "24.5");

// --- Paramètre STRING ---
envoyerMesure(client, objetId, apiKey, "param-uuid-statut", "\\"EN_PANNE\\"");

// --- Paramètre GEOSPATIAL ---
envoyerMesure(client, objetId, apiKey, "param-uuid-gps",
    "{\\"lat\\": 3.864, \\"lng\\": 11.518}");`,
  },
  // Envoyer un lot de mesures
  mesureBatch: {
    curl: `curl -X POST "${API_V1_BASE}/mesures/{objetId}/lot" \\
  -H "X-Api-Key: VOTRE_CLE_API_DISPOSITIF" \\
  -H "Content-Type: application/json" \\
  -d '{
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
  }'`,
    javascript: `const objetId = "uuid-de-votre-objet";
const response = await fetch(\`${API_V1_BASE}/mesures/\${objetId}/lot\`, {
  method: "POST",
  headers: {
    "X-Api-Key": "VOTRE_CLE_API_DISPOSITIF",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    mesures: [
      {
        parametreId: "uuid-parametre-1",
        valeur: 24.5,
        horodatage: new Date().toISOString(),
      },
      {
        parametreId: "uuid-parametre-2",
        valeur: 42.0,
        horodatage: new Date(Date.now() + 60000).toISOString(),
      },
    ],
  }),
});
const data = await response.json();`,
    python: `import requests
from datetime import datetime, timedelta

objet_id = "uuid-de-votre-objet"
now = datetime.utcnow()

response = requests.post(
    f"${API_V1_BASE}/mesures/{objet_id}/lot",
    headers={"X-Api-Key": "VOTRE_CLE_API_DISPOSITIF"},
    json={
        "mesures": [
            {
                "parametreId": "uuid-parametre-1",
                "valeur": 24.5,
                "horodatage": now.isoformat() + "Z",
            },
            {
                "parametreId": "uuid-parametre-2",
                "valeur": 42.0,
                "horodatage": (now + timedelta(minutes=1)).isoformat() + "Z",
            },
        ]
    },
)
print(response.json())`,
    java: `String objetId = "uuid-de-votre-objet";
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/mesures/" + objetId + "/lot"))
    .header("X-Api-Key", "VOTRE_CLE_API_DISPOSITIF")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "mesures": [
            {
              "parametreId": "uuid-parametre-1",
              "valeur": 24.5,
              "horodatage": "%s"
            },
            {
              "parametreId": "uuid-parametre-2",
              "valeur": 42.0,
              "horodatage": "%s"
            }
          ]
        }
    """.formatted(
        Instant.now().toString(),
        Instant.now().plusSeconds(60).toString()
    )))
    .build();`,
  },

  // Webhook - Vérification de signature
  webhookVerify: {
    curl: `# Exemple de payload webhook reçu
# En-tête: X-Geofence-Signature: sha256=abc123...
# Corps:
{
  "alerteId": "uuid",
  "type": "SEUIL_DEPASSE",
  "severite": "CRITIQUE",
  "objet": {
    "id": "uuid",
    "nom": "Camion 42"
  },
  "parametre": {
    "id": "uuid",
    "nom": "Température"
  },
  "valeur": 28.5,
  "horodatage": "2026-06-09T10:30:00Z"
}`,
    javascript: `// Vérification de la signature HMAC dans votre endpoint webhook
const crypto = require("crypto");

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  
  const receivedSignature = signature.replace("sha256=", "");
  
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(receivedSignature)
  );
}

// Dans votre route Express/Next.js
app.post("/webhook", (req, res) => {
  const signature = req.headers["x-geofence-signature"];
  const payload = JSON.stringify(req.body);
  const secret = process.env.WEBHOOK_SECRET;
  
  if (!verifyWebhookSignature(payload, signature, secret)) {
    return res.status(401).send("Signature invalide");
  }
  
  const alerte = req.body;
  console.log(\`Alerte reçue: \${alerte.type}\`);
  res.status(200).send("OK");
});`,
    python: `import hmac
import hashlib
from flask import Flask, request

app = Flask(__name__)

def verify_webhook_signature(payload: bytes, signature: str, secret: str) -> bool:
    """Vérifie la signature HMAC du webhook"""
    expected_signature = hmac.new(
        secret.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    
    received_signature = signature.replace("sha256=", "")
    
    return hmac.compare_digest(expected_signature, received_signature)

@app.route("/webhook", methods=["POST"])
def webhook():
    signature = request.headers.get("X-Geofence-Signature")
    payload = request.get_data()
    secret = "VOTRE_SECRET_WEBHOOK"
    
    if not verify_webhook_signature(payload, signature, secret):
        return "Signature invalide", 401
    
    alerte = request.json
    print(f"Alerte reçue: {alerte['type']}")
    return "OK", 200`,
    java: `import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.security.MessageDigest;

public class WebhookVerifier {
    
    public static boolean verifySignature(
        String payload, 
        String signature, 
        String secret
    ) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(
            secret.getBytes(), 
            "HmacSHA256"
        );
        mac.init(secretKey);
        
        byte[] hash = mac.doFinal(payload.getBytes());
        String expectedSignature = bytesToHex(hash);
        String receivedSignature = signature.replace("sha256=", "");
        
        return MessageDigest.isEqual(
            expectedSignature.getBytes(),
            receivedSignature.getBytes()
        );
    }
    
    private static String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte b : bytes) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }
}`,
  },

  register: {
    curl: `curl -X POST "${API_V1_BASE}/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prenom": "Marie",
    "nom": "Dupont",
    "email": "marie.dupont@example.com",
    "motDePasse": "MotDePasseSecurise123!",
    "confirmationMotDePasse": "MotDePasseSecurise123!",
    "isPlateforme": false,
    "acceptationCGU": true
  }'`,
    javascript: `const response = await fetch("${API_V1_BASE}/auth/register", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prenom: "Marie",
    nom: "Dupont",
    email: "marie.dupont@example.com",
    motDePasse: "MotDePasseSecurise123!",
    confirmationMotDePasse: "MotDePasseSecurise123!",
    isPlateforme: false,
    acceptationCGU: true,
  }),
});
// 201 : { message, emailVerifie } — vérifiez l'email avant de vous connecter`,
    python: `import requests

response = requests.post(
    "${API_V1_BASE}/auth/register",
    json={
        "prenom": "Marie",
        "nom": "Dupont",
        "email": "marie.dupont@example.com",
        "motDePasse": "MotDePasseSecurise123!",
        "confirmationMotDePasse": "MotDePasseSecurise123!",
        "isPlateforme": False,
        "acceptationCGU": True,
    },
)
print(response.status_code, response.json())`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/auth/register"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "prenom": "Marie",
          "nom": "Dupont",
          "email": "marie.dupont@example.com",
          "motDePasse": "MotDePasseSecurise123!",
          "confirmationMotDePasse": "MotDePasseSecurise123!",
          "isPlateforme": false,
          "acceptationCGU": true
        }
    """))
    .build();`,
  },

  parcoursParticulier: {
    curl: `# 1. Connexion JWT
TOKEN=$(curl -s -X POST "${API_V1_BASE}/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"marie@example.com","motDePasse":"secret","seRappelerDeMoi":true}' \\
  | jq -r '.token')

# 2. Créer un objet (un dispositif est créé automatiquement)
OBJET=$(curl -s -X POST "${API_V1_BASE}/objets" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"Capteur serre","description":"Serre nord","type":"General"}')
OBJET_ID=$(echo "$OBJET" | jq -r '.id')

# 3. Ajouter un paramètre numérique
PARAM=$(curl -s -X POST "${API_V1_BASE}/objets/$OBJET_ID/parametres" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"Température","type":"NUMERIQUE","regles":[{"type":"SEUIL_SIMPLE","direction":"max","valeur":35}]}')
PARAM_ID=$(echo "$PARAM" | jq -r '.id')

# 4. Récupérer la clé dispositif
CLE=$(curl -s "${API_V1_BASE}/objets/$OBJET_ID/appareil" \\
  -H "Authorization: Bearer $TOKEN" | jq -r '.cleAPI')

# 5. Envoyer une mesure (auth dispositif, pas JWT)
curl -X POST "${API_V1_BASE}/mesures/$OBJET_ID" \\
  -H "X-Api-Key: $CLE" \\
  -H "Content-Type: application/json" \\
  -d "{\\"parametreId\\":\\"$PARAM_ID\\",\\"valeur\\":28.5}"`,
    javascript: `// Parcours complet particulier — login → objet → paramètre → mesure
const base = "${API_V1_BASE}";

const { token } = await fetch(\`\${base}/auth/login\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "marie@example.com",
    motDePasse: "secret",
    seRappelerDeMoi: true,
  }),
}).then((r) => r.json());

const auth = { Authorization: \`Bearer \${token}\` };

const objet = await fetch(\`\${base}/objets\`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    nom: "Capteur serre",
    description: "Serre nord",
    type: "General",
  }),
}).then((r) => r.json());

const parametre = await fetch(\`\${base}/objets/\${objet.id}/parametres\`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    nom: "Température",
    type: "NUMERIQUE",
    regles: [{ type: "SEUIL_SIMPLE", direction: "max", valeur: 35 }],
  }),
}).then((r) => r.json());

const appareil = await fetch(\`\${base}/objets/\${objet.id}/appareil\`, {
  headers: auth,
}).then((r) => r.json());

await fetch(\`\${base}/mesures/\${objet.id}\`, {
  method: "POST",
  headers: {
    "X-Api-Key": appareil.cleAPI,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    parametreId: parametre.id,
    valeur: 28.5,
    horodatage: new Date().toISOString(),
  }),
});`,
    python: `import requests
from datetime import datetime

base = "${API_V1_BASE}"

login = requests.post(f"{base}/auth/login", json={
    "email": "marie@example.com",
    "motDePasse": "secret",
    "seRappelerDeMoi": True,
})
token = login.json()["token"]
headers = {"Authorization": f"Bearer {token}"}

objet = requests.post(f"{base}/objets", headers=headers, json={
    "nom": "Capteur serre",
    "description": "Serre nord",
    "type": "General",
}).json()

parametre = requests.post(
    f"{base}/objets/{objet['id']}/parametres",
    headers=headers,
    json={
        "nom": "Température",
        "type": "NUMERIQUE",
        "regles": [{"type": "SEUIL_SIMPLE", "direction": "max", "valeur": 35}],
    },
).json()

appareil = requests.get(
    f"{base}/objets/{objet['id']}/appareil",
    headers=headers,
).json()

requests.post(
    f"{base}/mesures/{objet['id']}",
    headers={"X-Api-Key": appareil["cleAPI"]},
    json={
        "parametreId": parametre["id"],
        "valeur": 28.5,
        "horodatage": datetime.utcnow().isoformat() + "Z",
    },
)`,
    java: `// 1. POST ${API_V1_BASE}/auth/login → token
// 2. POST ${API_V1_BASE}/objets (Bearer token) → objetId
// 3. POST ${API_V1_BASE}/objets/{id}/parametres → parametreId
// 4. GET  ${API_V1_BASE}/objets/{id}/appareil → cleAPI
// 5. POST ${API_V1_BASE}/mesures/{id} (X-Api-Key) avec parametreId + valeur`,
  },

  objets: {
    curl: `# Lister les objets (paginé)
curl "${API_V1_BASE}/objets?page=1&limite=10" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Créer un objet
curl -X POST "${API_V1_BASE}/objets" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"Camion 42","description":"Zone nord","type":"General"}'

# Détail, mise à jour, suppression
curl "${API_V1_BASE}/objets/OBJET_UUID" -H "Authorization: Bearer VOTRE_TOKEN_JWT"
curl -X PUT "${API_V1_BASE}/objets/OBJET_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"Camion 42 bis","description":"Mis à jour"}'
curl -X DELETE "${API_V1_BASE}/objets/OBJET_UUID" -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const token = "VOTRE_TOKEN_JWT";
const auth = { Authorization: \`Bearer \${token}\` };
const base = "${API_V1_BASE}/objets";

const liste = await fetch(\`\${base}?page=1&limite=10\`, { headers: auth }).then((r) => r.json());

const cree = await fetch(base, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ nom: "Camion 42", description: "Zone nord", type: "General" }),
}).then((r) => r.json());

const detail = await fetch(\`\${base}/\${cree.id}\`, { headers: auth }).then((r) => r.json());`,
    python: `import requests

token = "VOTRE_TOKEN_JWT"
headers = {"Authorization": f"Bearer {token}"}
base = "${API_V1_BASE}/objets"

liste = requests.get(base, headers=headers, params={"page": 1, "limite": 10}).json()
cree = requests.post(base, headers=headers, json={
    "nom": "Camion 42",
    "description": "Zone nord",
    "type": "General",
}).json()
detail = requests.get(f"{base}/{cree['id']}", headers=headers).json()`,
    java: `HttpRequest list = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets?page=1&limite=10"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  parametres: {
    curl: `# Lister les paramètres d'un objet
curl "${API_V1_BASE}/objets/OBJET_UUID/parametres" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Créer un paramètre STRING avec alertes
curl -X POST "${API_V1_BASE}/objets/OBJET_UUID/parametres" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nom": "Statut porte",
    "type": "CHAINE",
    "configuration": {
      "valeursAutorisees": ["OUVERTE", "FERMEE", "FORCEE"],
      "valeursDeclenchantes": ["FORCEE"]
    }
  }'

# Mettre à jour les règles
curl -X PUT "${API_V1_BASE}/objets/OBJET_UUID/parametres/PARAM_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"regles":[{"type":"SEUIL_SIMPLE","direction":"max","valeur":40}]}'`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };
const objetId = "OBJET_UUID";
const base = \`${API_V1_BASE}/objets/\${objetId}/parametres\`;

const liste = await fetch(base, { headers: auth }).then((r) => r.json());

const cree = await fetch(base, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    nom: "Statut porte",
    type: "CHAINE",
    configuration: {
      valeursAutorisees: ["OUVERTE", "FERMEE", "FORCEE"],
      valeursDeclenchantes: ["FORCEE"],
    },
  }),
}).then((r) => r.json());`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}
objet_id = "OBJET_UUID"
base = f"${API_V1_BASE}/objets/{objet_id}/parametres"

liste = requests.get(base, headers=headers).json()
cree = requests.post(base, headers=headers, json={
    "nom": "Statut porte",
    "type": "CHAINE",
    "configuration": {
        "valeursAutorisees": ["OUVERTE", "FERMEE", "FORCEE"],
        "valeursDeclenchantes": ["FORCEE"],
    },
}).json()`,
    java: `HttpRequest create = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/parametres"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {"nom":"Température","type":"NUMERIQUE","regles":[
          {"type":"SEUIL_SIMPLE","direction":"max","valeur":35}
        ]}
    """))
    .build();`,
  },

  appareil: {
    curl: `# Récupérer la clé dispositif (créée avec l'objet)
curl "${API_V1_BASE}/objets/OBJET_UUID/appareil" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Régénérer la clé (invalide l'ancienne)
curl -X POST "${API_V1_BASE}/objets/OBJET_UUID/appareil/regenerer-cle" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };
const objetId = "OBJET_UUID";

const appareil = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/appareil\`,
  { headers: auth }
).then((r) => r.json());
// { id, nom, cleAPI, lienEnvoi, actif }

const regen = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/appareil/regenerer-cle\`,
  { method: "POST", headers: auth }
).then((r) => r.json());`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}
objet_id = "OBJET_UUID"

appareil = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/appareil",
    headers=headers,
).json()

regen = requests.post(
    f"${API_V1_BASE}/objets/{objet_id}/appareil/regenerer-cle",
    headers=headers,
).json()`,
    java: `HttpRequest getDevice = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/appareil"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  alertes: {
    curl: `# Lister les alertes (filtres optionnels)
curl "${API_V1_BASE}/alertes?page=1&limite=20&estLue=false" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Marquer une alerte comme lue
curl -X POST "${API_V1_BASE}/alertes/ALERTE_UUID/marquer-lue" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Marquer toutes comme lues
curl -X POST "${API_V1_BASE}/alertes/marquer-toutes-lues" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };

const alertes = await fetch(
  \`${API_V1_BASE}/alertes?page=1&limite=20&estLue=false\`,
  { headers: auth }
).then((r) => r.json());
// { contenu, total, page, taillePage, ... }

await fetch(\`${API_V1_BASE}/alertes/\${alertes.contenu[0].id}/marquer-lue\`, {
  method: "POST",
  headers: auth,
});`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}

alertes = requests.get(
    "${API_V1_BASE}/alertes",
    headers=headers,
    params={"page": 1, "limite": 20, "estLue": False},
).json()

if alertes.get("contenu"):
    requests.post(
        f"${API_V1_BASE}/alertes/{alertes['contenu'][0]['id']}/marquer-lue",
        headers=headers,
    )`,
    java: `HttpRequest list = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/alertes?page=1&limite=20"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  historiqueMesures: {
    curl: `curl "${API_V1_BASE}/objets/OBJET_UUID/mesures?parametreId=PARAM_UUID&dateDebut=2026-06-01T00:00:00Z&dateFin=2026-06-09T23:59:59Z" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };
const params = new URLSearchParams({
  parametreId: "PARAM_UUID",
  dateDebut: "2026-06-01T00:00:00Z",
  dateFin: "2026-06-09T23:59:59Z",
});

const historique = await fetch(
  \`${API_V1_BASE}/objets/OBJET_UUID/mesures?\${params}\`,
  { headers: auth }
).then((r) => r.json());`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}
historique = requests.get(
    "${API_V1_BASE}/objets/OBJET_UUID/mesures",
    headers=headers,
    params={
        "parametreId": "PARAM_UUID",
        "dateDebut": "2026-06-01T00:00:00Z",
        "dateFin": "2026-06-09T23:59:59Z",
    },
).json()`,
    java: `HttpRequest history = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/mesures?parametreId=PARAM_UUID&dateDebut=2026-06-01T00:00:00Z&dateFin=2026-06-09T23:59:59Z"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  geoPosition: {
    curl: `# Dernière position GPS structurée
curl "${API_V1_BASE}/objets/OBJET_UUID/position?parametreId=PARAM_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Dernière valeur (tout type) via le détail paramètre
curl "${API_V1_BASE}/objets/OBJET_UUID/parametres/PARAM_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"
# → champ "derniereValeur" dans la réponse`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };

// Position GPS structurée (GEOSPATIAL)
const position = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/position?parametreId=\${parametreId}\`,
  { headers: auth }
).then((r) => r.json());
// { parametreId, objetId, mesure: { position }, timestamp }

// Dernière valeur (NUMERIQUE, CHAINE ou GEOSPATIAL) — champ universel
const parametre = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/parametres/\${parametreId}\`,
  { headers: auth }
).then((r) => r.json());
console.log(parametre.derniereValeur);`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}

position = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/position",
    headers=headers,
    params={"parametreId": parametre_id},
).json()

parametre = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/parametres/{parametre_id}",
    headers=headers,
).json()
print(parametre["derniereValeur"])`,
    java: `HttpRequest position = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/position?parametreId=PARAM_UUID"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  geoEta: {
    curl: `# ETA le long du trajet prédéfini actif
curl "${API_V1_BASE}/objets/OBJET_UUID/eta?parametreId=PARAM_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Historique trajet GPS (LineString)
curl "${API_V1_BASE}/objets/OBJET_UUID/historique?parametreId=PARAM_UUID&dateDebut=2026-06-01T00:00:00Z&dateFin=2026-06-09T23:59:59Z" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };

const eta = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/eta?parametreId=\${parametreId}\`,
  { headers: auth }
).then((r) => r.json());
// distanceRestanteMetres calculée le long du trajet prédéfini

const trajet = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/historique?parametreId=\${parametreId}&dateDebut=\${debut}&dateFin=\${fin}\`,
  { headers: auth }
).then((r) => r.json());`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}

eta = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/eta",
    headers=headers,
    params={"parametreId": parametre_id},
).json()

trajet = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/historique",
    headers=headers,
    params={
        "parametreId": parametre_id,
        "dateDebut": "2026-06-01T00:00:00Z",
        "dateFin": "2026-06-09T23:59:59Z",
    },
).json()`,
    java: `HttpRequest eta = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/eta?parametreId=PARAM_UUID"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  verifyEmail: {
    curl: `# Valider l'email après inscription
curl -X POST "${API_V1_BASE}/auth/verify-email" \\
  -H "Content-Type: application/json" \\
  -d '{"token": "TOKEN_RECU_PAR_EMAIL"}'

# Renvoyer l'email de vérification
curl -X POST "${API_V1_BASE}/auth/resend-verification" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "utilisateur@example.com"}'`,
    javascript: `// Valider l'email
await fetch("${API_V1_BASE}/auth/verify-email", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ token: "TOKEN_RECU_PAR_EMAIL" }),
});

// Renvoyer l'email
await fetch("${API_V1_BASE}/auth/resend-verification", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "utilisateur@example.com" }),
});`,
    python: `import requests

requests.post(
    "${API_V1_BASE}/auth/verify-email",
    json={"token": "TOKEN_RECU_PAR_EMAIL"},
)

requests.post(
    "${API_V1_BASE}/auth/resend-verification",
    json={"email": "utilisateur@example.com"},
)`,
    java: `HttpRequest verify = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/auth/verify-email"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {"token":"TOKEN_RECU_PAR_EMAIL"}
    """))
    .build();`,
  },

  profil: {
    curl: `# Mettre à jour le profil
curl -X PATCH "${API_V1_BASE}/profil" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"prenom":"Marie","nom":"Dupont"}'

# Changer le mot de passe
curl -X POST "${API_V1_BASE}/profil/changer-mot-de-passe" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"motDePasseActuel":"ancien","nouveauMotDePasse":"nouveau123!","confirmationMotDePasse":"nouveau123!"}'`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };

await fetch("${API_V1_BASE}/profil", {
  method: "PATCH",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ prenom: "Marie", nom: "Dupont" }),
});

await fetch("${API_V1_BASE}/profil/preferences", {
  method: "PATCH",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    langue: "fr",
    fuseauHoraire: "Europe/Paris",
    notificationsEmail: true,
    theme: "system",
  }),
});`,
    python: `import requests

headers = {
    "Authorization": "Bearer VOTRE_TOKEN_JWT",
    "Content-Type": "application/json",
}

requests.patch(
    "${API_V1_BASE}/profil",
    headers=headers,
    json={"prenom": "Marie", "nom": "Dupont"},
)

requests.patch(
    "${API_V1_BASE}/profil/preferences",
    headers=headers,
    json={"langue": "fr", "fuseauHoraire": "Europe/Paris", "notificationsEmail": True},
)`,
    java: `HttpRequest update = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/profil"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .header("Content-Type", "application/json")
    .method("PATCH", HttpRequest.BodyPublishers.ofString("""
        {"prenom":"Marie","nom":"Dupont"}
    """))
    .build();`,
  },

  photos: {
    curl: `# Lister les photos
curl "${API_V1_BASE}/objets/OBJET_UUID/photos" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"

# Uploader une photo (multipart)
curl -X POST "${API_V1_BASE}/objets/OBJET_UUID/photos" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -F "file=@/chemin/vers/photo.jpg"

# Supprimer une photo
curl -X DELETE "${API_V1_BASE}/objets/OBJET_UUID/photos/PHOTO_UUID" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const auth = { Authorization: "Bearer VOTRE_TOKEN_JWT" };
const objetId = "OBJET_UUID";

const photos = await fetch(
  \`${API_V1_BASE}/objets/\${objetId}/photos\`,
  { headers: auth }
).then((r) => r.json());

const form = new FormData();
form.append("file", fileInput.files[0]);
await fetch(\`${API_V1_BASE}/objets/\${objetId}/photos\`, {
  method: "POST",
  headers: auth,
  body: form,
});`,
    python: `import requests

headers = {"Authorization": "Bearer VOTRE_TOKEN_JWT"}
objet_id = "OBJET_UUID"

photos = requests.get(
    f"${API_V1_BASE}/objets/{objet_id}/photos",
    headers=headers,
).json()

with open("photo.jpg", "rb") as f:
    requests.post(
        f"${API_V1_BASE}/objets/{objet_id}/photos",
        headers=headers,
        files={"file": f},
    )`,
    java: `HttpRequest list = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/objets/OBJET_UUID/photos"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET().build();`,
  },

  exportRapports: {
    curl: `# Export de mesures
curl -X POST "${API_V1_BASE}/export/mesures" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreIds": ["PARAM_UUID"],
    "plageDate": {
      "debut": "2026-06-01T00:00:00Z",
      "fin": "2026-06-09T23:59:59Z"
    },
    "limite": 10000
  }'

# Générer un rapport
curl -X POST "${API_V1_BASE}/rapports/generer" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"portee":"objet","parametreIds":["PARAM_UUID"],"objetIds":["OBJET_UUID"]}'`,
    javascript: `const auth = {
  Authorization: "Bearer VOTRE_TOKEN_JWT",
  "Content-Type": "application/json",
};

const exportData = await fetch("${API_V1_BASE}/export/mesures", {
  method: "POST",
  headers: auth,
  body: JSON.stringify({
    parametreIds: ["PARAM_UUID"],
    plageDate: {
      debut: "2026-06-01T00:00:00Z",
      fin: "2026-06-09T23:59:59Z",
    },
    limite: 10000,
  }),
}).then((r) => r.json());

const rapport = await fetch("${API_V1_BASE}/rapports/generer", {
  method: "POST",
  headers: auth,
  body: JSON.stringify({
    portee: "objet",
    parametreIds: ["PARAM_UUID"],
    objetIds: ["OBJET_UUID"],
  }),
}).then((r) => r.json());`,
    python: `import requests

headers = {
    "Authorization": "Bearer VOTRE_TOKEN_JWT",
    "Content-Type": "application/json",
}

export_data = requests.post(
    "${API_V1_BASE}/export/mesures",
    headers=headers,
    json={
        "parametreIds": ["PARAM_UUID"],
        "plageDate": {
            "debut": "2026-06-01T00:00:00Z",
            "fin": "2026-06-09T23:59:59Z",
        },
        "limite": 10000,
    },
).json()

rapport = requests.post(
    "${API_V1_BASE}/rapports/generer",
    headers=headers,
    json={
        "portee": "objet",
        "parametreIds": ["PARAM_UUID"],
        "objetIds": ["OBJET_UUID"],
    },
).json()`,
    java: `HttpRequest export = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/export/mesures"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {"parametreIds":["PARAM_UUID"],"limite":10000}
    """))
    .build();`,
  },

  plateforme: {
    curl: `# Lister les templates (JWT plateforme)
curl "${API_V1_BASE}/plateforme/templates" \\
  -H "Authorization: Bearer VOTRE_JWT_PLATEFORME"

# Créer une clé API gf_org_
curl -X POST "${API_V1_BASE}/plateforme/cles-api" \\
  -H "Authorization: Bearer VOTRE_JWT_PLATEFORME" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"Production ERP"}'

# Configurer le webhook
curl -X PATCH "${API_V1_BASE}/plateforme/webhook" \\
  -H "Authorization: Bearer VOTRE_JWT_PLATEFORME" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://votre-app.com/webhooks/geofence","secret":"hmac-secret","estActive":true}'`,
    javascript: `const auth = {
  Authorization: "Bearer VOTRE_JWT_PLATEFORME",
  "Content-Type": "application/json",
};

const templates = await fetch("${API_V1_BASE}/plateforme/templates", {
  headers: auth,
}).then((r) => r.json());

const cle = await fetch("${API_V1_BASE}/plateforme/cles-api", {
  method: "POST",
  headers: auth,
  body: JSON.stringify({ nom: "Production ERP" }),
}).then((r) => r.json());
// cle.valeur = gf_org_… (visible une seule fois)

await fetch("${API_V1_BASE}/plateforme/webhook", {
  method: "PATCH",
  headers: auth,
  body: JSON.stringify({
    url: "https://votre-app.com/webhooks/geofence",
    secret: "hmac-secret",
    estActive: true,
  }),
});`,
    python: `import requests

headers = {
    "Authorization": "Bearer VOTRE_JWT_PLATEFORME",
    "Content-Type": "application/json",
}

templates = requests.get(
    "${API_V1_BASE}/plateforme/templates",
    headers=headers,
).json()

cle = requests.post(
    "${API_V1_BASE}/plateforme/cles-api",
    headers=headers,
    json={"nom": "Production ERP"},
).json()

requests.patch(
    "${API_V1_BASE}/plateforme/webhook",
    headers=headers,
    json={
        "url": "https://votre-app.com/webhooks/geofence",
        "secret": "hmac-secret",
        "estActive": True,
    },
)`,
    java: `HttpRequest templates = HttpRequest.newBuilder()
    .uri(URI.create("${API_V1_BASE}/plateforme/templates"))
    .header("Authorization", "Bearer VOTRE_JWT_PLATEFORME")
    .GET().build();`,
  },
};

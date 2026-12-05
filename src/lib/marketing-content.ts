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
    "timestamp": "2026-06-09T10:30:00Z"
  }'

# Exemple 2 — Paramètre STRING (statut machine)
curl -X POST "${API_V1_BASE}/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-statut",
    "valeur": "EN_PANNE",
    "timestamp": "2026-06-09T10:30:05Z"
  }'

# Exemple 3 — Paramètre GEOSPATIAL (position GPS)
curl -X POST "${API_V1_BASE}/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-gps",
    "valeur": { "lat": 3.864, "lng": 11.518 },
    "timestamp": "2026-06-09T10:30:10Z"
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
      timestamp: new Date().toISOString(),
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
            "timestamp": datetime.utcnow().isoformat() + "Z",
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
          "timestamp": "%s"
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
        "parametreNom": "temperature",
        "valeur": 24.5,
        "timestamp": "2026-06-09T10:30:00Z"
      },
      {
        "parametreId": "uuid-parametre-2",
        "parametreNom": "humidite",
        "valeur": 42.0,
        "timestamp": "2026-06-09T10:31:00Z"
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
        parametreNom: "temperature",
        valeur: 24.5,
        timestamp: new Date().toISOString(),
      },
      {
        parametreId: "uuid-parametre-2",
        parametreNom: "humidite",
        valeur: 42.0,
        timestamp: new Date(Date.now() + 60000).toISOString(),
      },
    ],
  }),
});
const data = await response.json();
// { accepte: 2, alertesDeclenchees: 0, echecs: [] }`,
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
                "parametreNom": "temperature",
                "valeur": 24.5,
                "timestamp": now.isoformat() + "Z",
            },
            {
                "parametreId": "uuid-parametre-2",
                "parametreNom": "humidite",
                "valeur": 42.0,
                "timestamp": (now + timedelta(minutes=1)).isoformat() + "Z",
            },
        ]
    },
)
resultat = response.json()
print(resultat["accepte"], resultat["alertesDeclenchees"], resultat["echecs"])`,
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
              "parametreNom": "temperature",
              "valeur": 24.5,
              "timestamp": "%s"
            },
            {
              "parametreId": "uuid-parametre-2",
              "parametreNom": "humidite",
              "valeur": 42.0,
              "timestamp": "%s"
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
    curl: `# En-têtes reçus à chaque livraison
# X-Geofence-Event: alert.raised
# X-Geofence-Alert-Id: 8f14e45f-ceea-467f-a4b1-2f1a1b1e0b3c
# X-Geofence-Signature: sha256=9b7c1e...  (si un secret est configuré)
# Content-Type: application/json
#
# Corps brut (octet par octet) :
{
  "alertId": "8f14e45f-ceea-467f-a4b1-2f1a1b1e0b3c",
  "objetId": "39adce46-1b2f-4c2a-9d3e-5a6b7c8d9e0f",
  "identifiantUtilisateur": "client-123",
  "parametre": "Température cargo",
  "message": "Température cargo dépasse le seuil critique",
  "valeurDeclenchante": 28.5,
  "createdAt": "2026-06-09T10:30:00Z"
}`,
    javascript: `// ⚠️ Vérifiez la signature sur le corps BRUT, pas sur un objet re-parsé.
// En Express, montez express.raw() sur cette route avant express.json().
const crypto = require("crypto");
const express = require("express");
const app = express();

function verifySignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = signatureHeader.replace("sha256=", "");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

app.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const rawBody = req.body; // Buffer
  const signature = req.headers["x-geofence-signature"];
  const secret = process.env.GEOFENCE_WEBHOOK_SECRET;

  if (!verifySignature(rawBody, signature, secret)) {
    return res.status(401).send("Signature invalide");
  }

  // Idempotence : un même alertId peut être livré plusieurs fois (retries)
  const event = req.headers["x-geofence-event"];
  const alertId = req.headers["x-geofence-alert-id"];
  const payload = JSON.parse(rawBody.toString("utf8"));

  if (event === "alert.raised") {
    console.log(\`Alerte \${alertId} sur \${payload.parametre} = \${payload.valeurDeclenchante}\`);
    console.log(\`Utilisateur plateforme: \${payload.identifiantUtilisateur}\`);
  }

  res.status(200).send("OK"); // Renvoyez un 2xx rapidement, sinon Geofence retente
});`,
    python: `import hmac
import hashlib
from flask import Flask, request

app = Flask(__name__)

def verify_signature(raw_body: bytes, signature: str, secret: str) -> bool:
    if not signature:
        return False
    expected = hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    received = signature.replace("sha256=", "")
    return hmac.compare_digest(expected, received)

@app.route("/webhook", methods=["POST"])
def webhook():
    raw_body = request.get_data()  # corps brut, avant tout parsing
    signature = request.headers.get("X-Geofence-Signature")
    secret = "VOTRE_SECRET_WEBHOOK"

    if not verify_signature(raw_body, signature, secret):
        return "Signature invalide", 401

    event = request.headers.get("X-Geofence-Event")
    alert_id = request.headers.get("X-Geofence-Alert-Id")
    payload = request.get_json(force=True)

    if event == "alert.raised":
        # Idempotence : dédupliquez sur alert_id, des retries sont possibles
        print(f"Alerte {alert_id} — {payload['parametre']} = {payload['valeurDeclenchante']}")
        print(f"Client: {payload['identifiantUtilisateur']}")

    return "OK", 200  # 2xx rapide pour éviter les retries`,
    java: `import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class WebhookVerifier {

    /** Vérifie X-Geofence-Signature sur le corps BRUT (avant désérialisation JSON). */
    public static boolean verifySignature(
        byte[] rawBody,
        String signature,
        String secret
    ) throws Exception {
        if (signature == null || !signature.startsWith("sha256=")) {
            return false;
        }
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));

        String expected = bytesToHex(mac.doFinal(rawBody));
        String received = signature.substring("sha256=".length());

        return MessageDigest.isEqual(
            expected.getBytes(StandardCharsets.UTF_8),
            received.getBytes(StandardCharsets.UTF_8)
        );
    }

    /** Idempotence : dédupliquez sur l'en-tête X-Geofence-Alert-Id. */
    public static void handle(byte[] rawBody, String signature, String event, String alertId) throws Exception {
        if (!verifySignature(rawBody, signature, System.getenv("GEOFENCE_WEBHOOK_SECRET"))) {
            throw new SecurityException("Signature webhook invalide");
        }
        if ("alert.raised".equals(event)) {
            // Désérialisez seulement après validation de la signature
            System.out.println("Alerte " + alertId);
        }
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
    parametreNom: parametre.nom,
    valeur: 28.5,
    timestamp: new Date().toISOString(),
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
        "parametreNom": parametre["nom"],
        "valeur": 28.5,
        "timestamp": datetime.utcnow().isoformat() + "Z",
    },
)`,
    java: `// 1. POST ${API_V1_BASE}/auth/login → token
// 2. POST ${API_V1_BASE}/objets (Bearer token) → objetId
// 3. POST ${API_V1_BASE}/objets/{id}/parametres → parametreId
// 4. GET  ${API_V1_BASE}/objets/{id}/appareil → cleAPI
// 5. POST ${API_V1_BASE}/mesures/{id} (X-Api-Key) avec parametreId + valeur`,
  },

  // Parcours plateforme B2B — de l'inscription à la première mesure
  parcoursPlateforme: {
    curl: `# 1. Inscription compte plateforme (isPlateforme: true)
curl -X POST "${API_V1_BASE}/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prenom": "Marie",
    "nom": "Dupont",
    "email": "ops@votre-saas.com",
    "motDePasse": "MotDePasseSecurise123!",
    "confirmationMotDePasse": "MotDePasseSecurise123!",
    "isPlateforme": true,
    "nomPlateforme": "MaFlotte SaaS",
    "secteurActivite": "Logistique",
    "prenomAdmin": "Marie",
    "nomAdmin": "Dupont",
    "acceptationCGU": true
  }'

# 2. Vérifier l'email, puis se connecter (JWT)
curl -X POST "${API_V1_BASE}/auth/verify-email" \\
  -H "Content-Type: application/json" -d '{"token":"TOKEN_RECU_PAR_EMAIL"}'

TOKEN=$(curl -s -X POST "${API_V1_BASE}/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"ops@votre-saas.com","motDePasse":"MotDePasseSecurise123!"}' \\
  | jq -r '.token')

# 3. Créer un template réutilisable
TEMPLATE=$(curl -s -X POST "${API_V1_BASE}/plateforme/templates" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nom": "Véhicule flotte",
    "description": "Capteurs standard",
    "typesParametres": [
      { "nom": "Position GPS", "type": "GEOSPATIAL" },
      { "nom": "Température", "type": "NUMERIQUE", "unite": "°C" }
    ]
  }' | jq -r '.id')

# 4. Générer une clé plateforme gf_org_ (visible UNE SEULE FOIS)
CLE_ORG=$(curl -s -X POST "${API_V1_BASE}/plateforme/cles-api" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"nom":"backend-prod"}' | jq -r '.cleComplete')

# 5. Instancier un objet pour un client
INSTANCE=$(curl -s -X POST "${API_V1_BASE}/instances" \\
  -H "X-Platform-Api-Key: $CLE_ORG" \\
  -H "Content-Type: application/json" \\
  -d "{
    \\"typeObjetId\\": \\"$TEMPLATE\\",
    \\"nom\\": \\"Camion client 102\\",
    \\"identifiantUtilisateur\\": \\"client_9821\\"
  }")
OBJET_ID=$(echo "$INSTANCE" | jq -r '.objetId')
CLE_DEV=$(echo "$INSTANCE" | jq -r '.dispositif.cleAPI')
PARAM_ID=$(echo "$INSTANCE" | jq -r '.configurationMobile.capteursCatalogue[0].parametreId')

# 6. Envoyer une mesure depuis le dispositif
curl -X POST "${API_V1_BASE}/mesures/$OBJET_ID" \\
  -H "X-Api-Key: $CLE_DEV" \\
  -H "Content-Type: application/json" \\
  -d "{\\"parametreId\\":\\"$PARAM_ID\\",\\"valeur\\":24.5,\\"timestamp\\":\\"2026-06-09T10:30:00Z\\"}"

# 7. Vérifier la connexion (réponse : {"ok":true})
curl "${API_V1_BASE}/mesures/$OBJET_ID/ping" -H "X-Api-Key: $CLE_DEV"

# 8. Configurer le webhook pour recevoir les alertes
curl -X PATCH "${API_V1_BASE}/plateforme/webhook" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://votre-saas.com/webhooks/geofence",
    "secret": "VOTRE_SECRET_HMAC",
    "estActive": true,
    "nombreTentativesMax": 3
  }'`,
    javascript: `// Parcours plateforme B2B complet
const base = "${API_V1_BASE}";

// 1. Inscription plateforme
await fetch(\`\${base}/auth/register\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prenom: "Marie",
    nom: "Dupont",
    email: "ops@votre-saas.com",
    motDePasse: "MotDePasseSecurise123!",
    confirmationMotDePasse: "MotDePasseSecurise123!",
    isPlateforme: true,
    nomPlateforme: "MaFlotte SaaS",
    secteurActivite: "Logistique",
    prenomAdmin: "Marie",
    nomAdmin: "Dupont",
    acceptationCGU: true,
  }),
});

// 2. Vérification email puis login JWT
await fetch(\`\${base}/auth/verify-email\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ token: "TOKEN_RECU_PAR_EMAIL" }),
});

const { token } = await fetch(\`\${base}/auth/login\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "ops@votre-saas.com",
    motDePasse: "MotDePasseSecurise123!",
  }),
}).then((r) => r.json());

const auth = { Authorization: \`Bearer \${token}\` };

// 3. Template réutilisable
const template = await fetch(\`\${base}/plateforme/templates\`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    nom: "Véhicule flotte",
    description: "Capteurs standard",
    typesParametres: [
      { nom: "Position GPS", type: "GEOSPATIAL" },
      { nom: "Température", type: "NUMERIQUE", unite: "°C" },
    ],
  }),
}).then((r) => r.json());

// 4. Clé plateforme — cleComplete n'est renvoyée qu'ici, stockez-la côté serveur
const cleOrg = await fetch(\`\${base}/plateforme/cles-api\`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ nom: "backend-prod" }),
}).then((r) => r.json());

// 5. Instanciation : la réponse contient déjà les parametreId
const instance = await fetch(\`\${base}/instances\`, {
  method: "POST",
  headers: {
    "X-Platform-Api-Key": cleOrg.cleComplete,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    typeObjetId: template.id,
    nom: "Camion client 102",
    identifiantUtilisateur: "client_9821",
  }),
}).then((r) => r.json());

const { objetId, dispositif } = instance;
const parametres = [
  ...(instance.configurationMobile.capteursCatalogue ?? []),
  ...(instance.configurationMobile.capteursFictifs ?? []),
];

// 6. Mesure depuis le dispositif (clé dev_)
await fetch(\`\${base}/mesures/\${objetId}\`, {
  method: "POST",
  headers: { "X-Api-Key": dispositif.cleAPI, "Content-Type": "application/json" },
  body: JSON.stringify({
    parametreId: parametres[0].parametreId,
    valeur: 24.5,
    timestamp: new Date().toISOString(),
  }),
});

// 7. Ping : { ok: true }
const ping = await fetch(\`\${base}/mesures/\${objetId}/ping\`, {
  headers: { "X-Api-Key": dispositif.cleAPI },
}).then((r) => r.json());

// 8. Webhook
await fetch(\`\${base}/plateforme/webhook\`, {
  method: "PATCH",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    url: "https://votre-saas.com/webhooks/geofence",
    secret: process.env.GEOFENCE_WEBHOOK_SECRET,
    estActive: true,
    nombreTentativesMax: 3,
  }),
});`,
    python: `import os
import requests
from datetime import datetime, timezone

base = "${API_V1_BASE}"

# 1. Inscription plateforme
requests.post(f"{base}/auth/register", json={
    "prenom": "Marie",
    "nom": "Dupont",
    "email": "ops@votre-saas.com",
    "motDePasse": "MotDePasseSecurise123!",
    "confirmationMotDePasse": "MotDePasseSecurise123!",
    "isPlateforme": True,
    "nomPlateforme": "MaFlotte SaaS",
    "secteurActivite": "Logistique",
    "prenomAdmin": "Marie",
    "nomAdmin": "Dupont",
    "acceptationCGU": True,
}).raise_for_status()

# 2. Vérification email puis login
requests.post(f"{base}/auth/verify-email",
              json={"token": "TOKEN_RECU_PAR_EMAIL"}).raise_for_status()

token = requests.post(f"{base}/auth/login", json={
    "email": "ops@votre-saas.com",
    "motDePasse": "MotDePasseSecurise123!",
}).json()["token"]
auth = {"Authorization": f"Bearer {token}"}

# 3. Template
template = requests.post(
    f"{base}/plateforme/templates",
    headers=auth,
    json={
        "nom": "Véhicule flotte",
        "description": "Capteurs standard",
        "typesParametres": [
            {"nom": "Position GPS", "type": "GEOSPATIAL"},
            {"nom": "Température", "type": "NUMERIQUE", "unite": "°C"},
        ],
    },
).json()

# 4. Clé plateforme — seule la création renvoie cleComplete
cle_org = requests.post(
    f"{base}/plateforme/cles-api",
    headers=auth,
    json={"nom": "backend-prod"},
).json()["cleComplete"]

# 5. Instanciation
instance = requests.post(
    f"{base}/instances",
    headers={"X-Platform-Api-Key": cle_org},
    json={
        "typeObjetId": template["id"],
        "nom": "Camion client 102",
        "identifiantUtilisateur": "client_9821",
    },
).json()

objet_id = instance["objetId"]
cle_dev = instance["dispositif"]["cleAPI"]
config = instance["configurationMobile"]
parametres = config.get("capteursCatalogue", []) + config.get("capteursFictifs", [])

# 6. Mesure
requests.post(
    f"{base}/mesures/{objet_id}",
    headers={"X-Api-Key": cle_dev},
    json={
        "parametreId": parametres[0]["parametreId"],
        "valeur": 24.5,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    },
).raise_for_status()

# 7. Ping — {"ok": true}
assert requests.get(f"{base}/mesures/{objet_id}/ping",
                    headers={"X-Api-Key": cle_dev}).json()["ok"] is True

# 8. Webhook
requests.patch(
    f"{base}/plateforme/webhook",
    headers=auth,
    json={
        "url": "https://votre-saas.com/webhooks/geofence",
        "secret": os.environ["GEOFENCE_WEBHOOK_SECRET"],
        "estActive": True,
        "nombreTentativesMax": 3,
    },
).raise_for_status()`,
    java: `// 1. POST ${API_V1_BASE}/auth/register (isPlateforme=true)
//    → POST ${API_V1_BASE}/auth/verify-email { token }
// 2. POST ${API_V1_BASE}/auth/login { email, motDePasse } → token
// 3. POST ${API_V1_BASE}/plateforme/templates (Bearer JWT) → id
// 4. POST ${API_V1_BASE}/plateforme/cles-api (Bearer JWT) → cleComplete (une seule fois)
// 5. POST ${API_V1_BASE}/instances
//      Header: X-Platform-Api-Key: gf_org_...
//      → objetId, dispositif.cleAPI, configurationMobile.capteursCatalogue[].parametreId
// 6. POST ${API_V1_BASE}/mesures/{objetId} (X-Api-Key: dev_...) avec parametreId, valeur, timestamp
// 7. GET  ${API_V1_BASE}/mesures/{objetId}/ping → {"ok": true}
// 8. PATCH ${API_V1_BASE}/plateforme/webhook { url, secret, estActive, nombreTentativesMax }`,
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
// { elements, total, page, limite, totalPages, aSuivant, aPrecedent }

await fetch(\`${API_V1_BASE}/alertes/\${alertes.elements[0].id}/marquer-lue\`, {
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

if alertes.get("elements"):
    requests.post(
        f"${API_V1_BASE}/alertes/{alertes['elements'][0]['id']}/marquer-lue",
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

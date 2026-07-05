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

// URL de base de l'API - à configurer selon l'environnement
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const API_CODE_EXAMPLES = {
  // Authentification - Login
  login: {
    curl: `curl -X POST "${API_BASE_URL}/v1/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "utilisateur@example.com",
    "motDePasse": "votreMotDePasse",
    "seRappelerDeMoi": true
  }'`,
    javascript: `const response = await fetch("${API_BASE_URL}/v1/auth/login", {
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
    "${API_BASE_URL}/v1/auth/login",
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
    .uri(URI.create("${API_BASE_URL}/v1/auth/login"))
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
    curl: `curl -X POST "${API_BASE_URL}/v1/instances" \\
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
    javascript: `const response = await fetch("${API_BASE_URL}/v1/instances", {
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
    "${API_BASE_URL}/v1/instances",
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
    .uri(URI.create("${API_BASE_URL}/v1/instances"))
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
curl -X POST "${API_BASE_URL}/v1/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-temperature",
    "valeur": 24.5,
    "horodatage": "2026-06-09T10:30:00Z"
  }'

# Exemple 2 — Paramètre STRING (statut machine)
curl -X POST "${API_BASE_URL}/v1/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-statut",
    "valeur": "EN_PANNE",
    "horodatage": "2026-06-09T10:30:05Z"
  }'

# Exemple 3 — Paramètre GEOSPATIAL (position GPS)
curl -X POST "${API_BASE_URL}/v1/mesures/39adce46-86f4-4520-819c-d82ea7dfecae" \\
  -H "X-Api-Key: dev_0wt6p5i1z26lrwwdlqv9" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-gps",
    "valeur": { "lat": 3.864, "lng": 11.518 },
    "horodatage": "2026-06-09T10:30:10Z"
  }'`,
    javascript: `const objetId = "39adce46-86f4-4520-819c-d82ea7dfecae";
const apiKey  = "dev_0wt6p5i1z26lrwwdlqv9";
const baseUrl = "${API_BASE_URL}/v1/mesures";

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
base_url = f"${API_BASE_URL}/v1/mesures/{objet_id}"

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
        .uri(URI.create("${API_BASE_URL}/v1/mesures/" + objetId))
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
    curl: `curl -X POST "${API_BASE_URL}/v1/mesures/{objetId}/lot" \\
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
const response = await fetch(\`${API_BASE_URL}/v1/mesures/\${objetId}/lot\`, {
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
    f"${API_BASE_URL}/v1/mesures/{objet_id}/lot",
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
    .uri(URI.create("${API_BASE_URL}/v1/mesures/" + objetId + "/lot"))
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
};

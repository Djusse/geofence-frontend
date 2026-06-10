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
  // Authentification - Register
  register: {
    curl: `curl -X POST "${API_BASE_URL}/v1/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prenom": "Jean",
    "nom": "Dupont",
    "email": "jean.dupont@example.com",
    "motDePasse": "MotDePasseSecurise123!",
    "confirmationMotDePasse": "MotDePasseSecurise123!",
    "isPlateforme": false,
    "acceptationCGU": true
  }'`,
    javascript: `const response = await fetch("${API_BASE_URL}/v1/auth/register", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    prenom: "Jean",
    nom: "Dupont",
    email: "jean.dupont@example.com",
    motDePasse: "MotDePasseSecurise123!",
    confirmationMotDePasse: "MotDePasseSecurise123!",
    isPlateforme: false,
    acceptationCGU: true,
  }),
});
const data = await response.json();`,
    python: `import requests

response = requests.post(
    "${API_BASE_URL}/v1/auth/register",
    json={
        "prenom": "Jean",
        "nom": "Dupont",
        "email": "jean.dupont@example.com",
        "motDePasse": "MotDePasseSecurise123!",
        "confirmationMotDePasse": "MotDePasseSecurise123!",
        "isPlateforme": False,
        "acceptationCGU": True,
    },
)
print(response.json())`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_BASE_URL}/v1/auth/register"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "prenom": "Jean",
          "nom": "Dupont",
          "email": "jean.dupont@example.com",
          "motDePasse": "MotDePasseSecurise123!",
          "confirmationMotDePasse": "MotDePasseSecurise123!",
          "isPlateforme": false,
          "acceptationCGU": true
        }
    """))
    .build();`,
  },
  // Envoyer une mesure simple
  mesure: {
    curl: `curl -X POST "${API_BASE_URL}/v1/mesures/{objetId}" \\
  -H "X-Api-Key: VOTRE_CLE_API_DISPOSITIF" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "uuid-du-parametre",
    "valeur": 24.5,
    "horodatage": "2026-06-09T10:30:00Z"
  }'`,
    javascript: `const objetId = "uuid-de-votre-objet";
const response = await fetch(\`${API_BASE_URL}/v1/mesures/\${objetId}\`, {
  method: "POST",
  headers: {
    "X-Api-Key": "VOTRE_CLE_API_DISPOSITIF",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    parametreId: "uuid-du-parametre",
    valeur: 24.5,
    horodatage: new Date().toISOString(),
  }),
});
const data = await response.json();
// data contient: { accepte, mesureId, alertesDeclenchees }
console.log(\`Alertes déclenchées: \${data.alertesDeclenchees}\`);`,
    python: `import requests
from datetime import datetime

objet_id = "uuid-de-votre-objet"
response = requests.post(
    f"${API_BASE_URL}/v1/mesures/{objet_id}",
    headers={"X-Api-Key": "VOTRE_CLE_API_DISPOSITIF"},
    json={
        "parametreId": "uuid-du-parametre",
        "valeur": 24.5,
        "horodatage": datetime.utcnow().isoformat() + "Z",
    },
)
data = response.json()
print(f"Accepté: {data['accepte']}, Alertes: {data['alertesDeclenchees']}")`,
    java: `String objetId = "uuid-de-votre-objet";
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_BASE_URL}/v1/mesures/" + objetId))
    .header("X-Api-Key", "VOTRE_CLE_API_DISPOSITIF")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "parametreId": "uuid-du-parametre",
          "valeur": 24.5,
          "horodatage": "%s"
        }
    """.formatted(Instant.now().toString())))
    .build();
HttpResponse<String> response = client.send(request, 
    HttpResponse.BodyHandlers.ofString());`,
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
  // Lister les objets
  listObjets: {
    curl: `curl -X GET "${API_BASE_URL}/v1/objets?page=1&limite=10" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT"`,
    javascript: `const response = await fetch("${API_BASE_URL}/v1/objets?page=1&limite=10", {
  method: "GET",
  headers: {
    Authorization: "Bearer VOTRE_TOKEN_JWT",
  },
});
const data = await response.json();
// data contient: { contenu: [...], total, page, taillePage }
console.log(\`Total objets: \${data.total}\`);`,
    python: `import requests

response = requests.get(
    "${API_BASE_URL}/v1/objets",
    headers={"Authorization": "Bearer VOTRE_TOKEN_JWT"},
    params={"page": 1, "limite": 10},
)
data = response.json()
print(f"Total: {data['total']}")
for objet in data["contenu"]:
    print(f"- {objet['nom']}: {objet['statut']}")`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_BASE_URL}/v1/objets?page=1&limite=10"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .GET()
    .build();
HttpResponse<String> response = client.send(request, 
    HttpResponse.BodyHandlers.ofString());`,
  },
  // Créer un objet
  createObjet: {
    curl: `curl -X POST "${API_BASE_URL}/v1/objets" \\
  -H "Authorization: Bearer VOTRE_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nom": "Camion Livraison 42",
    "description": "Camion frigorifique zone Nord",
    "identifiantExterne": "TRUCK-042"
  }'`,
    javascript: `const response = await fetch("${API_BASE_URL}/v1/objets", {
  method: "POST",
  headers: {
    Authorization: "Bearer VOTRE_TOKEN_JWT",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    nom: "Camion Livraison 42",
    description: "Camion frigorifique zone Nord",
    identifiantExterne: "TRUCK-042",
  }),
});
const objet = await response.json();
console.log(\`Objet créé avec ID: \${objet.id}\`);`,
    python: `import requests

response = requests.post(
    "${API_BASE_URL}/v1/objets",
    headers={"Authorization": "Bearer VOTRE_TOKEN_JWT"},
    json={
        "nom": "Camion Livraison 42",
        "description": "Camion frigorifique zone Nord",
        "identifiantExterne": "TRUCK-042",
    },
)
objet = response.json()
print(f"Objet créé: {objet['id']}")`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${API_BASE_URL}/v1/objets"))
    .header("Authorization", "Bearer VOTRE_TOKEN_JWT")
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""
        {
          "nom": "Camion Livraison 42",
          "description": "Camion frigorifique zone Nord",
          "identifiantExterne": "TRUCK-042"
        }
    """))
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

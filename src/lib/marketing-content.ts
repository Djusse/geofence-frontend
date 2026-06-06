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

export const API_CODE_EXAMPLES = {
  mesure: {
    curl: `curl -X POST "https://api.geofence.io/v1/measurements" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "parameterId": "param-123",
    "value": 24.5,
    "timestamp": "2026-05-26T10:30:00Z"
  }'`,
    javascript: `const response = await fetch("https://api.geofence.io/v1/measurements", {
  method: "POST",
  headers: {
    Authorization: "Bearer YOUR_API_KEY",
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
    headers={"Authorization": "Bearer YOUR_API_KEY"},
    json={
        "parameterId": "param-123",
        "value": 24.5,
        "timestamp": "2026-05-26T10:30:00Z",
    },
)
print(response.json())`,
    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://api.geofence.io/v1/measurements"))
    .header("Authorization", "Bearer YOUR_API_KEY")
    .header("Content-Type", "application/json")
  .POST(HttpRequest.BodyPublishers.ofString("""
    {"parameterId":"param-123","value":24.5}
  """))
    .build();
HttpResponse<String> response = client.send(request, BodyHandlers.ofString());`,
  },
};

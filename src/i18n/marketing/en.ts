import type { MarketingContent } from "./types";

export const marketingEn: MarketingContent = {
  nav: {
    features: "Features",
    pricing: "Pricing",
    apiDocs: "API Docs",
    faq: "FAQ",
    login: "Sign in",
  },
  header: {
    openMenu: "Open menu",
    closeMenu: "Close menu",
    navMenu: "Navigation menu",
  },
  footer: {
    tagline:
      "Smart monitoring for connected objects — alerts, maps and real-time API.",
    product: "Product",
    account: "Account",
    contact: "Contact",
    register: "Sign up",
    login: "Sign in",
    dashboard: "Dashboard",
    terms: "Terms",
    privacy: "Privacy",
    copyright: "All rights reserved.",
  },
  hero: {
    badge: "Connected monitoring, finally simple",
    monitor: "Monitor",
    any: "Any",
    realtime: "in real time",
    spacerWord: "parameter",
    rotatingWords: ["object", "parameter", "location"],
    subtitle:
      "Bring your sensors and equipment together in one place, track what matters and get alerted as soon as something important changes — without complex setup.",
    instantUpdates: "Instant updates",
    securedData: "Protected data",
    emailAlerts: "Email alerts",
    ctaStart: "Start for free",
    ctaHowItWorks: "See how it works",
    usedByTeams: "Trusted by teams at",
  },
  howItWorks: {
    title: "How it works",
    subtitle: "From creating your first object to your first alert in four simple steps.",
    steps: [
      {
        numero: 1,
        titre: "Create your objects",
        description:
          "Define what you want to monitor: vehicles, sensors, equipment or mobile assets.",
      },
      {
        numero: 2,
        titre: "Configure parameters",
        description:
          "Add numeric, geospatial or text parameters with custom alert rules.",
      },
      {
        numero: 3,
        titre: "Connect your devices",
        description:
          "Send measurements via the REST API with your device key — integration in minutes.",
      },
      {
        numero: 4,
        titre: "Monitor in real time",
        description:
          "View data, receive alerts and analyze history from your dashboard.",
      },
    ],
  },
  features: {
    badge: "Features",
    title: "Key features",
    description:
      "Everything you need to monitor, alert and integrate your connected objects.",
    items: [
      {
        id: "monitoring",
        titre: "Real-time monitoring",
        description:
          "Interactive charts and maps that update automatically to track your objects.",
      },
      {
        id: "alerts",
        titre: "Smart alerts",
        description:
          "Thresholds, geographic zones and trend detection — email or webhook notifications.",
      },
      {
        id: "geolocation",
        titre: "Advanced geolocation",
        description:
          "Circular or polygon zones, predefined routes and ETA calculation on an interactive map.",
      },
      {
        id: "multi-objects",
        titre: "Multi-object management",
        description:
          "Create and organize as many objects as your plan allows, with full history.",
      },
      {
        id: "api",
        titre: "API integration",
        description:
          "Documented REST API, device keys and platform webhooks for your existing systems.",
      },
      {
        id: "security",
        titre: "Security & compliance",
        description:
          "JWT authentication, HTTPS encryption and role-based access (individual, org, admin).",
      },
    ],
  },
  parameterTypes: {
    badge: "IoT flexibility",
    title: "Three parameter types",
    description:
      "Numeric, geospatial or string — configure the right rules for each measurement.",
    dataTypeLabel: "Data type",
    examplesLabel: "Measurement examples",
    capabilitiesLabel: "Built-in capabilities",
    tabs: [
      {
        id: "numerique",
        label: "Numeric",
        titre: "Temperature, level, speed…",
        description:
          "Monitor continuous values with simple thresholds, dynamic ranges or trend detection.",
        exemples: [
          { id: "engine-temp", label: "Engine temperature (°C)" },
          { id: "fuel-level", label: "Fuel level (%)" },
          { id: "pressure", label: "Pressure (bar)" },
        ],
        capacites: [
          "Min / max thresholds with severity",
          "Dynamic time ranges",
          "Percentage variation detection",
          "Charts with colored zones",
        ],
      },
      {
        id: "geospatial",
        label: "Geospatial",
        titre: "Position, zones, routes",
        description:
          "Track GPS positions and define zone entry/exit rules or route deviation alerts.",
        exemples: [
          { id: "vehicle-pos", label: "Vehicle position" },
          { id: "warehouse-fence", label: "Warehouse geofencing" },
          { id: "delivery-route", label: "Delivery route" },
        ],
        capacites: [
          "Circle and polygon zones (PostGIS)",
          "Predefined routes with tolerance",
          "Position history on map",
          "On-demand ETA calculation",
        ],
      },
      {
        id: "string",
        label: "String",
        titre: "Statuses and discrete states",
        description:
          "Define allowed values and trigger alerts on specific state changes.",
        exemples: [
          { id: "machine-state", label: "Machine state (on/off)" },
          { id: "operating-mode", label: "Operating mode" },
          { id: "fault-code", label: "Fault code" },
        ],
        capacites: [
          "List of allowed values",
          "Alerts on targeted values",
          "Timeline and frequency",
          "Multi-parameter correlation",
        ],
      },
    ],
  },
  useCases: {
    badge: "Use cases",
    title: "Use cases by industry",
    description: "Geofence adapts to many domains — from logistics to industry.",
    sectorLabel: (index) => `Sector ${String(index + 1).padStart(2, "0")}`,
    parametersBadge: (params) => `Parameters: ${params}`,
    items: [
      {
        id: "transport",
        image: "/transport.png",
        imageWidth: 960,
        imageHeight: 640,
        imageVariant: "dark",
        titre: "Transport & logistics",
        description:
          "Track your fleet in real time, get route deviation alerts and optimize deliveries.",
        points: [
          "Immediate alert on zone exit or prolonged stop",
          "Full history of routes and cargo temperatures",
          "Cost reduction through route optimization",
        ],
        parametres: "GPS position, speed, cargo temperature",
        imageSide: "left",
      },
      {
        id: "agriculture",
        image: "/plante1.png",
        imageWidth: 645,
        imageHeight: 645,
        imageVariant: "dark",
        titre: "Agriculture",
        description:
          "Monitor soil moisture, greenhouse temperature and the status of your farm equipment.",
        points: [
          "Automatic alerts before crops are affected",
          "Real-time tank levels and water consumption tracking",
          "Periodic reports per plot to refine practices",
        ],
        parametres: "Humidity, temperature, tank level",
        imageSide: "right",
      },
      {
        id: "industry",
        image: "/industrie1.png",
        imageWidth: 640,
        imageHeight: 430,
        imageVariant: "dark",
        titre: "Industry",
        description:
          "Anticipate machine failures with continuous vibration, temperature and pressure thresholds.",
        points: [
          "Predictive maintenance: act before failure, not after",
          "Automatic compliance with regulatory safety thresholds",
          "Per-workshop dashboards for field teams",
        ],
        parametres: "Vibration, pressure, machine status",
        imageSide: "left",
      },
      {
        id: "security",
        image: "/securite.png",
        imageWidth: 417,
        imageHeight: 285,
        imageVariant: "photo",
        titre: "Security",
        description:
          "Define restricted zones and get alerted immediately on intrusion or unauthorized exit.",
        points: [
          "Push notification in under 5 seconds after detection",
          "Customizable zones by perimeter, schedule or access type",
          "Full movement and access history for audit",
        ],
        parametres: "Position, door status, motion detection",
        imageSide: "right",
      },
    ],
  },
  audiences: {
    badge: "Our offers",
    title: "Who is Geofence for?",
    description: "Whether you're independent or an enterprise, choose the model that fits you.",
    particulier: {
      titre: "Individuals & freelancers",
      sousTitre: "Get started quickly, without complexity",
      points: [
        "Free object creation without templates",
        "Email alerts",
        "Personal dashboard",
        "Plans from €9.99/month",
        "Ideal for small fleets or IoT projects",
      ],
      cta: { label: "Create an individual account", href: "/register" },
    },
    entreprise: {
      titre: "Enterprises & developers",
      sousTitre: "Standardize and integrate at scale",
      points: [
        "Object templates for your teams",
        "Webhooks and platform API keys",
        "Multi-user statistics",
        "Enterprise plans with extended limits",
        "Ideal for integrators and IT departments",
      ],
      cta: { label: "Create a platform account", href: "/register" },
    },
  },
  pricing: {
    badge: "Pricing",
    titleCompact: "Transparent pricing",
    titleFull: "Choose your plan",
    description:
      "Plans for individuals and platforms alike. Switch plans at any time.",
    tabParticulier: "Individuals",
    tabPlateforme: "Platforms",
    recommended: "Recommended",
    free: "Free",
    perMonth: "/month",
    unlimitedObjects: "Unlimited objects",
    maxObjects: (n) => `Up to ${n} objects`,
    unlimitedParams: "Unlimited parameters",
    maxParams: (n) => `${n} parameters per object`,
    unlimitedUsers: "Unlimited users",
    maxUsers: (n) => `Up to ${n} users`,
    unlimitedHistory: "Unlimited history",
    historyDays: (n) => `${n}-day history`,
    ctaFree: "Start for free",
    ctaChoose: (plan) => `Choose ${plan}`,
    compareLink: "Compare plans in detail →",
    loadError: "Could not load pricing. Please try again later.",
  },
  testimonials: {
    title: "What our users say",
    ratingLabel: (note) => `Rating: ${note} out of 5`,
    prev: "Previous testimonial",
    next: "Next testimonial",
    tabLabel: (i) => `Testimonial ${i + 1}`,
    items: [
      {
        id: "1",
        nom: "Marie Dupont",
        role: "Logistics manager",
        entreprise: "TransEuro",
        note: 5,
        texte:
          "Geofence helped us reduce late fleet alerts by 30%. The interface is clear and API integration was fast.",
      },
      {
        id: "2",
        nom: "Karim Benali",
        role: "CTO",
        entreprise: "AgriSense",
        note: 5,
        texte:
          "Geographic zones and platform webhooks transformed how we supervise our connected greenhouses.",
      },
      {
        id: "3",
        nom: "Sophie Martin",
        role: "Freelancer",
        entreprise: "Personal IoT project",
        note: 4,
        texte:
          "As an individual user, I set up my sensors in one afternoon. The real-time charts are excellent.",
      },
      {
        id: "4",
        nom: "Thomas Leroy",
        role: "Technical director",
        entreprise: "InduTrack",
        note: 5,
        texte:
          "The API documentation is comprehensive. We integrated 200 industrial sensors in under a week.",
      },
    ],
  },
  faq: {
    badge: "FAQ",
    title: "Frequently asked questions",
    description: "Everything you need to know before getting started with Geofence.",
    items: [
      {
        question: "What is Geofence?",
        reponse:
          "Geofence is a smart monitoring platform that lets you track physical objects (vehicles, machines, sensors) in real time, configure alert rules and receive notifications.",
      },
      {
        question: "Do I need specific hardware?",
        reponse:
          "No. Any device capable of sending measurements over HTTP (IoT sensor, gateway, script) can connect to Geofence via our REST API.",
      },
      {
        question: "What's the difference between individual and platform accounts?",
        reponse:
          "Individuals create objects freely. Platforms get standardized templates, webhooks, dedicated API keys and aggregated statistics for their teams.",
      },
      {
        question: "How do alerts work?",
        reponse:
          "You define rules per parameter (numeric thresholds, geographic zones, text values). When a measurement triggers a rule, an alert is created and notified by email (individual) or webhook (platform).",
      },
      {
        question: "Can I export my data?",
        reponse:
          "Yes. Measurement history can be exported as CSV or JSON from the interface. Scheduled reports are available on Pro and Enterprise plans.",
      },
      {
        question: "Which browsers are supported?",
        reponse:
          "Geofence supports the latest versions of Chrome, Firefox, Safari and Edge. The interface is responsive and optimized for mobile.",
      },
      {
        question: "How do I contact support?",
        reponse:
          "Pro and Enterprise users get priority email support. API documentation and the FAQ cover most common use cases.",
      },
    ],
  },
  finalCta: {
    title: "Ready to monitor your objects intelligently?",
    description:
      "Create your account in minutes. No credit card required to explore the platform.",
    dashboardAlt: "Geofence dashboard preview",
    ctaRegister: "Create a free account",
    ctaPricing: "View pricing",
  },
  partnerLogos: ["TransEuro", "AgriSense", "InduTrack", "LogiFresh", "SecureIoT"],
  pages: {
    pricing: {
      title: "Pricing",
      description:
        "Choose the plan that fits your usage. All plans include real-time monitoring and alerts.",
    },
    features: {
      title: "Features",
      description:
        "A complete platform to monitor, alert and integrate your connected objects — from a single sensor to an enterprise fleet.",
      cta: "Try for free",
    },
    api: {
      title: "API Documentation",
      description:
        "Integrate Geofence with your devices and applications. JWT or device API key authentication, JSON format, webhooks for platform alerts.",
      navLabel: "Documentation sections",
      badge: "REST API v1",
      baseUrl: "http://localhost:8080",
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "authentification", titre: "Authentication" },
        { id: "inscription", titre: "Registration" },
        { id: "mesures", titre: "Measurements" },
        { id: "mesures-batch", titre: "Batch measurements" },
        { id: "objets", titre: "Objects" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Error codes" },
      ],
      introduction: {
        title: "Introduction",
        body: "The Geofence API exposes REST endpoints under /v1. All requests use JSON and HTTPS. Paginated responses follow the format with fields: contenu, total, page, taillePage.",
        baseUrl: "Base URL",
        baseUrlValue: "http://localhost:8080",
        baseUrlNote: "In production, replace with your configured domain.",
        format: "Data format",
        formatValue: "JSON (Content-Type: application/json)",
        encoding: "Encoding",
        encodingValue: "UTF-8",
        pagination: "Pagination",
        paginationExample: `{\n  "contenu": [...],\n  "total": 42,\n  "page": 1,\n  "taillePage": 10\n}`,
      },
      auth: {
        title: "Authentication",
        intro: "The Geofence API supports two types of authentication depending on the use case:",
        jwt: {
          title: "JWT (Users)",
          description: "For user operations: creating objects, viewing alerts, managing profile.",
          endpoint: "POST /v1/auth/login",
          requestBody: `{\n  "email": "user@example.com",\n  "motDePasse": "yourPassword",\n  "seRappelerDeMoi": true\n}`,
          responseBody: `{\n  "token": "eyJhbGciOiJIUzI1NiIs...",\n  "utilisateur": {\n    "id": "uuid",\n    "prenom": "John",\n    "nom": "Doe",\n    "email": "user@example.com",\n    "role": "PARTICULIER"\n  },\n  "plateformeId": "uuid"\n}`,
          usage: "Use the token in the Authorization header of your requests:",
          usageExample: "Authorization: Bearer eyJhbGciOiJIUzI1NiIs...",
        },
        deviceKey: {
          title: "Device API Key",
          description: "For sending measurements from IoT sensors without a user session. Each object has its own API key.",
          where: "Get the key from the dashboard under Objects > [Your object] > Device",
          usage: "Two methods:",
          method1: "HTTP header (recommended)",
          method1Example: "X-Api-Key: YOUR_DEVICE_API_KEY",
          method2: "Query parameter",
          method2Example: "?apiKey=YOUR_DEVICE_API_KEY",
        },
      },
      register: {
        title: "Registration",
        description: "Create a new user account (individual or platform).",
        endpoint: "POST /v1/auth/register",
        requestBody: `{\n  "prenom": "John",\n  "nom": "Doe",\n  "email": "john.doe@example.com",\n  "motDePasse": "SecurePassword123!",\n  "confirmationMotDePasse": "SecurePassword123!",\n  "isPlateforme": false,\n  "acceptationCGU": true\n}`,
        responseBody: `{\n  "utilisateur": {\n    "id": "uuid",\n    "prenom": "John",\n    "nom": "Doe",\n    "email": "john.doe@example.com",\n    "role": "PARTICULIER"\n  },\n  "plateformeId": "uuid",\n  "message": "A verification email has been sent."\n}`,
        notes: [
          "isPlateforme: false creates an individual account, true creates a platform developer account",
          "Accepting the terms (acceptationCGU: true) is required",
          "Both passwords must match",
          "A verification email is sent automatically",
        ],
      },
      measurements: {
        title: "Send a measurement",
        description: "Send a single measurement for an object parameter.",
        endpoint: "POST /v1/mesures/{objetId}",
        auth: "Device API Key (X-Api-Key)",
        requestBody: `{\n  "parametreId": "parameter-uuid",\n  "valeur": 24.5,\n  "horodatage": "2026-06-09T10:30:00Z"\n}`,
        requestFields: [
          { field: "parametreId", type: "UUID", required: true, description: "Target parameter identifier" },
          { field: "valeur", type: "number | string", required: true, description: "Measurement value (numeric, text or GPS coordinates)" },
          { field: "horodatage", type: "ISO 8601", required: false, description: "Measurement date/time (default: now)" },
        ],
        responseBody: `{\n  "accepte": true,\n  "mesureId": "uuid",\n  "alertesDeclenchees": 2\n}`,
        responseFields: [
          { field: "accepte", description: "Whether the measurement was accepted" },
          { field: "mesureId", description: "Unique identifier of the measurement" },
          { field: "alertesDeclenchees", description: "Number of alerts triggered by this measurement" },
        ],
        ping: {
          title: "Test the connection",
          endpoint: "GET /v1/mesures/{objetId}/ping",
          description: "Verify your API key is valid without recording a measurement.",
          response: '{"actif": true}',
        },
      },
      measurementsBatch: {
        title: "Batch measurements",
        description: "Send up to 50 measurements in a single request to optimize performance.",
        endpoint: "POST /v1/mesures/{objetId}/lot",
        auth: "Device API Key (X-Api-Key)",
        limit: "Maximum 50 measurements per batch",
        requestBody: `{\n  "mesures": [\n    {\n      "parametreId": "param-uuid-1",\n      "valeur": 24.5,\n      "horodatage": "2026-06-09T10:30:00Z"\n    },\n    {\n      "parametreId": "param-uuid-2",\n      "valeur": 42.0,\n      "horodatage": "2026-06-09T10:31:00Z"\n    }\n  ]\n}`,
        responseBody: `{\n  "acceptees": 2,\n  "rejetees": 0,\n  "alertesTotales": 3\n}`,
        benefits: [
          "Reduces number of HTTP requests",
          "Improves performance for frequent sends",
          "Ideal for multi-sensor data collection",
          "All valid measurements are accepted",
        ],
      },
      objects: {
        title: "Object management",
        description: "Objects represent the entities you monitor (vehicles, sensors, equipment).",
        endpoints: [
          { method: "GET", path: "/v1/objets", description: "Paginated list of your objects", auth: "JWT" },
          { method: "POST", path: "/v1/objets", description: "Create a new object", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}", description: "Details of a specific object", auth: "JWT" },
          { method: "PUT", path: "/v1/objets/{objetId}", description: "Update an object", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}", description: "Delete an object", auth: "JWT" },
        ],
        queryParams: [
          { name: "page", type: "number", default: "1", description: "Page number" },
          { name: "limite", type: "number", default: "10", description: "Objects per page (max 100)" },
          { name: "recherche", type: "string", optional: true, description: "Filter by name or identifier" },
          { name: "statut", type: "string", optional: true, description: "Filter by status (ACTIF, INACTIF)" },
          { name: "triPar", type: "string", optional: true, description: "Sort field (nom, dateCreation)" },
          { name: "ordreTri", type: "string", default: "desc", description: "Sort order (asc, desc)" },
        ],
        objectStructure: `{\n  "id": "uuid",\n  "nom": "Delivery Truck 42",\n  "description": "Refrigerated truck North zone",\n  "identifiantExterne": "TRUCK-042",\n  "statut": "ACTIF",\n  "dateCreation": "2026-06-01T10:00:00Z",\n  "derniereMesure": "2026-06-09T10:30:00Z",\n  "nombreParametres": 5,\n  "nombreAlertes": 12\n}`,
        createBody: `{\n  "nom": "Delivery Truck 42",\n  "description": "Refrigerated truck North zone",\n  "identifiantExterne": "TRUCK-042"\n}`,
      },
      webhooks: {
        title: "Webhooks",
        description: "Webhooks allow platform accounts to receive real-time notifications when events occur (triggered alerts, received measurements).",
        availability: "⚠️ Available only for platform accounts (developers)",
        payloadExample: `{\n  "event": "alerte.declenchee",\n  "alerteId": "uuid",\n  "type": "SEUIL_DEPASSE",\n  "severite": "CRITIQUE",\n  "objet": {\n    "id": "uuid",\n    "nom": "Truck 42",\n    "identifiantExterne": "TRUCK-042"\n  },\n  "parametre": {\n    "id": "uuid",\n    "nom": "Cargo temperature",\n    "type": "NUMERIQUE"\n  },\n  "valeur": 28.5,\n  "seuil": 25.0,\n  "horodatage": "2026-06-09T10:30:00Z",\n  "message": "Cargo temperature exceeds critical threshold"\n}`,
        security: {
          title: "Security — Signature verification",
          description: "Each webhook request includes an X-Geofence-Signature header with an HMAC-SHA256 signature. Verify it to ensure authenticity.",
          header: "X-Geofence-Signature: sha256=abc123...",
          algorithm: "HMAC-SHA256 of the JSON body with your webhook secret",
          note: "Never expose your webhook secret publicly",
        },
        retry: {
          title: "Retry policy",
          description: "On failure (timeout, HTTP error), Geofence makes 2 retries with exponential backoff (30s then 5min). After 3 failures, a notification is sent to the platform admin.",
        },
      },
      errors: {
        title: "Error codes",
        description: "The API returns standard HTTP codes with detailed error messages in JSON format.",
        errorFormat: `{\n  "erreur": "ERROR_MESSAGE",\n  "details": "Detailed error description",\n  "code": "ERROR_CODE",\n  "timestamp": "2026-06-09T10:30:00Z"\n}`,
        codeColumn: "Code",
        meaningColumn: "Meaning",
        descriptionColumn: "When this occurs",
        rows: [
          { code: "400", meaning: "Bad request", description: "Malformed JSON, missing fields or incorrect data types" },
          { code: "401", meaning: "Unauthenticated", description: "Missing, expired JWT token or invalid device API key" },
          { code: "403", meaning: "Access denied", description: "Insufficient permissions to access the resource" },
          { code: "404", meaning: "Not found", description: "Object, parameter or alert does not exist or was deleted" },
          { code: "409", meaning: "Conflict", description: "Email already in use, duplicate external identifier" },
          { code: "422", meaning: "Unprocessable entity", description: "Valid data but business logic rejected (e.g. object limit reached)" },
          { code: "429", meaning: "Rate limit exceeded", description: "Too many requests in a short time (see X-RateLimit-* headers)" },
          { code: "500", meaning: "Server error", description: "Internal error, please try again later" },
          { code: "503", meaning: "Service unavailable", description: "Maintenance in progress or service temporarily offline" },
        ],
        rateLimiting: {
          title: "Rate limiting",
          description: "To protect the API, request limits are applied:",
          limits: [
            "Measurements: 1000 measurements/minute per object",
            "General API requests: 60 requests/minute per user",
            "Batch: 20 batches/minute per object (max 50 measurements per batch)",
          ],
          headers: "Response headers indicate your usage:",
          headersExample: `X-RateLimit-Limit: 1000\nX-RateLimit-Remaining: 847\nX-RateLimit-Reset: 1654789200`,
        },
      },
    },
  },
};

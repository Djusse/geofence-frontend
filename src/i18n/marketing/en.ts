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
    title: ["Know right away", "when something", "goes wrong"],
    subtitle:
      "Yowfencer monitors your vehicles, machines and sensors in real time, and alerts you as soon as a threshold is exceeded or a zone is crossed.",
    instantUpdates: "Instant updates",
    securedData: "Protected data",
    emailAlerts: "Email alerts",
    ctaStart: "Start for free",
    ctaHowItWorks: "See how it works",
    reassurance: "Free plan, no credit card",
    usedByTeams: "Trusted by teams at",
    demo: {
      ariaLabel:
        "Demo: a truck leaves its zone, a cold room rises above 8 °C, a pump stops. Each time, an alert is created and sent.",
      object: "Truck B-480",
      inside: "Inside the Depot zone",
      outside: "Outside the Depot zone",
      cold: { name: "Cold room" },
      pump: { name: "Pump 2", running: "Running", stopped: "Stopped" },
      alerts: {
        truck: {
          title: "Truck B-480 left the Depot zone",
          steps: ["Zone crossed", "Alert created", "Email sent"],
        },
        cold: {
          title: "Cold room above 8 °C",
          steps: ["Limit exceeded", "Alert created", "Webhook sent"],
        },
        pump: {
          title: "Pump 2 has stopped",
          steps: ["Abnormal state", "Alert created", "Email sent"],
        },
      },
    },
  },
  howItWorks: {
    title: "How it works",
    subtitle: "From creating your objects to monitoring them in three simple steps.",
    steps: [
      {
        numero: 1,
        titre: "Create",
        description:
          "Register your assets in seconds: IoT sensors, vehicles, machinery, or any equipment to monitor.",
      },
      {
        numero: 2,
        titre: "Configure",
        description:
          "Define your parameters (numeric, geospatial, or text) and adjust your custom alert rules and thresholds.",
      },
      {
        numero: 3,
        titre: "Deploy",
        description:
          "Connect your device via our secure REST API and monitor real-time activity directly from your dashboard.",
      },
    ],
  },
  features: {
    visuals: {
      live: "8.4 °C",
      rule: "Temperature > 8 °C",
      sent: "Email sent",
      objects: [
        { name: "Truck B-480", value: "Outside zone", alert: true },
        { name: "Cold room", value: "3.8 °C" },
        { name: "Pump 2", value: "Running" },
      ],
      roles: ["Individual", "Platform", "Administrator"],
    },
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
    description: "Yowfencer adapts to many domains — from logistics to industry.",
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
    title: "Who is Yowfencer for?",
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
          "Yowfencer helped us reduce late fleet alerts by 30%. The interface is clear and API integration was fast.",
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
    description: "Everything you need to know before getting started with Yowfencer.",
    items: [
      {
        question: "What is Yowfencer?",
        reponse:
          "Yowfencer is a smart monitoring platform that lets you track physical objects (vehicles, machines, sensors) in real time, configure alert rules and receive notifications.",
      },
      {
        question: "Do I need specific hardware?",
        reponse:
          "No. Any device capable of sending measurements over HTTP (IoT sensor, gateway, script) can connect to Yowfencer via our REST API.",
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
          "Yowfencer supports the latest versions of Chrome, Firefox, Safari and Edge. The interface is responsive and optimized for mobile.",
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
    dashboardAlt: "Yowfencer dashboard preview",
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
        "Complete reference for Yowfencer integration: individual workflow (JWT), measurements (device key) and B2B instantiation (platform key). cURL, JavaScript, Python and Java examples.",
      navLabel: "Documentation sections",
      navGroups: { start: "Get started", resources: "Resources", platform: "Platform (B2B)", reference: "Reference" },
      navSelect: "Choose a section",
      previous: "Previous",
      next: "Next",
      heroExample: "Send a measurement",
      badge: "REST API v1",
      baseUrl: "/v1",
      exportButtons: {
        openapi: "Download OpenAPI (JSON)",
        markdown: "Download as Markdown",
        hint: (count) =>
          `${count} endpoints · importable into Postman, Insomnia, Swagger UI`,
      },
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "parcours-particulier", titre: "Individual workflow" },
        { id: "parcours-plateforme", titre: "Platform workflow (B2B)" },
        { id: "authentification", titre: "Authentication" },
        { id: "inscription", titre: "Registration" },
        { id: "objets", titre: "Objects" },
        { id: "parametres", titre: "Parameters" },
        { id: "appareil", titre: "Device" },
        { id: "mesures", titre: "Measurements" },
        { id: "mesures-batch", titre: "Batch measurements" },
        { id: "historique-mesures", titre: "History" },
        { id: "geospatial", titre: "Geospatial & ETA" },
        { id: "alertes", titre: "Alerts" },
        { id: "abonnement", titre: "Subscription" },
        { id: "profil", titre: "Profile & account" },
        { id: "photos", titre: "Photos" },
        { id: "export-rapports", titre: "Export & reports" },
        { id: "instanciation", titre: "Instantiation (B2B)" },
        { id: "plateforme", titre: "Platform API" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Error codes" },
      ],
      introduction: {
        title: "Introduction",
        body: "The Yowfencer API exposes REST endpoints under /v1. Three auth modes: JWT (dashboard & CRUD), device key dev_… (measurements) and platform key gf_org_… (B2B instantiation). JSON only; paginated lists return elements, total, page, limite, totalPages, aSuivant and aPrecedent.",
        baseUrl: "Base URL",
        baseUrlValue: "/v1",
        baseUrlNote: "Configured via the NEXT_PUBLIC_API_URL environment variable.",
        format: "Data format",
        formatValue: "JSON (Content-Type: application/json)",
        encoding: "Encoding",
        encodingValue: "UTF-8",
        pagination: "Pagination",
        paginationExample: `{\n  "elements": [...],\n  "total": 42,\n  "page": 1,\n  "limite": 20,\n  "totalPages": 3,\n  "aSuivant": true,\n  "aPrecedent": false\n}`,
        authModes: [
          { label: "JWT Bearer", usage: "Individual/platform account: objects, parameters, alerts, profile" },
          { label: "X-Api-Key dev_…", usage: "Sensors & scripts: POST /v1/mesures/{objetId}" },
          { label: "Bearer gf_org_…", usage: "B2B integrators: POST /v1/instances" },
        ],
      },
      particulierWorkflow: {
        title: "Individual workflow",
        subtitle: "Typical flow from login to first measurement.",
        steps: [
          { step: 1, title: "Register & verify email", endpoint: "POST /v1/auth/register then POST /v1/auth/verify-email" },
          { step: 2, title: "JWT login", endpoint: "POST /v1/auth/login → token" },
          { step: 3, title: "Create object", endpoint: "POST /v1/objets (device created automatically)" },
          { step: 4, title: "Add parameters", endpoint: "POST /v1/objets/{id}/parametres" },
          { step: 5, title: "Get device key", endpoint: "GET /v1/objets/{id}/appareil → cleAPI" },
          { step: 6, title: "Send measurements", endpoint: "POST /v1/mesures/{id} with X-Api-Key (no JWT)" },
          { step: 7, title: "View alerts, history & position", endpoint: "GET /v1/alertes · GET /v1/objets/{id}/mesures · GET /v1/objets/{id}/position · GET /v1/objets/{id}/eta" },
        ],
        note: "parametreId in measurements comes from POST /v1/objets/{id}/parametres, not B2B instantiation.",
      },
      plateformeWorkflow: {
        title: "Platform workflow (B2B)",
        subtitle: "End-to-end flow to embed Yowfencer in your SaaS: from account creation to measurements sent by your customers' devices.",
        steps: [
          {
            step: 1,
            title: "Register the platform account",
            endpoint: "POST /v1/auth/register — with nomPlateforme",
            detail: "Create a developer account by providing nomPlateforme, secteurActivite, prenomAdmin and nomAdmin: an account is a platform account as soon as nomPlateforme is set. It starts on the free platform plan (3 objects, 2 parameters per object). Verify the email via POST /v1/auth/verify-email.",
          },
          {
            step: 2,
            title: "Log in and get the JWT",
            endpoint: "POST /v1/auth/login → JWT token",
            detail: "This token is used for every administration operation (templates, keys, webhooks).",
          },
          {
            step: 3,
            title: "Create an object template",
            endpoint: "POST /v1/plateforme/templates — JWT required",
            detail: "A template defines the shared structure (parameters and default rules) of your objects. Every instantiated object inherits it.",
          },
          {
            step: 4,
            title: "Generate a platform API key",
            endpoint: "POST /v1/plateforme/cles-api — JWT required → gf_org_... key",
            detail: "The key value is only returned at creation time. Store it in your server-side environment variables.",
          },
          {
            step: 5,
            title: "Instantiate an object for a customer",
            endpoint: "POST /v1/instances — gf_org_... key → objetId + device cleAPI",
            detail: "Call this route from your backend for every new customer. Pass typeAppareil (mobile_app or hardware_sensor) and transmissionIntervalSeconds depending on your hardware. Store objetId and cleAPI on your side.",
          },
          {
            step: 6,
            title: "Fetch the parametreIds",
            endpoint: "GET /v1/objets/{objetId}/parametres — JWT required",
            detail: "Every parameter created during instantiation has a UUID. This parametreId is mandatory to send measurements.",
          },
          {
            step: 7,
            title: "Choose and configure the data collection mode",
            endpoint: "PATCH /v1/objets/{objetId}/appareil — JWT required",
            detail: "If the device type changes (mobile → physical or the reverse), or to update the transmission interval, call this endpoint. For a physical device, pass cleActivation (the key printed on the device label).",
          },
          {
            step: 8,
            title: "Send measurements from your devices",
            endpoint: "POST /v1/mesures/{objetId} — device key dev_...",
            detail: "Your sensors, mobile apps or scripts use the device cleAPI (dev_ prefix) and the parametreId to send data.",
          },
        ],
        notes: [
          "Never expose the gf_org_... key client-side or in a mobile app. It belongs to your backend.",
          "The device cleAPI (dev_...) is meant for IoT sensors and mobile apps — it can only send measurements.",
          "A template can be reused for thousands of instantiations: create one per object type (vehicle, sensor, equipment…).",
          "Configure the webhook (PATCH /v1/plateforme/webhook) to receive alerts in real time on your own backend.",
          "To switch device type or update the transmission interval after creation, use PATCH /v1/objets/{id}/appareil.",
        ],
        postInstantiationNote: "After POST /v1/instances, call GET /v1/objets/{objetId}/parametres to fetch the parametreIds. For a physical device, then call PATCH /v1/objets/{objetId}/appareil with typeAppareil: 'hardware_sensor' and cleActivation.",
      },
      auth: {
        title: "Authentication",
        intro: "Choose the mode by action: user session (JWT), sensor send (device key) or programmatic instantiation (platform key).",
        jwt: {
          title: "JWT — User login",
          description: "Manage objects, parameters, alerts, profile and subscription.",
          endpoint: "POST /v1/auth/login",
          requestBody: `{\n  "email": "user@example.com",\n  "motDePasse": "yourPassword",\n  "seRappelerDeMoi": true\n}`,
          responseBody: `{\n  "token": "eyJhbGciOiJIUzI1NiIs...",\n  "utilisateur": {\n    "id": "uuid",\n    "prenom": "John",\n    "nom": "Doe",\n    "email": "user@example.com",\n    "role": "PLATEFORME_ADMIN",\n    "plateformeId": "uuid"\n  },\n  "tokenExpireAt": "2026-06-10T10:30:00Z"\n}`,
          usage: "Include the token in protected requests:",
          usageExample: "Authorization: Bearer eyJhbGciOiJIUzI1NiIs...",
          otherEndpoints: [
            { method: "GET", path: "/v1/auth/me", description: "Current session profile" },
            { method: "POST", path: "/v1/auth/refresh", description: "Refresh token" },
            { method: "POST", path: "/v1/auth/logout", description: "Revoke current token" },
            { method: "POST", path: "/v1/auth/mot-de-passe-oublie", description: "Request password reset email" },
            { method: "POST", path: "/v1/auth/reinitialiser-mot-de-passe", description: "Reset password with email token" },
            { method: "POST", path: "/v1/auth/verify-email", description: "Verify email after registration ({ token })" },
            { method: "POST", path: "/v1/auth/resend-verification", description: "Resend verification email ({ email })" },
          ],
        },
        platformKey: {
          title: "Platform API key (B2B)",
          description: "Instantiate objects from templates without end-user session.",
          endpoint: "POST /v1/instances",
          usage: "Key from platform settings (gf_org_ prefix):",
          usageExample: "Authorization: Bearer gf_org_YOUR_KEY",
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
        description: "Create an individual account, or a platform developer account when nomPlateforme is provided.",
        endpoint: "POST /v1/auth/register",
        requestBody: `{\n  "prenom": "John",\n  "nom": "Doe",\n  "email": "john.doe@example.com",\n  "motDePasse": "SecurePassword123!",\n  "confirmationMotDePasse": "SecurePassword123!",\n  "acceptationCGU": true\n}`,
        responseBody: `{\n  "message": "A verification email has been sent.",\n  "emailVerifie": false\n}`,
        notes: [
          "For a platform account add nomPlateforme, secteurActivite, prenomAdmin and nomAdmin: providing nomPlateforme is enough to create a platform account (role PLATEFORME_ADMIN). isPlateforme and planId are ignored.",
          "Accepting the terms (acceptationCGU: true) is required",
          "Both passwords must match",
        ],
        verifyEmail: {
          endpoint: "POST /v1/auth/verify-email",
          requestBody: `{ "token": "token-from-email" }`,
          responseBody: `{ "message": "Email verified.", "emailVerifie": true }`,
        },
        resendVerification: {
          endpoint: "POST /v1/auth/resend-verification",
          requestBody: `{ "email": "john.doe@example.com" }`,
          responseBody: `{ "message": "If the account exists, an email was sent." }`,
        },
      },
      measurements: {
        title: "Send a measurement",
        description: "Send a single measurement for an object parameter.",
        endpoint: "POST /v1/mesures/{objetId}",
        auth: "Device API Key (X-Api-Key)",
        requestBody: `{\n  "parametreId": "parameter-uuid",\n  "valeur": 24.5,\n  "timestamp": "2026-06-09T10:30:00Z"\n}`,
        requestFields: [
          { field: "parametreId", type: "UUID", required: true, description: "Target parameter id (from POST /v1/objets/{id}/parametres or configurationMobile.capteursCatalogue[].parametreId for B2B)" },
          { field: "parametreNom", type: "string", required: false, description: "Alternative to parametreId: exact parameter name. The server resolves the UUID. Provide one or the other." },
          { field: "valeur", type: "number | string", required: true, description: "Measurement value (numeric, text or GPS coordinates)" },
          { field: "timestamp", type: "ISO 8601", required: false, default: "now()", description: "Measurement date/time (default: now). The field is timestamp — horodatage is silently ignored." },
          { field: "metadonnees", type: "object", required: false, description: "Free-form metadata attached to the measurement (e.g. { \"battery\": 87 })" },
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
          description: "Verify your device key is valid and the object exists, without recording a measurement. An invalid key returns 401.",
          response: '{"ok": true}',
        },
      },
      measurementsBatch: {
        title: "Batch measurements",
        description: "Send up to 50 measurements in a single request to optimize performance.",
        endpoint: "POST /v1/mesures/{objetId}/lot",
        auth: "Device API Key (X-Api-Key)",
        limit: "Maximum 50 measurements per batch",
        requestBody: `{\n  "mesures": [\n    {\n      "parametreId": "param-uuid-1",\n      "valeur": 24.5,\n      "timestamp": "2026-06-09T10:30:00Z"\n    },\n    {\n      "parametreId": "param-uuid-2",\n      "valeur": 42.0,\n      "timestamp": "2026-06-09T10:31:00Z"\n    }\n  ]\n}`,
        responseBody: `{\n  "accepte": 2,\n  "alertesDeclenchees": 3,\n  "echecs": [\n    {\n      "parametreId": "param-uuid-3",\n      "parametreNom": "Temperature",\n      "message": "Parameter not found for this object"\n    }\n  ]\n}`,
        responseFields: [
          { field: "accepte", description: "Number of measurements actually stored" },
          { field: "alertesDeclenchees", description: "Total alerts triggered by accepted measurements" },
          { field: "echecs", description: "Rejected measurements: parametreId (null when the parameter was designated by name), parametreNom and error message" },
        ],
        benefits: [
          "Reduces number of HTTP requests",
          "Improves performance for frequent sends",
          "Ideal for multi-sensor data collection",
          "Per-measurement processing: an invalid measurement does not cancel the others — it is reported in echecs",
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
        createBody: `{\n  "nom": "Delivery Truck 42",\n  "description": "North zone",\n  "type": "General"\n}`,
      },
      parameters: {
        title: "Object parameters",
        description: "Each object has NUMERIC, STRING (CHAINE) or GEOSPATIAL parameters with configurable alert rules.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/parametres", description: "List parameters", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Parameter detail", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/parametres", description: "Create parameter", auth: "JWT" },
          { method: "PUT", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Update name, value or rules", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}/parametres/{parametreId}", description: "Delete a parameter", auth: "JWT" },
        ],
        createBodyNumeric: `{\n  "nom": "Temperature",\n  "type": "NUMERIQUE",\n  "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 35 }]\n}`,
        createBodyString: `{\n  "nom": "Door status",\n  "type": "CHAINE",\n  "configuration": {\n    "valeursAutorisees": ["OPEN", "CLOSED", "FORCED"],\n    "valeursDeclenchantes": ["FORCED"]\n  }\n}`,
        notes: [
          "Accepted types: NUMERIQUE (or NUMERIC), CHAINE (or STRING), GEOSPATIAL",
          "Returned id is the parametreId for POST /v1/mesures/{objetId}",
          "derniereValeur holds the latest known value (all types) — ideal for light polling",
          "GET /v1/objets/{objetId}/parametres/{parametreId} returns full config + derniereValeur",
          "For structured GPS position, prefer GET /v1/objets/{objetId}/position?parametreId=…", "Geospatial rules are set through the configuration field (zonesCercle, zonesPolygone, trajetPredefini)"],
        responseExample: `{\n  "id": "uuid",\n  "nom": "Engine temperature",\n  "type": "NUMERIC",\n  "derniereValeur": "28.5",\n  "regles": [{ "type": "SEUIL_SIMPLE", "direction": "max", "valeur": 35 }]\n}`,
      },
      device: {
        title: "Device & API key",
        description: "Each object has a device. Its API key authenticates measurements without JWT.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/appareil", description: "Get cleAPI and lienEnvoi", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/appareil/regenerer-cle", description: "Regenerate key", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/appareil/qr-token", description: "Generate a mobile configuration token (jeton, urlConfiguration, expireLe)", auth: "JWT" },
          { method: "GET", path: "/v1/config-mobile/{token}", description: "Read the mobile configuration of a QR token (404 unknown, 410 expired)", auth: "None" },
        ],
        responseBody: `{\n  "id": "uuid",\n  "nom": "Device — Truck 42",\n  "cleAPI": "dev_...",\n  "lienEnvoi": "https://{your-domain}/v1/mesures/uuid?apiKey=dev_...",\n  "actif": true\n}`,
        notes: ["Use cleAPI in X-Api-Key header for POST /v1/mesures/{objetId}", "lienEnvoi can be shown in an individual QR code (dashboard) or typed manually in the mobile app"],
      },
      alerts: {
        title: "Alerts",
        description: "View and manage alerts triggered by the rules engine.",
        endpoints: [
          { method: "GET", path: "/v1/alertes", description: "Paginated list with filters", auth: "JWT" },
          { method: "GET", path: "/v1/alertes/{alerteId}", description: "Alert detail", auth: "JWT" },
          { method: "PATCH", path: "/v1/alertes/{alerteId}", description: "Update the status", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/{alerteId}/marquer-lue", description: "Mark as read", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/{alerteId}/marquer-non-lue", description: "Mark as unread", auth: "JWT" },
          { method: "POST", path: "/v1/alertes/marquer-toutes-lues", description: "Mark all as read", auth: "JWT" },
          { method: "DELETE", path: "/v1/alertes/{alerteId}", description: "Delete an alert", auth: "JWT" },
        ],
        queryParams: [
          { name: "page", type: "number", default: "1", description: "Page" },
          { name: "limite", type: "number", default: "10", description: "Alerts per page" },
          { name: "objetId", type: "UUID", optional: true, description: "Filter by object" },
          { name: "parametreId", type: "UUID", optional: true, description: "Filter by parameter" },
          { name: "severite", type: "string", optional: true, description: "info, avertissement or critique (lower case)" },
          { name: "estLue", type: "boolean", optional: true, description: "true or false" },
          { name: "dateDebut", type: "ISO 8601", optional: true, description: "Start of the period" },
          { name: "dateFin", type: "ISO 8601", optional: true, description: "End of the period" },
        ],
      },
      history: {
        title: "Measurement history",
        description: "Retrieve raw stored measurements for a parameter over a date range (all types).",
        endpoint: "GET /v1/objets/{objetId}/mesures",
        auth: "JWT",
        queryParams: [
          { name: "parametreId", type: "UUID", required: true, description: "Target parameter" },
          { name: "dateDebut", type: "ISO 8601", required: true, description: "Start (inclusive)" },
          { name: "dateFin", type: "ISO 8601", required: true, description: "End (inclusive)" },
        ],
        responseExample: `[\n  {\n    "id": "uuid",\n    "parametreId": "uuid",\n    "valeur": 24.5,\n    "timestamp": "2026-06-09T10:30:00Z",\n    "statut": "ENREGISTREE"\n  }\n]`,
        notes: ["For GPS track as GeoJSON LineString, use GET /v1/objets/{objetId}/historique (Geospatial section)"],
      },
      geospatial: {
        title: "Geospatial: position, track & ETA",
        description: "Dedicated GEOSPATIAL endpoints: latest position, GPS track history and ETA along an active predefined route.",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/position", description: "Latest GPS position for the parameter", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/historique", description: "GPS track (LineString + timestamped points)", auth: "JWT" },
          { method: "GET", path: "/v1/objets/{objetId}/eta", description: "ETA to route end (distance along the polyline)", auth: "JWT" },
        ],
        queryParams: [
          { name: "parametreId", type: "UUID", optional: true, description: "Target GEOSPATIAL parameter (defaults to first geo param)" },
          { name: "dateDebut", type: "ISO 8601", optional: true, description: "For /historique only — default: now − 24h" },
          { name: "dateFin", type: "ISO 8601", optional: true, description: "For /historique only — default: now" },
        ],
        positionResponse: `{\n  "parametreId": "uuid",\n  "objetId": "uuid",\n  "mesure": { "position": { "type": "Point", "coordinates": [11.518, 3.864] } },\n  "timestamp": "2026-06-09T10:30:00Z"\n}`,
        historiqueResponse: `{\n  "parametreId": "uuid",\n  "objetId": "uuid",\n  "ligne": { "type": "LineString", "coordinates": [[11.5, 3.8], [11.52, 3.82]] },\n  "points": []\n}`,
        etaResponse: `{\n  "destination": "City route",\n  "distanceRestanteMetres": 4520.5,\n  "vitesseMoyenneKmh": 38.2,\n  "heureArriveeEstimee": "2026-06-09T11:15:00Z",\n  "niveauConfiance": 0.7,\n  "calculeAt": "2026-06-09T10:30:00Z"\n}`,
        notes: [
          "parametreId is recommended when the object has multiple geospatial parameters",
          "GET /position returns 404 if no GPS measurement received yet",
          "GET /eta requires an active trajetPredefini — otherwise 404 (no active predefined route)",
          "The ETA distance is computed along the route polyline, not as the crow flies",
          "For latest text/numeric value (any type), use GET /v1/objets/{id}/parametres/{parametreId} → derniereValeur",
        ],
      },
      subscription: {
        title: "Subscription & plans",
        description: "View your plan, billing history and available plans.",
        endpoints: [
          { method: "GET", path: "/v1/abonnement", description: "Current subscription", auth: "JWT" },
          { method: "GET", path: "/v1/abonnement/historique", description: "Plan change history", auth: "JWT" },
          { method: "POST", path: "/v1/abonnement/changer-plan", description: "Change plan", auth: "JWT" },
          { method: "GET", path: "/v1/plans", description: "Plan catalog (public)", auth: "None" },
        ],
        changePlanBody: `{\n  "nouveauPlanId": "plan-plateforme-business"\n}`,
        notes: [
          "The required field is nouveauPlanId (text id of the plan, e.g. plan-plateforme-gratuit, plan-plateforme-business, plan-plateforme-enterprise). There is no planId or modePaiement field.",
          "GET /v1/plans?typePlan=plateforme lists active platform plans. An inactive plan can no longer be subscribed to (400) but current subscribers keep it.",
          "Plans created or edited by the super admin apply immediately to subscribers. Only maxObjets and maxParametresParObjet are enforced today; other limits are informational. Exceeding a quota returns 409 (OBJECT_LIMIT_EXCEEDED or PARAMETER_LIMIT_EXCEEDED).",
          "User profile management: see Profile & account section",
        ],
      },
      profile: {
        title: "Profile & account",
        description: "Manage personal info, preferences, sessions and account deletion.",
        endpoints: [
          { method: "PATCH", path: "/v1/profil", description: "Update first and last name", auth: "JWT" },
          { method: "PATCH", path: "/v1/profil/preferences", description: "Language, timezone, notifications, theme", auth: "JWT" },
          { method: "POST", path: "/v1/profil/changer-mot-de-passe", description: "Change password", auth: "JWT" },
          { method: "POST", path: "/v1/profil/changer-email", description: "Change email address", auth: "JWT" },
          { method: "GET", path: "/v1/profil/sessions", description: "Active sessions", auth: "JWT" },
          { method: "POST", path: "/v1/profil/sessions/deconnecter-autres", description: "Disconnect other sessions", auth: "JWT" },
          { method: "DELETE", path: "/v1/profil", description: "Delete account (password required in body)", auth: "JWT" },
        ],
        updateProfileBody: `{ "prenom": "John", "nom": "Doe" }`,
        preferencesBody: `{ "langue": "en", "fuseauHoraire": "UTC", "notificationsEmail": true, "theme": "system" }`,
        changePasswordBody: `{ "motDePasseActuel": "old", "nouveauMotDePasse": "newSecure123!", "confirmationMotDePasse": "newSecure123!" }`,
        deleteAccountBody: `{ "motDePasse": "yourPassword" }`,
      },
      photos: {
        title: "Object photos",
        description: "Attach images to monitored objects (multipart/form-data).",
        endpoints: [
          { method: "GET", path: "/v1/objets/{objetId}/photos", description: "List photos", auth: "JWT" },
          { method: "POST", path: "/v1/objets/{objetId}/photos", description: "Upload photo (file field)", auth: "JWT" },
          { method: "DELETE", path: "/v1/objets/{objetId}/photos/{photoId}", description: "Delete a photo", auth: "JWT" },
        ],
        uploadNote: "Content-Type: multipart/form-data — field name: file",
        responseExample: `{ "id": "uuid", "objetId": "uuid", "nomFichier": "truck.jpg", "url": "...", "tailleOctets": 245760 }`,
      },
      exportReports: {
        title: "Export & reports",
        description: "Bulk measurement export and analytical reports.",
        export: {
          title: "Measurement export",
          endpoint: "POST /v1/export/mesures",
          auth: "JWT",
          requestBody: `{ "parametreIds": ["uuid"], "plageDate": { "debut": "2026-06-01T00:00:00Z", "fin": "2026-06-09T23:59:59Z" }, "limite": 10000 }`,
          responseBody: `{ "mesures": [], "total": 0, "tronque": false, "limiteAppliquee": 10000 }`,
        },
        reports: {
          title: "Reports",
          endpoints: [
            { method: "POST", path: "/v1/rapports/generer", description: "Generate on-demand report", auth: "JWT" },
            { method: "GET", path: "/v1/rapports/planifies", description: "List scheduled reports", auth: "JWT" },
            { method: "POST", path: "/v1/rapports/planifies", description: "Create scheduled report", auth: "JWT" },
            { method: "PATCH", path: "/v1/rapports/planifies/{reportId}", description: "Update scheduled report", auth: "JWT" },
            { method: "DELETE", path: "/v1/rapports/planifies/{reportId}", description: "Delete scheduled report", auth: "JWT" },
          ],
          generateBody: `{ "portee": "plateforme", "plageDate": { "debut": "...", "fin": "..." }, "parametreIds": ["uuid"] }`,
          scheduledBody: `{ "titre": "Weekly platform summary", "portee": "plateforme", "frequence": "hebdomadaire", "format": "csv", "emailDestinataire": "ops@example.com" }`,
          porteeValues: ["plateforme (platform account)", "objet / utilisateur (individual accounts)", "global (super admin only)"],
        },
      },
      platform: {
        title: "Platform API (B2B)",
        description: "Platform admin endpoints: templates, API keys, webhooks, statistics.",
        auth: "Platform JWT (developer account) or platform API key gf_org_…",
        authNote: "Two ways to authenticate a server-to-server call: the Authorization: Bearer <JWT> header from POST /v1/auth/login, or a platform API key (gf_org_ prefix) sent either as Authorization: Bearer gf_org_… or in the dedicated X-Platform-Api-Key: gf_org_… header. The /v1 authentication filter only reads that second header when the value starts with gf_org_. An unknown, revoked or expired key, or one attached to an inactive platform, returns 401.",
        apiKeyFlow: {
          title: "Create and use a platform API key",
          steps: [
            "1. Sign in with a platform account, then call POST /v1/plateforme/cles-api with a Bearer JWT.",
            "2. The body accepts only nom (required) and expireAt (optional, ISO 8601 UTC).",
            "3. The 201 response contains the full key value (gf_org_…). It is shown only once: GET /v1/plateforme/cles-api then returns a masked value.",
            "4. Store the key server-side, never in a web or mobile client.",
            "5. Use it for POST /v1/instances and the other /v1 routes of your organization, via X-Platform-Api-Key or Authorization: Bearer.",
            "6. Immediate revocation: DELETE /v1/plateforme/cles-api/{keyId} — subsequent calls return 401.",
          ],
          createBodyExample: `{
  "nom": "Production ERP",
  "expireAt": "2027-12-31T23:59:59Z"
}`,
          responseExample: `{
  "id": "b1f0c7a2-8d43-4e5f-9c21-6a7e3d0b5f88",
  "plateformeId": "5c9e2d17-0a4b-4f38-9e21-3b7a6d8c1f02",
  "nom": "Production ERP",
  "clePartielle": "gf_org_9f2b...",
  "cleComplete": "gf_org_9f2b7c1e4a6d8b0c3e5f7a9d1b2c4e6f",
  "expireAt": "2027-12-31T23:59:59Z",
  "estActive": true,
  "createdAt": "2026-06-09T09:00:00Z",
  "revokedAt": null
}`,
          usageExample: `# Option A — dedicated header
curl -X POST "https://api.geofence.io/v1/instances" \\
  -H "X-Platform-Api-Key: gf_org_9f2b..." \\
  -H "Content-Type: application/json" \\
  -d '{"typeObjetId": "template-uuid", "nom": "Truck 42", "identifiantUtilisateur": "ext_user_123"}'

# Option B — Bearer
curl -X POST "https://api.geofence.io/v1/instances" \\
  -H "Authorization: Bearer gf_org_9f2b..." \\
  -H "Content-Type: application/json" \\
  -d '{"typeObjetId": "template-uuid", "nom": "Truck 42", "identifiantUtilisateur": "ext_user_123"}'`,
          notes: [
            "A platform API key inherits the DEVELOPER role and the platform id of its owner: it cannot call end-user-only routes.",
            "The gf_org_ prefix is mandatory: a value without it in X-Platform-Api-Key is ignored and the call is evaluated as a JWT, hence rejected with 401.",
            "The key has no dashboard access: it only serves server-to-server API calls.",],
        },
        endpoints: [
          { method: "GET", path: "/v1/plateforme", description: "Platform info", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/statistiques", description: "Organization stats", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/appareils-inactifs", description: "Devices without recent measurements", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/templates", description: "List templates", auth: "Platform JWT" },
          { method: "POST", path: "/v1/plateforme/templates", description: "Create template", auth: "Platform JWT" },
          { method: "PATCH", path: "/v1/plateforme/templates/{templateId}", description: "Update template", auth: "Platform JWT" },
          { method: "DELETE", path: "/v1/plateforme/templates/{templateId}", description: "Delete template", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/webhook", description: "Webhook config", auth: "Platform JWT" },
          { method: "PATCH", path: "/v1/plateforme/webhook", description: "Configure webhook URL/secret", auth: "Platform JWT" },
          { method: "POST", path: "/v1/plateforme/webhook/test", description: "Test webhook", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/webhook/livraisons", description: "Delivery history", auth: "Platform JWT" },
          { method: "GET", path: "/v1/plateforme/cles-api", description: "List API keys (gf_org_…)", auth: "Platform JWT" },
          { method: "POST", path: "/v1/plateforme/cles-api", description: "Create API key (value shown only once; body: nom + expireAt)", auth: "Platform JWT" },
          { method: "DELETE", path: "/v1/plateforme/cles-api/{keyId}", description: "Revoke API key", auth: "Platform JWT" },
        ],
        templateCreateBody: `{ "nom": "Vehicle template", "description": "Fleet sensors", "typesParametres": [{ "nom": "GPS", "type": "GEOSPATIAL" }] }`,
        webhookPatchBody: `{ "url": "https://your-app.com/webhooks/geofence", "secret": "hmac-secret", "estActive": true }`,
        apiKeyCreateBody: `{ "nom": "Production ERP" }`,
        notes: [
          "A platform API key can replace the JWT on these routes: see the block \"Create and use a platform API key\".",
          "Requires a platform account (nomPlateforme provided at registration). A developer can only have one platform.",
          "PATCH /v1/plateforme/webhook is partial: an omitted secret is kept, and nombreTentativesMax (1 to 10) and alerteEmailApresEchec keep their value when not sent. An out-of-range value returns 400.",
          "gf_org_ keys are used for POST /v1/instances and the other /v1 routes of your platform (objects, parameters, alerts…)",
          "Configure webhook here; signature verification in Webhooks section",
          "A platform API key can replace the JWT on these routes: see the “Create and use a platform API key” block.",
        ],
      },
      instanciation: {
        title: "B2B instantiation",
        description: "Create a new object dynamically from an existing template. The API immediately returns the object identifier and the API key of the generated device.",
        endpoint: "POST /v1/instances",
        auth: "Platform API key (Authorization: Bearer gf_org_...)",
        requestBody: `{
  "typeObjetId": "template-uuid",
  "nom": "Truck 42",
  "identifiantUtilisateur": "ext_user_123",
  "parametres": [
    {
      "nom": "Position",
      "type": "GEOSPATIAL",
      "configuration": {
        "zonesPolygone": [{
          "polygone": {
            "type": "Polygon",
            "coordinates": [[[11.5, 3.8], [11.6, 3.8], [11.6, 3.9], [11.5, 3.9], [11.5, 3.8]]]
          },
          "regles": [{"type": "SORTIE"}]
        }]
      }
    }
  ]
}`,
        responseBody: `{
  "objetId": "uuid",
  "dispositif": {
    "cleAPI": "dev_abc123def456",
    "lienEnvoi": "https://api.geofence.io/v1/mesures/uuid?apiKey=dev_abc123def456"
  },
  "configurationMobile": {
    "v": 1,
    "schema": "geofence-mobile-config",
    "objet": { "id": "uuid", "nom": "Truck 42" },
    "lienEnvoi": "https://api.geofence.io/v1/mesures/uuid?apiKey=dev_abc123def456",
    "capteursCatalogue": [],
    "capteursFictifs": []
  }
}`,
        notes: [
          "typeObjetId must be the UUID of a valid template created from your dashboard.",
          "identifiantUtilisateur lets you link this object to one of your own users.",
          "If parametres is empty or missing, the object inherits the parameters and rules of the template. Parameters you provide override template parameters with the same name.",
          "A given object name + identifiantUtilisateur pair can only be instantiated once: otherwise 409 (OBJECT_ALREADY_EXISTS).",
          "The number of objects is limited by the platform plan: beyond it, 409 (OBJECT_LIMIT_EXCEEDED).",
          "configurationMobile holds the QR v1 payload to display to the end user in your app (not in the admin dashboard).",
          "dispositif.lienEnvoi alone remains usable for a manual mobile configuration.",
        ],
      },
      webhooks: {
        title: "Webhooks",
        description: "Webhooks allow platform accounts to receive real-time notifications when events occur (triggered alerts, received measurements).",
        availability: "Available only for platform accounts (developers)",
        configNote: "Configure URL and secret via PATCH /v1/plateforme/webhook (Platform API section).",
        configuration: "Configuration",
        configurationSteps: [
          "Open your platform dashboard",
          "In Settings > Webhooks, set your receiving URL",
          "Store your webhook secret to verify signatures",
        ],
        payloadExample: `{\n  "alertId": "uuid",\n  "objetId": "uuid",\n  "identifiantUtilisateur": "customer-123",\n  "parametre": "Cargo temperature",\n  "typeRegle": "SIMPLE_THRESHOLD",\n  "severite": "critique",\n  "message": "Objet 'Truck 42' : la valeur 28.5 du paramètre 'Cargo temperature' dépasse le maximum 20",\n  "valeurDeclenchante": "28.5",\n  "createdAt": "2026-06-09T10:30:00Z"\n}`,
        payloadFields: [
          { field: "alertId", description: "Alert UUID — also sent in the X-Geofence-Alert-Id header" },
          { field: "objetId", description: "UUID of the monitored object" },
          { field: "identifiantUtilisateur", description: "identifiantUtilisateur supplied at B2B instantiation (externalUserId), to route the alert to the right customer" },
          { field: "parametre", description: "Name of the parameter that triggered the alert" },
          { field: "typeRegle", description: "Type of rule that fired (SIMPLE_THRESHOLD, …)" },
          { field: "severite", description: "info or critique" },
          { field: "message", description: "Description of the trigger naming the object, in the language of the platform account" },
          { field: "valeurDeclenchante", description: "Measurement value that caused the trigger" },
          { field: "createdAt", description: "Alert creation timestamp (ISO 8601)" },
        ],
        headers: {
          title: "HTTP headers sent",
          rows: [
            { header: "Content-Type", value: "application/json" },
            { header: "X-Geofence-Event", value: "alert.raised — the only event type emitted today" },
            { header: "X-Geofence-Alert-Id", value: "Alert UUID" },
            { header: "X-Geofence-Signature", value: "sha256=<hex> — only present when a webhook secret is configured" },
          ],
        },
        security: {
          title: "Security — Signature verification",
          description: "Each webhook request includes an X-Geofence-Signature header with an HMAC-SHA256 signature of the raw body. Verify it to ensure authenticity.",
          header: "X-Geofence-Signature: sha256=abc123...",
          algorithm: "HMAC-SHA256 of the raw JSON body with your webhook secret",
          note: "Never expose your webhook secret publicly. The signature is computed over the raw bytes: verify before parsing the JSON.",
        },
        retry: {
          title: "Retry policy",
          description: "On failure (5 s timeout, non-2xx HTTP response or network exception), each attempt is recorded and retried with a backoff of min(500 ms × attempt, 2 s) — i.e. 500 ms, 1 s, 1.5 s, then 2 s. The total number of attempts is the platform setting nombreTentativesMax.",
        },
        deliveries: {
          title: "Delivery tracking",
          description: "Inspect every attempt (status, HTTP code, attempt number, error message) via GET /v1/plateforme/webhook/livraisons. Test your URL with POST /v1/plateforme/webhook/test.",
        },
      },
      errors: {
        title: "Error codes",
        description: "The API returns standard HTTP codes with detailed error messages in JSON format.",
        errorFormat: `{\n  "message": "Detailed error description",\n  "code": "BAD_REQUEST",\n  "statut": 400,\n  "details": {\n    "email": ["invalid format"]\n  }\n}`,
        errorFormatNote: "Every /v1 route returns this single envelope. details is an object: empty for a plain error, or a field → message list map for validation errors.",
        codeColumn: "Code",
        meaningColumn: "Meaning",
        descriptionColumn: "When this occurs",
        rows: [
          { code: "400", meaning: "Bad request", description: "Malformed JSON, missing fields or incorrect data types" },
          { code: "401", meaning: "Unauthenticated", description: "Missing, expired JWT token or invalid device API key" },
          { code: "403", meaning: "Access denied", description: "Insufficient permissions to access the resource" },
          { code: "404", meaning: "Not found", description: "Object, parameter, alert or platform API key (API_KEY_NOT_FOUND) does not exist, was deleted, or belongs to another platform" },
          { code: "409", meaning: "Conflict", description: "Email already in use, object already instantiated (OBJECT_ALREADY_EXISTS), plan quota reached (OBJECT_LIMIT_EXCEEDED, PARAMETER_LIMIT_EXCEEDED), data conflict (DATA_CONFLICT)" },
          { code: "500", meaning: "Server error", description: "Internal error or unhandled exception (code INTERNAL_ERROR), please try again later" },
        ],
        codeField: {
          title: "code field — values actually emitted",
          description: "The /v1 envelope's code field contains either a generic code, the HTTP status name, or a business code:",
          rows: [
            { code: "BAD_REQUEST", description: "Malformed body, missing required field, IllegalArgumentException, constraint violation" },
            { code: "VALIDATION_ERROR", description: "Spring binding error on a request body — details holds the offending fields" },
            { code: "AUTHENTICATION_ERROR", description: "Invalid credentials, inactive or suspended account" },
            { code: "INTERNAL_ERROR", description: "Unhandled server-side exception (HTTP 500)" },
            { code: "VALUE_TOO_LONG", description: "Text value too long (e.g. a name over 255 characters)" },
            { code: "OBJECT_LIMIT_EXCEEDED / PARAMETER_LIMIT_EXCEEDED", description: "Plan quota for objects or parameters reached (HTTP 409)" },
            { code: "<STATUS_NAME>", description: "For ResponseStatusException: NOT_FOUND, FORBIDDEN, UNAUTHORIZED, CONFLICT…" },
            { code: "<STATUS_NAME>", description: "For ResponseStatusException: NOT_FOUND, FORBIDDEN, UNAUTHORIZED, CONFLICT…" },
          ],
        },
        rateLimiting: {
          title: "Rate limiting",
          description: "No rate limiting is currently enforced by the API. There is no per-key quota and no X-RateLimit-* header. If your integration needs protection, apply your own throttling server-side (for example a rate limiter on POST /v1/instances calls). Only two hard functional bounds actually exist: 50 measurements per batch (`POST /v1/mesures/{objetId}/lot`) and 1,000 measurements per history page (`GET /v1/objets/{objetId}/mesures`). Webhook attempts are not capped: they equal the platform's `nombreTentativesMax` setting (default 3), which you can raise via `PATCH /v1/plateforme/webhook` — that is a setting, not a quota.",
        },
      },
    },
  },
};

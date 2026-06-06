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
      title: "API documentation",
      description:
        "Integrate Geofence with your devices and applications. JWT or device API key authentication, JSON format, webhooks for platform alerts.",
      navLabel: "Documentation sections",
      badge: "REST API v1",
      sections: [
        { id: "introduction", titre: "Introduction" },
        { id: "authentification", titre: "Authentication" },
        { id: "mesures", titre: "Send a measurement" },
        { id: "objets", titre: "Objects" },
        { id: "webhooks", titre: "Webhooks" },
        { id: "erreurs", titre: "Error codes" },
      ],
      introduction: {
        title: "Introduction",
        body: "The Geofence API exposes REST endpoints at https://api.geofence.io/v1. All requests use JSON and HTTPS. Paginated responses include total, page and items fields.",
      },
      auth: {
        title: "Authentication",
        jwt: "JWT (users) — Get a token via POST /auth/login and pass it in the Authorization: Bearer TOKEN header.",
        deviceKey:
          "Device API key — Each device has a dedicated key to send measurements without a user session.",
      },
      measurements: {
        title: "Send a measurement",
        description:
          "POST /v1/measurements — JSON body with parameterId, value and ISO 8601 timestamp.",
      },
      objects: {
        title: "Objects",
        description:
          "GET /v1/objects — Paginated list · POST /v1/objects — Create an object · GET /v1/objects/:id — Details",
      },
      webhooks: {
        title: "Webhooks",
        description:
          "Platforms configure a webhook URL to receive alerts via POST. Each payload is signed with HMAC-SHA256 via the X-Geofence-Signature header. On failure, 2 retries are attempted before admin notification.",
      },
      errors: {
        title: "Error codes",
        codeColumn: "Code",
        meaningColumn: "Meaning",
        rows: [
          { code: "400", meaning: "Invalid request — check the JSON body" },
          { code: "401", meaning: "Unauthenticated — missing token or API key" },
          { code: "403", meaning: "Access denied — insufficient permissions" },
          { code: "404", meaning: "Resource not found" },
          { code: "429", meaning: "Rate limit exceeded" },
          { code: "500", meaning: "Server error — try again later" },
        ],
      },
    },
  },
};

export interface MarketingStep {
  numero: number;
  titre: string;
  description: string;
}

export interface MarketingFeature {
  id: string;
  titre: string;
  description: string;
}

export interface MarketingParameterExample {
  id: string;
  label: string;
}

export interface MarketingParameterTab {
  id: string;
  label: string;
  titre: string;
  description: string;
  exemples: MarketingParameterExample[];
  capacites: string[];
}

export interface MarketingUseCase {
  id: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageVariant: "dark" | "photo";
  imageSide: "left" | "right";
  titre: string;
  description: string;
  points: string[];
  parametres: string;
}

export interface MarketingAudience {
  titre: string;
  sousTitre: string;
  points: string[];
  cta: { label: string; href: string };
}

export interface MarketingTestimonial {
  id: string;
  nom: string;
  role: string;
  entreprise: string;
  note: number;
  texte: string;
}

export interface MarketingFaqItem {
  question: string;
  reponse: string;
}

export interface MarketingApiSection {
  id: string;
  titre: string;
}

export interface MarketingContent {
  nav: {
    features: string;
    pricing: string;
    apiDocs: string;
    faq: string;
    login: string;
  };
  header: {
    openMenu: string;
    closeMenu: string;
    navMenu: string;
  };
  footer: {
    tagline: string;
    product: string;
    account: string;
    contact: string;
    register: string;
    login: string;
    dashboard: string;
    terms: string;
    privacy: string;
    copyright: string;
  };
  hero: {
    badge: string;
    monitor: string;
    any: string;
    realtime: string;
    spacerWord: string;
    rotatingWords: string[];
    subtitle: string;
    instantUpdates: string;
    securedData: string;
    emailAlerts: string;
    ctaStart: string;
    ctaHowItWorks: string;
    usedByTeams: string;
  };
  howItWorks: {
    title: string;
    subtitle: string;
    steps: MarketingStep[];
  };
  features: {
    badge: string;
    title: string;
    description: string;
    items: MarketingFeature[];
  };
  parameterTypes: {
    badge: string;
    title: string;
    description: string;
    dataTypeLabel: string;
    examplesLabel: string;
    capabilitiesLabel: string;
    tabs: MarketingParameterTab[];
  };
  useCases: {
    badge: string;
    title: string;
    description: string;
    sectorLabel: (index: number) => string;
    parametersBadge: (params: string) => string;
    items: MarketingUseCase[];
  };
  audiences: {
    badge: string;
    title: string;
    description: string;
    particulier: MarketingAudience;
    entreprise: MarketingAudience;
  };
  pricing: {
    badge: string;
    titleCompact: string;
    titleFull: string;
    description: string;
    tabParticulier: string;
    tabPlateforme: string;
    recommended: string;
    free: string;
    perMonth: string;
    unlimitedObjects: string;
    maxObjects: (n: number) => string;
    unlimitedParams: string;
    maxParams: (n: number) => string;
    unlimitedUsers: string;
    maxUsers: (n: number) => string;
    unlimitedHistory: string;
    historyDays: (n: number) => string;
    ctaFree: string;
    ctaChoose: (plan: string) => string;
    compareLink: string;
    loadError: string;
  };
  testimonials: {
    title: string;
    ratingLabel: (note: number) => string;
    prev: string;
    next: string;
    tabLabel: (i: number) => string;
    items: MarketingTestimonial[];
  };
  faq: {
    badge: string;
    title: string;
    description: string;
    items: MarketingFaqItem[];
  };
  finalCta: {
    title: string;
    description: string;
    dashboardAlt: string;
    ctaRegister: string;
    ctaPricing: string;
  };
  partnerLogos: string[];
  pages: {
    pricing: { title: string; description: string };
    features: { title: string; description: string; cta: string };
    api: {
      title: string;
      description: string;
      navLabel: string;
      badge: string;
      baseUrl: string;
      exportButtons?: {
        openapi: string;
        markdown: string;
        hint: (count: number) => string;
      };
      sections: MarketingApiSection[];
      introduction: any;
      auth: any;
      register?: any;
      instanciation?: any;
      measurements: any;
      measurementsBatch: any;
      objects?: any;
      parameters?: any;
      device?: any;
      alerts?: any;
      history?: any;
      geospatial?: any;
      subscription?: any;
      profile?: any;
      photos?: any;
      exportReports?: any;
      platform?: any;
      particulierWorkflow?: any;
      plateformeWorkflow?: any;
      webhooks: any;
      errors: any;
    };
  };
}

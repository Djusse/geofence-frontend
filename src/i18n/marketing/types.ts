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

export interface MarketingApiEndpoint {
  method: string;
  path: string;
  description: string;
  auth?: string;
}

export interface MarketingApiQueryParam {
  name: string;
  type: string;
  default?: string;
  description: string;
  optional?: boolean;
  required?: boolean;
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
    /** Une entrée par ligne. */
    title: string[];
    subtitle: string;
    instantUpdates: string;
    securedData: string;
    emailAlerts: string;
    ctaStart: string;
    ctaHowItWorks: string;
    reassurance: string;
    usedByTeams: string;
    demo: {
      ariaLabel: string;
      object: string;
      inside: string;
      outside: string;
      cold: { name: string };
      pump: { name: string; running: string; stopped: string };
      /** Par scénario : l'alerte et ses trois étapes, de la règle à l'envoi. */
      alerts: Record<"truck" | "cold" | "pump", { title: string; steps: [string, string, string] }>;
    };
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
    visuals: {
      live: string;
      rule: string;
      sent: string;
      objects: { name: string; value: string; alert?: boolean }[];
      roles: string[];
    };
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
      navGroups: { start: string; resources: string; platform: string; reference: string };
      navSelect: string;
      previous: string;
      next: string;
      heroExample: string;
      badge: string;
      baseUrl: string;
      exportButtons?: {
        openapi: string;
        markdown: string;
        hint: (count: number) => string;
      };
      sections: MarketingApiSection[];
      introduction: {
        title: string;
        body: string;
        baseUrl: string;
        baseUrlValue: string;
        baseUrlNote: string;
        format: string;
        formatValue: string;
        encoding: string;
        encodingValue: string;
        pagination: string;
        paginationExample: string;
        authModes: Array<{
          label: string;
          usage: string;
        }>;
      };
      auth: {
        title: string;
        jwt: {
          title: string;
          description: string;
          endpoint: string;
          requestBody: string;
          responseBody: string;
          usage: string;
          usageExample: string;
          otherEndpoints: MarketingApiEndpoint[];
        };
        platformKey: {
          title: string;
          description: string;
          endpoint: string;
          usage: string;
          usageExample: string;
        };
        deviceKey: {
          title: string;
          description: string;
          where: string;
          usage: string;
          method1: string;
          method1Example: string;
          method2: string;
          method2Example: string;
        };
        intro?: string;
      };
      register?: {
        title: string;
        description: string;
        endpoint: string;
        requestBody: string;
        responseBody: string;
        notes: string[];
        verifyEmail: {
          endpoint: string;
          requestBody: string;
          responseBody: string;
        };
        resendVerification: {
          endpoint: string;
          requestBody: string;
          responseBody: string;
        };
      };
      instanciation?: {
        title: string;
        description: string;
        endpoint: string;
        auth: string;
        requestBody: string;
        responseBody: string;
        notes: string[];
      };
      measurements: {
        title: string;
        description: string;
        endpoint: string;
        auth: string;
        requestBody: string;
        requestFields: Array<{
          field: string;
          type: string;
          required: boolean;
          description: string;
          default?: string;
        }>;
        responseBody: string;
        responseFields: Array<{
          field: string;
          description: string;
        }>;
        ping: {
          title: string;
          endpoint: string;
          description: string;
          response: string;
        };
      };
      measurementsBatch: {
        title: string;
        description: string;
        endpoint: string;
        auth: string;
        limit: string;
        requestBody: string;
        responseBody: string;
        responseFields: Array<{
          field: string;
          description: string;
        }>;
        benefits: string[];
      };
      objects?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        queryParams: MarketingApiQueryParam[];
        objectStructure: string;
        createBody: string;
      };
      parameters?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        createBodyNumeric: string;
        createBodyString: string;
        notes: string[];
        responseExample: string;
      };
      device?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        responseBody: string;
        notes: string[];
      };
      alerts?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        queryParams: MarketingApiQueryParam[];
      };
      history?: {
        title: string;
        description: string;
        endpoint: string;
        auth: string;
        queryParams: MarketingApiQueryParam[];
        responseExample: string;
        notes: string[];
      };
      geospatial?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        queryParams: MarketingApiQueryParam[];
        positionResponse: string;
        historiqueResponse: string;
        etaResponse: string;
        notes: string[];
      };
      subscription?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        changePlanBody: string;
        notes: string[];
      };
      profile?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        updateProfileBody: string;
        preferencesBody: string;
        changePasswordBody: string;
        deleteAccountBody: string;
      };
      photos?: {
        title: string;
        description: string;
        endpoints: MarketingApiEndpoint[];
        uploadNote: string;
        responseExample: string;
      };
      exportReports?: {
        title: string;
        description: string;
        export: {
          title: string;
          endpoint: string;
          auth: string;
          requestBody: string;
          responseBody: string;
        };
        reports: {
          title: string;
          endpoints: MarketingApiEndpoint[];
          generateBody: string;
          scheduledBody: string;
          porteeValues: string[];
        };
      };
      platform?: {
        title: string;
        description: string;
        auth: string;
        authNote: string;
        apiKeyFlow: {
          title: string;
          steps: string[];
          createBodyExample: string;
          responseExample: string;
          usageExample: string;
          notes: string[];
        };
        endpoints: MarketingApiEndpoint[];
        templateCreateBody: string;
        webhookPatchBody: string;
        apiKeyCreateBody: string;
        notes: string[];
      };
      particulierWorkflow?: {
        title: string;
        subtitle: string;
        steps: Array<{
          step: number;
          title: string;
          endpoint: string;
        }>;
        note: string;
      };
      plateformeWorkflow?: {
        title: string;
        subtitle: string;
        steps: Array<{
          step: number;
          title: string;
          endpoint: string;
          detail: string;
        }>;
        notes: string[];
        postInstantiationNote: string;
      };
      webhooks: {
        title: string;
        description: string;
        availability: string;
        configNote: string;
        configuration?: string;
        configurationSteps?: string[];
        payloadExample: string;
        payloadFields: Array<{
          field: string;
          description: string;
        }>;
        headers: {
          title: string;
          rows: Array<{
            header: string;
            value: string;
          }>;
        };
        security: {
          title: string;
          description: string;
          header: string;
          algorithm: string;
          note: string;
        };
        retry: {
          title: string;
          description: string;
        };
        deliveries: {
          title: string;
          description: string;
        };
      };
      errors: {
        title: string;
        description: string;
        errorFormat: string;
        errorFormatNote: string;
        codeColumn: string;
        meaningColumn: string;
        descriptionColumn: string;
        rows: Array<{
          code: string;
          meaning: string;
          description: string;
        }>;
        codeField: {
          title: string;
          description: string;
          rows: Array<{
            code: string;
            description: string;
          }>;
        };
        rateLimiting: {
          title: string;
          description: string;
        };
      };
    };
  };
}

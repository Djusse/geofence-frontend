export type AppRouteKey =
  | "/dashboard"
  | "/objects"
  | "/alerts"
  | "/rapports"
  | "/abonnement"
  | "/profil"
  | "/templates"
  | "/cles-api"
  | "/webhook"
  | "/statistiques"
  | "/plateformes"
  | "/particuliers"
  | "/capteurs"
  | "/abonnements"
  | "/chiffre-affaires"
  | "/parametres";

export interface AppContent {
  common: {
    accessDeniedSuperAdmin: string;
    accessDeniedPlatformAdmin: string;
    previous: string;
    next: string;
    never: string;
  };
  routes: Record<AppRouteKey, string>;
  breadcrumbSegments: Record<string, string>;
  chrome: {
    openMenu: string;
    closeMenu: string;
    collapseMenu: string;
    expandMenu: string;
    mainNav: string;
    sidebar: string;
    breadcrumb: string;
    home: string;
    userMenu: string;
    objectsUsed: (used: number, limit: number) => string;
    notifications: (count: number) => string;
    notificationsEmpty: string;
    profile: string;
    settings: string;
    logout: string;
    help: string;
    contextualHelp: string;
    appName: string;
    userPlaceholder: string;
    logoHome: string;
  };
  dashboard: {
    greeting: (name: string) => string;
    subtitleParticulier: string;
    subtitlePlateforme: string;
    stats: {
      myObjects: string;
      unread: string;
      activeObjects: string;
      inactiveObjects: string;
      monitoredObjects: string;
      measurementsToday: string;
      alertsToday: string;
      activeDevices: string;
      inactiveDevices: string;
      activePlatforms: string;
      activeIndividuals: string;
      suspendedAccounts: string;
      platformAlerts: string;
    };
    superadminActivity: {
      newPlatform: string;
      newIndividual: string;
      systemAlerts: (open: number) => string;
      defaultPassword: { message: string; action: string };
    };
    charts: {
      alertFrequency7d: string;
      empty: string;
      total: string;
      series: {
        critical: string;
        warning: string;
        info: string;
      };
    };
    quickObjects: {
      title: string;
      viewAll: string;
      empty: string;
      create: string;
    };
    activity: {
      title: string;
      empty: string;
      platformTitle: string;
      timelineAria: string;
    };
    revenue: {
      monthly: string;
      annualEstimated: string;
      vsPreviousMonth: string;
      evolution12m: string;
      revenueLabel: string;
    };
    inactiveDevices: {
      title: (count: number) => string;
      object: string;
      user: string;
      lastMeasurement: string;
      inactivity: string;
      never: string;
      hours: (count: number) => string;
      days: (count: number) => string;
      empty: string;
    };
    recentRegistrations: {
      title: string;
      type: string;
      typePlatform: string;
      typeIndividual: string;
      name: string;
      email: string;
      plan: string;
      date: string;
      platform: string;
      individual: string;
      empty: string;
    };
    shortcuts: {
      templates: string;
      apiKeys: string;
      webhook: string;
      statistics: string;
      platforms: string;
      individuals: string;
      subscriptions: string;
      settings: string;
    };
  };
  pages: {
    objectsCreate: { title: string; limitReached: string; backToList: string };
    subscription: { title: string; description: string };
    profile: {
      title: string;
      description: string;
      tabs: {
        profile: string;
        security: string;
        notifications: string;
        help: string;
      };
    };
    reports: {
      title: string;
      descriptionParticulier: string;
      descriptionPlateforme: string;
      descriptionSuperadmin: string;
      tabExport: string;
      tabReports: string;
      tabScheduled: string;
      superadminExportHint: string;
      orgAdminExportHint: string;
    };
    statistics: {
      titleGlobal: string;
      titlePlateforme: string;
      descriptionGlobal: string;
      descriptionPlateforme: string;
      accessDenied: string;
    };
    templates: { title: string; description: string };
    apiKeys: { title: string; description: string };
    webhook: { title: string; description: string };
    platforms: { title: string; description: string };
    individuals: { title: string; description: string };
    subscriptionPlans: { title: string; description: string };
    revenue: { title: string; description: string };
    settings: {
      title: string;
      description: string;
      form: {
        thresholds: { title: string; description: string; alertsPerDay: string; measuresPerMinute: string };
        maintenance: {
          title: string;
          description: string;
          enabled: string;
          disabled: string;
          messageFr: string;
          messageEn: string;
        };
        notifications: {
          title: string;
          description: string;
          systemEmail: string;
          dailyReport: string;
          dailyReportRecipient: string;
        };
        retention: { title: string; description: string; measurements: string; logs: string };
        saved: string;
        saving: string;
        save: string;
        errors: { invalidEmail: string; positiveInteger: string };
      };
    };
  };
  status: {
    object: Record<"active" | "warning" | "inactive", string>;
    subscription: Record<"actif" | "suspendu" | "annule", string>;
    alertSeverity: Record<"critical" | "warning" | "info", string>;
  };
  objects: {
    title: string;
    create: string;
    searchPlaceholder: string;
    resetFilters: string;
    filters: {
      all: string;
      active: string;
      alerts: string;
      inactive: string;
    };
    empty: {
      title: string;
      filtered: string;
      cta: string;
    };
    viewGrid: string;
    viewList: string;
    edit: string;
    delete: string;
    notFound: string;
    notFoundDetail: string;
    setupSuccess: string;
    actions: string;
    backToList: string;
    stats: {
      monitored: (count: number) => string;
      active: (count: number) => string;
      inAlert: (count: number) => string;
      inactive: (count: number) => string;
    };
    table: {
      name: string;
      type: string;
      status: string;
      lastMeasurement: string;
    };
    editObject: (name: string) => string;
    form: {
      editTitle: string;
      createTitle: string;
      editDesc: string;
      createDesc: string;
      nameLabel: string;
      namePlaceholder: string;
      typeLabel: string;
      typeCustomPlaceholder: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      industryTypes: {
        agriculture: string;
        construction: string;
        energy: string;
        environment: string;
        industry: string;
        logistics: string;
        health: string;
        security: string;
        smartCity: string;
        technology: string;
        other: string;
      };
      errors: {
        nameRequired: string;
        nameMax: string;
        typeCustomRequired: string;
      };
      saving: string;
      creating: string;
      save: string;
      create: string;
    };
    detail: {
      tabs: {
        overview: string;
        parameters: string;
        device: string;
        history: string;
        alerts: string;
      };
      overview: {
        generalInfo: string;
        type: string;
        createdAt: string;
        modifiedAt: string;
        lastMeasurement: string;
        parameters: string;
        device: string;
      };
      params: {
        addParameter: string;
      };
      alerts: {
        emptyTitle: string;
        emptyDesc: string;
      };
    };
    measurementHistory: {
      title: string;
      description: string;
      emptyTitle: string;
      emptyDesc: string;
      parameterPlaceholder: string;
      min: string;
      max: string;
      avg: string;
      points: (count: number) => string;
      timestamp: string;
      value: string;
      status: string;
      compliant: string;
      thresholdCritical: string;
      thresholdWarning: string;
      loading: string;
      noData: string;
      loadError: string;
      periods: {
        "1h": string;
        "24h": string;
        "7j": string;
        "30j": string;
      };
    };
    deleteDialog: {
      title: string;
      description: (name: string) => string;
      confirmHint: string;
      confirmAria: string;
      deleting: string;
      deleteForever: string;
    };
    photos: {
      title: string;
      emptyHint: string;
      count: (count: number) => string;
      add: string;
      uploadFailed: string;
      deleteFailed: string;
      deleteAria: string;
      alt: string;
      dropHint: string;
    };
    parameters: {
      types: { numeric: string; geospatial: string; string: string };
      dialog: {
        simulatedBadge: string;
        simulatedHint: string;
      };
    };
  };
  devices: {
    notFound: { title: string; description: string };
    apiKey: {
      title: string;
      description: string;
      hide: string;
      show: string;
      copy: string;
      regenerate: string;
    };
    regenerateDialog: {
      title: string;
      description: string;
      regenerating: string;
      regenerate: string;
    };
    endpoint: { title: string; description: string; copyUrl: string };
    status: { online: string; offline: string; seen: string };
    relative: {
      never: string;
      justNow: string;
      minutesAgo: (n: number) => string;
      hoursAgo: (n: number) => string;
      daysAgo: (n: number) => string;
    };
    inactiveAlert: {
      title: string;
      noMeasurement: string;
      durationMinutes: (n: number) => string;
      durationHours: (n: number) => string;
      description: (deviceName: string, duration: string) => string;
    };
    integration: {
      title: string;
    };
    /**
     * L9.2 — bloc repliable regroupant clé API, URL de mesure et exemples
     * d'intégration. Masqué pour les Particuliers.
     */
    advanced: {
      title: string;
      description: string;
    };
    mobileQr: {
      title: string;
      description: string;
      instructions: string[];
      qrAriaLabel: string;
      catalogueTitle: string;
      catalogueEmpty: string;
      fictifsTitle: string;
      fictifsEmpty: string;
      securityTitle: string;
      securityDescription: string;
      localhostTitle: string;
      localhostDescription: string;
      qrTooLargeTitle: string;
      qrTooLargeDescription: (observedBytes: number, maxBytes: number) => string;
      qrTooLargeHint: string;
      /** L8.6 — le QR affiché utilise la forme compacte du payload. */
      qrCompactNotice: string;
      regenerateHint: string;
      downloadPng: string;
      imposedIntervalLabel: string;
      imposedIntervalHint: string;
      imposedIntervalAriaLabel: string;
      securityDescriptionToken: string;
      tokenFallbackNotice: string;
      tokenLoading: string;
      tokenErrorTitle: string;
      tokenErrorDescription: (message: string) => string;
      tokenRetry: string;
      tokenRegenerate: string;
      tokenExpiresAt: (date: string) => string;
      tokenExpiresHint: string;
      tokenLinkLabel: string;
      tokenPayloadHint: string;
      previewUnavailable: string;
      devBaseUrlLabel: string;
      devBaseUrlHint: string;
      devBaseUrlApply: string;
      catalogLabels: Record<string, string>;
      platformAdminNoticeTitle: string;
      platformAdminNoticeSubtitle: string;
      platformAdminNoticeAlertTitle: string;
      platformAdminNoticeDescription: string;
      platformAdminNoticePhaseHint: string;
      platformAdminNoticeSupportHint: string;
      platformAdminNoticeDocLink: string;
    };
  };
  alerts: {
    center: string;
    unread: (count: number) => string;
    markAllRead: string;
    resetFilters: string;
    searchPlaceholder: string;
    emptyFiltered: string;
    loading: string;
    loadError: string;
    filters: {
      severity: string;
      type: string;
      status: string;
      period: string;
      object: string;
      all: string;
      unread: string;
      read: string;
      today: string;
      last7d: string;
      last30d: string;
    };
    chartTitle: string;
    total: (count: number) => string;
    multiSelect: string;
    cancelMultiSelect: string;
    selected: (count: number) => string;
    selectAllPage: string;
    markReadBulk: string;
    delete: string;
    filterResults: (filtered: number, total: number) => string;
    allSeverities: string;
    allTypes: string;
    allObjects: string;
    allPeriod: string;
    types: {
      threshold: string;
      zone: string;
      value: string;
      device: string;
    };
    pagination: (page: number, total: number) => string;
    card: {
      selectAria: string;
      unreadAria: string;
      resolved: string;
      markRead: string;
      delete: string;
    };
    detailModal: {
      title: string;
      description: string;
      object: string;
      objectId: string;
      parameterId: string;
      triggeredAt: string;
      resolvedAt: string;
      rawData: string;
      read: string;
      unread: string;
      types: {
        threshold: string;
        zone: string;
        value: string;
        device: string;
      };
    };
  };
  profile: {
    roles: {
      particulier: string;
      plateformeAdmin: string;
      superadmin: string;
    };
    summary: {
      memberSince: (date: string) => string;
      language: string;
      timezone: string;
      emailNotifications: string;
      notificationsOn: string;
      notificationsOff: string;
    };
    editor: {
      title: string;
      description: string;
      firstName: string;
      lastName: string;
      currentEmail: string;
      save: string;
      changeEmailTitle: string;
      changeEmailDesc: string;
      newEmail: string;
      newEmailPlaceholder: string;
      currentPassword: string;
      requestChange: string;
      updated: string;
      updateError: string;
      emailPasswordRequired: string;
      emailConfirmationSent: string;
      emailChangeError: string;
    };
    password: {
      title: string;
      description: string;
      current: string;
      new: string;
      confirm: string;
      minHint: string;
      submit: string;
      mismatch: string;
      minLength: string;
      success: string;
      error: string;
    };
    security: {
      sessionsTitle: string;
      sessionsDesc: string;
      disconnectOthers: string;
      loading: string;
      sessionsDisconnected: string;
      loginHistory: string;
      loginHistoryDesc: string;
      loadingHistory: string;
      noSessions: string;
      currentSession: string;
    };
    notifications: {
      title: string;
      description: string;
      emailTitle: string;
      emailDesc: string;
      dailyTitle: string;
      dailyDesc: string;
    };
    deletion: {
      dangerZone: string;
      dangerDesc: string;
      deleteAccount: string;
      dialogTitle: string;
      dialogDesc: string;
      dialogStep1Title: string;
      dialogStep1Desc: string;
      dialogStep2Title: string;
      dialogStep2Desc: string;
      confirmCheckbox: string;
      back: string;
      passwordLabel: string;
      passwordRequired: string;
      error: string;
      deleteForever: string;
      deleting: string;
      cancel: string;
      continue: string;
    };
  };
  subscription: {
    loading: string;
    currentPlan: string;
    usage: string;
    currentPeriod: (start: string, end: string) => string;
    usageWidgets: {
      objects: string;
      parameters: string;
      devices: string;
      alertsToday: string;
      apiCalls: string;
    };
    usageWidget: {
      percentUsedAria: (pct: number) => string;
      progressAria: (title: string, pct: number) => string;
      warningNearLimit: string;
      criticalNearLimit: string;
    };
    unlimitedAlerts: string;
    maxAlertsPerDay: (n: number) => string;
    limitExceeded: (used: number, max: number) => string;
    limits: {
      free: string;
      perMonth: string;
    };
    planComparison: {
      title: string;
      recommended: string;
      current: string;
      upgradeTo: (plan: string) => string;
      choose: (plan: string) => string;
      updating: string;
      maxPlanReached: string;
      switchToFree: string;
      unlimitedObjects: string;
      maxObjects: (n: number) => string;
      unlimitedParams: string;
      maxParams: (n: number) => string;
      unlimitedHistory: string;
      historyDays: (n: number) => string;
    };
    banner: {
      limitReached: string;
      viewPlans: string;
    };
  };
  reports: {
    export: {
      title: string;
      description: (limit: string) => string;
      empty: string;
      object: string;
      objectPlaceholder: string;
      period: string;
      periods: { "24h": string; "7d": string; "30d": string };
      parameters: string;
      noParameters: string;
      paramTypes: { numeric: string; geospatial: string; string: string };
      format: string;
      sampling: string;
      limitTitle: string;
      download: string;
      errors: { selectParameter: string; exportFailed: string };
      success: (count: number, format: string) => string;
      truncated: (exported: number, total: number, limit: number) => string;
      sampled: (exported: number, total: number, limit: number) => string;
    };
    generator: {
      title: string;
      description: string;
      scope: string;
      scopes: { objet: string; utilisateur: string; plateforme: string; global: string };
      period: string;
      periods: { "7d": string; "30d": string; "90d": string };
      titleOptional: string;
      titlePlaceholder: string;
      includeStats: string;
      includeCharts: string;
      includeAlerts: string;
      generate: string;
      exportJson: string;
      errors: { generateFailed: string };
    };
    preview: {
      generatedOn: (date: string) => string;
      stats: { measurements: string; alerts: string; objects: string; average: string };
      alertBreakdown: string;
    };
    scheduled: {
      description: string;
      schedule: string;
      empty: string;
      active: string;
      paused: string;
      nextSend: (date: string) => string;
      deleteConfirm: string;
      toggleAria: string;
      deleteAria: string;
      dialogTitle: string;
      title: string;
      scope: string;
      frequency: string;
      frequencies: { quotidien: string; hebdomadaire: string; mensuel: string };
      format: string;
      recipientEmail: string;
      cancel: string;
      create: string;
      errors: { loadFailed: string;};
    };
  };
  onboarding: {
    tour: {
      step: (current: number, total: number) => string;
      skipAria: string;
      skip: string;
      next: string;
      finish: string;
    };
    banner: {
      title: string;
      progress: (done: number, total: number) => string;
      resume: string;
    };
    steps: {
      particulier: Record<
        "dashboard" | "objects" | "alerts" | "rapports" | "subscription" | "profil",
        { title: string; description: string }
      >;
      plateforme: Record<
        "dashboard" | "templates" | "api-keys" | "webhook" | "stats" | "rapports" | "subscription",
        { title: string; description: string }
      >;
      superadmin: Record<
        "dashboard" | "plateformes" | "particuliers" | "abonnements" | "chiffre-affaires" | "stats" | "rapports" | "parametres",
        { title: string; description: string }
      >;
    };
  };
  platform: {
    statistics: {
      activePlatforms: string;
      activeIndividuals: string;
      monitoredObjects: string;
      measurementsToday: string;
      alertsToday: string;
      suspendedAccounts: string;
      activeDevices: string;
      inactiveDevices: string;
      volume14d: string;
      registrations14d: string;
      measures7d: string;
      alerts7d: string;
      series: { platforms: string; individuals: string; volume: string; alerts: string };
      planDistribution: string;
    };
    accounts: {
      searchPlatforms: string;
      searchIndividuals: string;
      columns: {
        user: string;
        platform: string;
        plan: string;
        status: string;
        users: string;
        objects: string;
        actions: string;
      };
      status: { active: string; suspended: string; inactive: string };
      actions: { suspend: string; reactivate: string;};
      suspension: {
        suspendTitle: string;
        reactivateTitle: string;
        suspendDesc: (name: string) => string;
        reactivateDesc: (name: string) => string;
        reason: string;
        reasonPlaceholder: string;
        cancel: string;
        confirmSuspend: string;
        confirmReactivate: string;
      };
    };
    subscriptionPlans: {
      unlimited: string;
      free: string;
      admin: {
        titleIndividuals: string;
        titlePlatforms: string;
        empty: (type: string) => string;
        columns: {
          name: string;
          price: string;
          objects: string;
          parameters: string;
          retention: string;
          status: string;
          actions: string;
        };
        status: { active: string; inactive: string };
        delete: string;
        saveError: string;
        create: string;
        newPlan: string;
        cancel: string;
        recommended: string;
        toggleStatusError: string;
        deleteError: string;
        deleting: string;
        deleteTitle: string;
        deleteDescription: (name: string) => string;
        perMonthSuffix: string;
        retentionDays: (days: number) => string;
        planCount: (count: number) => string;
        editPlan: (name: string) => string;
        activatePlan: (name: string) => string;
        deactivatePlan: (name: string) => string;
        deletePlan: (name: string) => string;
      };
      form: {
        editTitle: string;
        createTitle: string;
        editDesc: string;
        createDesc: string;
        sectionGeneral: string;
        name: string;
        namePlaceholder: string;
        description: string;
        descriptionPlaceholder: string;
        type: string;
        typeLocked: string;
        types: { particulier: string; plateforme: string };
        price: string;
        priceSuffixByCurrency: { eur: string; usd: string; fcfa: string };
        currency: string;
        currencies: { EUR: string; USD: string; FCFA: string };
        period: string;
        periodMonthly: string;
        periodAnnual: string;
        options: string;
        active: string;
        recommended: string;
        limitsTitle: string;
        limitsHint: string;
        limits: {
          objects: string;
          parameters: string;
          devices: string;
          retention: string;
          alerts: string;
          api: string;
        };
        unlimitedToggle: string;
        unlimitedPlaceholder: string;
        limitExample: string;
        features: string;
        featuresHint: string;
        featurePlaceholder: string;
        noFeatures: string;
        addFeature: string;
        removeFeatureAria: (name: string) => string;
        cancel: string;
        errors: { name: string; description: string; price: string; global: string };
        saving: string;
        update: string;
        create: string;
      };
    };
  };
  plateforme: {
    webhook: {
      deliveryFailures: string;
      deliveryFailuresDesc: (count: number, retries: number, emailSent: boolean) => string;
      configTitle: string;
      configDesc: (retries: number) => string;
      url: string;
      urlPlaceholder: string;
      active: string;
      activeHint: string;
      maxRetries: string;
      emailAlert: string;
      emailAlertHint: string;
      save: string;
      sendTest: string;
      saved: string;
      historyTitle: string;
      columns: { date: string; status: string; attempt: string; http: string; error: string };
      status: { succes: string; echec: string; retry: string };
    };
    apiKeys: {
      generate: string;
      generatedTitle: string;
      generatedDesc: string;
      copyAria: string;
      close: string;
      createdOn: (date: string) => string;
      status: { active: string; revoked: string };
      revokeAria: string;
      revokeTitle: string;
      revokeDesc: (name: string) => string;
      revokeConfirm: string;
      dialogTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      cancel: string;
      generateAction: string;
    };
    templates: {
      summary: (count: number) => string;
      empty: string;
      create: string;
      parameters: (count: number) => string;
      requiredShort: string;
      edit: string;
      delete: string;
      deleteConfirm: string;
      b2bIntegrationTitle: string;
      b2bIntegrationDescription: string;
      b2bIntegrationDocLink: string;
      mobileMapping: {
        cardLabel: string;
        title: string;
        hint: string;
        empty: string;
        catalogueTitle: string;
        fictifsTitle: string;
        catalogueShort: (capteurId: string) => string;
        fictifShort: string;
      };
      form: {
        editTitle: string;
        createTitle: string;
        name: string;
        description: string;
        parameters: string;
        addParameter: string;
        paramName: string;
        types: { numeric: string; geospatial: string; string: string };
        required: string;
        removeParameter: string;
        cancel: string;
        save: string;
        create: string;
        mobileSensorId: string;
        mobileSensorIdHint: string;
        mobileSensorAuto: string;
        unitPlaceholder: string;
        allowedValuesLabel: string;
        allowedValuesHint: string;
        allowedValuesPlaceholder: string;
      };
    };
  };
  help: Record<
    string,
    { links: { label: string; href: string }[] }
  >;
}

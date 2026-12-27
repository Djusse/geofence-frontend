import type { AppContent } from "./types";

export const appEn: AppContent = {
  common: {
    accessDeniedSuperAdmin: "Access restricted to SuperAdmins.",
    accessDeniedPlatformAdmin: "Access restricted to platform administrators.",
    previous: "Previous",
    next: "Next",
    never: "Never",
  },
  routes: {
    "/dashboard": "Dashboard",
    "/objects": "Objects",
    "/alerts": "Alerts",
    "/rapports": "Export & reports",
    "/abonnement": "Subscription",
    "/profil": "Profile",
    "/templates": "Templates",
    "/cles-api": "API keys",
    "/webhook": "Webhook",
    "/statistiques": "Statistics",
    "/plateformes": "Platforms",
    "/particuliers": "Individuals",
    "/abonnements": "Subscriptions",
    "/capteurs": "Sensors",
    "/chiffre-affaires": "Revenue",
    "/parametres": "Settings",
  },
  breadcrumbSegments: {
    dashboard: "Dashboard",
    objects: "Objects",
    objets: "Objects",
    alerts: "Alerts",
    alertes: "Alerts",
    abonnement: "Subscription",
    profil: "Profile",
    parametres: "Settings",
    templates: "Templates",
    "cles-api": "API keys",
    webhook: "Webhook",
    statistiques: "Statistics",
    plateformes: "Platforms",
    particuliers: "Individuals",
    abonnements: "Subscriptions",
    capteurs: "Sensors",
    "chiffre-affaires": "Revenue",
    rapports: "Export & reports",
    nouveau: "New",
    new: "New",
    modifier: "Edit",
  },
  chrome: {
    openMenu: "Open menu",
    closeMenu: "Close menu",
    collapseMenu: "Collapse menu",
    expandMenu: "Expand menu",
    mainNav: "Main navigation",
    sidebar: "Sidebar",
    breadcrumb: "Breadcrumb",
    home: "Home",
    userMenu: "User menu",
    objectsUsed: (used, limit) => `${used} of ${limit} objects used`,
    notifications: (count) =>
      count === 1 ? "1 unread notification" : `${count} unread notifications`,
    notificationsEmpty: "Notifications",
    profile: "My profile",
    settings: "Settings",
    logout: "Log out",
    help: "Help",
    contextualHelp: "Contextual help",
    appName: "Yowfencer",
    userPlaceholder: "User",
    logoHome: "Yowfencer — Home",
  },
  dashboard: {
    greeting: (name) => (name ? `Hello, ${name} ` : "Hello "),
    subtitleParticulier: "My dashboard",
    subtitlePlateforme: "Platform overview",
    stats: {
      myObjects: "My objects",
      unread: "Unread",
      activeObjects: "Active objects",
      inactiveObjects: "Inactive objects",
      monitoredObjects: "Monitored objects",
      measurementsToday: "Measurements today",
      alertsToday: "Alerts today",
      activeDevices: "Active devices",
      inactiveDevices: "Inactive devices",
      activePlatforms: "Active platforms",
      activeIndividuals: "Active individuals",
      suspendedAccounts: "Suspended accounts",
      platformAlerts: "Platform alerts",
    },
    superadminActivity: {
      newPlatform: "new platform",
      newIndividual: "new individual",
      systemAlerts: (open) => `System alerts (${open} open)`,
      defaultPassword: {
        message: "You are still using the default password. Change it to protect the administration.",
        action: "Change password",
      },
    },
    charts: {
      alertFrequency7d: "Alert frequency — 7 days",
      empty: "No data",
      total: "Total",
      series: {
        critical: "Critical",
        warning: "Warning",
        info: "Info",
      },
    },
    quickObjects: {
      title: "My objects",
      viewAll: "View all",
      empty: "No objects yet.",
      create: "Create an object",
    },
    activity: {
      title: "Recent activity",
      empty: "No recent activity.",
      platformTitle: "Platform activity",
      timelineAria: "Activity timeline",
    },
    inactiveDevices: {
      title: (count) => `Inactive devices (${count})`,
      object: "Object",
      user: "User",
      lastMeasurement: "Last measurement",
      inactivity: "Inactivity",
      never: "Never",
      hours: (count) => `${count} h`,
      days: (count) => `${count} d`,
      empty: "No inactive devices.",
    },
    recentRegistrations: {
      title: "Recent sign-ups",
      type: "Type",
      typePlatform: "Platform",
      typeIndividual: "Individual",
      name: "Name",
      email: "Email",
      plan: "Plan",
      date: "Date",
      platform: "Platforms",
      individual: "Individuals",
      empty: "No recent sign-ups.",
    },
    shortcuts: {
      templates: "Templates",
      apiKeys: "API keys",
      webhook: "Webhook",
      statistics: "Statistics",
      platforms: "Platforms",
      individuals: "Individuals",
      subscriptions: "Plans",
      settings: "Settings",
    },
  },
  pages: {
    objectsCreate: {
      title: "Create an object",
      limitReached: "You have reached your subscription limit.",
      backToList: "Back to list",
    },
    subscription: {
      title: "My subscription",
      description: "Manage your plan, view usage and change your subscription.",
    },
    reports: {
      title: "Export & reports",
      descriptionParticulier:
        "Export your measurements and generate personal reports.",
      descriptionPlateforme:
        "Generate aggregated activity reports for your platform.",
      descriptionSuperadmin: "Export data and generate platform-wide reports.",
      tabExport: "Data export",
      tabReports: "Reports",
      tabScheduled: "Scheduled reports",
      superadminExportHint:
        "As SuperAdmin, use the Reports tab with Platform scope for aggregated exports. Raw per-object export is available to users and platforms.",
    },
    statistics: {
      titleGlobal: "Global statistics",
      titlePlateforme: "Platform statistics",
      descriptionGlobal:
        "Analytics and trends across the entire Yowfencer platform.",
      descriptionPlateforme: "Activity and usage within your platform.",
      accessDenied: "Detailed statistics are reserved for administrators.",
    },
    templates: {
      title: "Object templates",
      description: "Define standardized object types for your platform users.",
    },
    apiKeys: {
      title: "Platform API keys",
      description: "Generate and manage API access keys for your integrations.",
    },
    webhook: {
      title: "Webhook",
      description:
        "Configure alert delivery via webhook with retries and failure notifications.",
    },
    platforms: {
      title: "Platforms",
      description:
        "Manage platform accounts: suspension, reactivation, and overview.",
    },
    individuals: {
      title: "Individuals",
      description: "Manage individual user accounts on the platform.",
    },
    subscriptionPlans: {
      title: "Subscription plans",
      description: "Create, edit, and manage plans offered on the platform.",
    },
    revenue: {
      title: "Revenue",
      description:
        "Recurring revenue from platform and individual subscriptions.",
    },
    settings: {
      title: "Platform settings",
      description: "System configuration, notifications, and retention policy.",
      form: {
        thresholds: {
          title: "Global alert thresholds",
          description:
            "Trigger a system alert when these values are exceeded across the entire platform.",
          alertsPerDay: "Alerts / day (global)",
          measuresPerMinute: "Measurements / minute (global)",
        },
        maintenance: {
          title: "Maintenance mode",
          description:
            "When enabled, users see the maintenance message and cannot sign in.",
          enabled: "Maintenance enabled",
          disabled: "Maintenance disabled",
          messageFr: "Message (French)",
          messageEn: "Message (English)",
        },
        notifications: {
          title: "System notifications",
          description: "Recipients for technical alerts and automated reports.",
          systemEmail: "System alert email",
          dailyReport: "Send an automatic daily report",
          dailyReportRecipient: "Report recipient",
        },
        retention: {
          title: "Retention policy",
          description:
            "Indicative duration: no automatic deletion is performed yet.",
          measurements: "Measurement data (days)",
          logs: "System logs (days)",
        },
        saved: "Settings saved",
        saving: "Saving…",
        save: "Save",
        errors: {
          invalidEmail: "Invalid email address.",
          positiveInteger: "A positive integer is required.",
        },
      },
    },
  },
  status: {
    object: { active: "Active", warning: "Alert", inactive: "Inactive" },
    subscription: {
      actif: "Active",
      suspendu: "Suspended",
      annule: "Cancelled",
    },
    alertSeverity: { critical: "Critical", warning: "Warning", info: "Info" },
  },
  objects: {
    title: "My objects",
    create: "Create object",
    searchPlaceholder: "Search objects…",
    resetFilters: "Reset",
    filters: {
      all: "All",
      active: "Active",
      alerts: "Alerts",
      inactive: "Inactive",
    },
    empty: {
      title: "No objects found",
      filtered: "No objects match your filters.",
      cta: "Start by creating your first monitored object.",
    },
    viewGrid: "Grid view",
    viewList: "List view",
    edit: "Edit",
    delete: "Delete",
    notFound: "Object not found",
    notFoundDetail: "This object does not exist or has been deleted.",
    setupSuccess: "Your object is configured and ready to receive data!",
    actions: "Actions",
    backToList: "Back to objects",
    stats: {
      monitored: (count) =>
        `${count} monitored object${count !== 1 ? "s" : ""}`,
      active: (count) => `${count} active`,
      inAlert: (count) => `${count} in alert`,
      inactive: (count) => `${count} inactive`,
    },
    table: {
      name: "Name",
      type: "Type",
      status: "Status",
      lastMeasurement: "Last measurement",
    },
    editObject: (name) => `Edit ${name}`,
    form: {
      editTitle: "Edit object",
      createTitle: "Create new object",
      editDesc: "Update this object's basic information.",
      createDesc:
        "Set the name, type, and description of the object to monitor.",
      nameLabel: "Name",
      namePlaceholder: "E.g. Delivery truck B-480",
      typeLabel: "Type",
      typeCustomPlaceholder: "Enter a custom type…",
      descriptionLabel: "Description",
      descriptionPlaceholder: "Briefly describe the object to monitor…",
      industryTypes: {
        agriculture: "Agriculture",
        construction: "Construction",
        energy: "Energy",
        environment: "Environment",
        industry: "Industry",
        logistics: "Logistics & Transport",
        health: "Healthcare",
        security: "Security",
        smartCity: "Smart City",
        technology: "Technology",
        other: "Other",
      },
      errors: {
        nameRequired: "Object name is required.",
        nameMax: "Name must not exceed 100 characters.",
        typeCustomRequired: "Please enter a custom type.",
      },
      saving: "Saving…",
      creating: "Creating…",
      save: "Save",
      create: "Create object",
    },
    detail: {
      tabs: {
        overview: "Overview",
        parameters: "Parameters",
        device: "Device",
        history: "History",
        alerts: "Alerts",
      },
      params: {
        addParameter: "Add parameter",
      },
      alerts: {
        emptyTitle: "No alerts",
        emptyDesc: "No alert events have been recorded for this object.",
      },
    },
    measurementHistory: {
      title: "Measurement history",
      description: "Filter by period and parameter.",
      emptyTitle: "Measurement history",
      emptyDesc:
        "Configure at least one parameter to view this object's measurement history.",
      parameterPlaceholder: "Parameter",
      min: "Min",
      max: "Max",
      avg: "Avg.",
      points: (count) => `${count} points`,
      timestamp: "Timestamp",
      value: "Value",
      status: "Status",
      compliant: "Compliant",
      thresholdCritical: "Critical",
      thresholdWarning: "Warning",
      loading: "Loading history...",
      noData: "No measurements in this period.",
      loadError: "Unable to load measurement history.",
      periods: {
        "1h": "1 h",
        "24h": "24 h",
        "7j": "7 d",
        "30j": "30 d",
      },
    },
    deleteDialog: {
      title: "Delete object",
      description: (name) =>
        `This action is irreversible. The object "${name}", all its parameters, measurements, and associated alerts will be permanently deleted.`,
      confirmHint: "To confirm, type the object name below:",
      confirmAria: "Object name for confirmation",
      deleting: "Deleting…",
      deleteForever: "Delete permanently",
    },
    photos: {
      title: "Photos",
      emptyHint: "Add one or more images from your device.",
      count: (count) => `${count} photo${count !== 1 ? "s" : ""}`,
      add: "Add photos",
      uploadFailed: "Upload failed",
      deleteFailed: "Delete failed",
      deleteAria: "Delete this photo",
      alt: "Object photo",
      dropHint: "Click to choose images (JPG, PNG, WebP, GIF — max 5 MB)",
    },
    parameters: {
      types: { numeric: "Numeric", geospatial: "Geospatial", string: "String" },
      dialog: {
        simulatedBadge: "Simulated",
        simulatedHint:
          "Values will be simulated: send them from the mobile app or through the API.",
      },
    },
  },
  devices: {
    notFound: {
      title: "Device not found",
      description:
        "The device linked to this object could not be loaded. Reload the page or contact support.",
    },
    apiKey: {
      title: "API key",
      description:
        "Use this key to authenticate measurement submissions from your sensor. Never share it publicly.",
      hide: "Hide key",
      show: "Show key",
      copy: "Copy key",
      regenerate: "Regenerate key",
    },
    regenerateDialog: {
      title: "Regenerate API key?",
      description:
        "The old key will be invalidated immediately. All devices using the old key will stop sending measurements until their configuration is updated.",
      regenerating: "Regenerating…",
      regenerate: "Regenerate",
    },
    endpoint: {
      title: "Measurement URL",
      description: "Send measurements via HTTP POST to this URL.",
      copyUrl: "Copy URL",
    },
    status: { online: "Online", offline: "Offline", seen: "Seen" },
    relative: {
      never: "Never",
      justNow: "Just now",
      minutesAgo: (n) => `${n} min ago`,
      hoursAgo: (n) => `${n} h ago`,
      daysAgo: (n) => `${n} d ago`,
    },
    inactiveAlert: {
      title: "Inactive device",
      noMeasurement: "no measurements received",
      durationMinutes: (n) => `${n} minute${n !== 1 ? "s" : ""}`,
      durationHours: (n) => `${n} hour${n !== 1 ? "s" : ""}`,
      description: (deviceName, duration) =>
        `Device ${deviceName} has not sent a measurement for ${duration}. Check connectivity, API key, and sensor power.`,
    },
    integration: {
      title: "Integration examples",
    },
    advanced: {
      title: "Advanced",
      description:
        "API key, measurement URL and integration examples. These are for wiring a device or a script into the platform; they are not needed to pair a phone.",
    },
    mobileQr: {
      title: "Mobile setup",
      description:
        "Scan this QR code with the Yowfencer mobile app to pre-fill the sending link and parameters.",
      instructions: [
        "Open the Yowfencer app on your phone",
        "Tap \"Scan the QR code\" and point at this code",
        "Wait for the confirmation on the phone",
      ],
      qrAriaLabel: "Yowfencer mobile setup QR code",
      catalogueTitle: "Configured native sensors",
      catalogueEmpty: "No parameter matches a native mobile sensor.",
      fictifsTitle: "Fictive sensors that will be created",
      fictifsEmpty: "No fictive sensor required.",
      securityTitle: "API key included",
      securityDescription:
        "This QR code contains your API key. Only share it with your phone. Regenerate the key if exposed, then scan again.",
      localhostTitle: "Local network (LAN) testing",
      localhostDescription:
        "The dashboard runs on your PC — a phone cannot reach localhost. Set the ingestion base URL reachable from the device (LAN IP of the API host, e.g. http://192.168.x.x:8080/v1/mesures). This base is embedded in the QR instead of localhost.",
      qrTooLargeTitle: "QR too large to be scanned",
      qrTooLargeDescription: (observedBytes, maxBytes) =>
        `The content is ${observedBytes} bytes while the limit is ${maxBytes} bytes. A phone could not read this QR code.`,
      qrTooLargeHint:
        "Reduce the number of active parameters on this object. No partial QR is generated: you would lose parameters and the imposed interval.",
      qrCompactNotice:
        "This QR uses a compact form of the payload: it is denser, so enlarge it or scan it from closer. Every parameter and the imposed interval are still preserved.",
      regenerateHint: "After regenerating the API key, scan the QR code again.",
      downloadPng: "Download QR (PNG)",
      imposedIntervalLabel: "Imposed send interval",
      imposedIntervalHint:
        "Set on the device. The QR carries it as-is and the mobile app cannot change it.",
      imposedIntervalAriaLabel: "Imposed send interval, in seconds",
      securityDescriptionToken:
        "This QR code contains neither your API key nor your parameters: only a time-limited link. Anyone scanning it while valid can still obtain the configuration, so only share it with your phone.",
      tokenFallbackNotice:
        "Pairing token unavailable: a fallback QR was generated locally with the complete configuration. It does contain the API key — do not share it.",
      tokenLoading: "Generating the pairing QR code…",
      tokenErrorTitle: "Could not generate the pairing QR code",
      tokenErrorDescription: (message) =>
        `The server could not issue the configuration token: ${message}`,
      tokenRetry: "Try again",
      tokenRegenerate: "Generate a new QR code",
      tokenExpiresAt: (date) => `QR code valid until ${date}`,
      tokenExpiresHint:
        "After that delay the QR code must be regenerated. Neither the API key nor the parameters are ever encoded in the image.",
      tokenLinkLabel: "Link encoded in the QR code",
      tokenPayloadHint:
        "The app downloads the complete configuration from this link: no parameter and no interval can be lost, even with many sensors.",
      previewUnavailable: "Preview unavailable",
      devBaseUrlLabel: "Measurement URL for mobile (LAN)",
      devBaseUrlHint: "Base URL only (…/v1/mesures), without object ID or API key.",
      devBaseUrlApply: "Apply",
      catalogLabels: {
        gps_position: "GPS position",
        gps_vitesse: "Speed",
        gps_altitude: "Altitude",
        gps_cap: "Heading",
        accelerometre: "Acceleration",
        batterie: "Battery level",
        batterie_etat: "Charging state",
        reseau_type: "Network type",
      },
      platformAdminNoticeTitle: "Mobile setup (end user)",
      platformAdminNoticeSubtitle:
        "The setup QR is for the end user via your app, not for the platform admin.",
      platformAdminNoticeAlertTitle: "Integrate in your end-user app",
      platformAdminNoticeDescription:
        "After instantiation via POST /v1/instances, show the QR from the configurationMobile field in the API response so the end user can configure the Yowfencer mobile app.",
      platformAdminNoticePhaseHint:
        "This notice replaces the QR on the admin dashboard. Use configurationMobile from POST /v1/instances to show the QR in your end-user app.",
      platformAdminNoticeSupportHint:
        "Support access to an instance: use dispositif.lienEnvoi and parameter UUIDs, or configurationMobile JSON to regenerate a QR.",
      platformAdminNoticeDocLink: "API docs — instantiation and end-user QR",
    },
  },
  profile: {
    roles: {
      particulier: "Individual",
      plateformeAdmin: "Platform admin",
      superadmin: "Super administrator",
    },
    deletion: {
      deleteAccount: "Delete my account",
      dialogStep1Title: "Delete your account?",
      dialogStep1Desc:
        "This action is irreversible. You will lose access to all monitored objects, parameters, measurement history, and alerts. Data will be deleted within 30 days.",
      dialogStep2Title: "Confirm with your password",
      dialogStep2Desc:
        "Enter your password to confirm permanent account deletion.",
      confirmCheckbox:
        "I understand this action is permanent and cannot be undone.",
      back: "Back",
      passwordLabel: "Password",
      passwordRequired: "Password is required.",
      error: "Could not delete account.",
      deleteForever: "Delete permanently",
      deleting: "Deleting…",
      cancel: "Cancel",
      continue: "Continue",
    },
  },
  alerts: {
    center: "Alert center",
    unread: (count) => `${count} unread`,
    markAllRead: "Mark all as read",
    resetFilters: "Reset filters",
    searchPlaceholder: "Search alerts…",
    emptyFiltered: "No alerts found.",
    loading: "Loading alerts…",
    loadError: "Unable to load alerts.",
    filters: {
      severity: "Severity",
      type: "Type",
      status: "Status",
      period: "Period",
      object: "Object",
      all: "All",
      unread: "Unread",
      read: "Read",
      today: "Today",
      last7d: "Last 7 days",
      last30d: "Last 30 days",
    },
    chartTitle: "Alert frequency — last 7 days",
    total: (count) => `${count} alert${count !== 1 ? "s" : ""}`,
    multiSelect: "Multi-select",
    cancelMultiSelect: "Cancel selection",
    selected: (count) => `${count} selected`,
    selectAllPage: "Select all (page)",
    markReadBulk: "Mark as read",
    delete: "Delete",
    filterResults: (filtered, total) =>
      `${filtered} result${filtered !== 1 ? "s" : ""} of ${total}`,
    allSeverities: "All severities",
    allTypes: "All types",
    allObjects: "All objects",
    allPeriod: "All time",
    types: {
      threshold: "Threshold",
      zone: "Zone",
      value: "Value",
      device: "Device",
    },
    pagination: (page, total) => `Page ${page} / ${total}`,
    card: {
      selectAria: "Select alert",
      unreadAria: "Unread",
      resolved: "Resolved",
      markRead: "Mark as read",
      delete: "Delete",
    },
    detailModal: {
      title: "Alert details",
      description: "Full information about the triggered event.",
      object: "Object",
      objectId: "Object ID",
      parameterId: "Parameter ID",
      triggeredAt: "Triggered at",
      resolvedAt: "Resolved at",
      rawData: "Raw data",
      read: "Read",
      unread: "Unread",
      types: {
        threshold: "Threshold exceeded",
        zone: "Zone violation",
        value: "Triggering value",
        device: "Inactive device",
      },
    },
  },
  subscription: {
    loading: "Loading subscription…",
    currentPlan: "Current plan",
    usage: "Usage",
    currentPeriod: (start, end) => `Current period: ${start} → ${end}`,
    usageWidgets: {
      objects: "Objects",
      parameters: "Parameters",
      devices: "Devices",
      alertsToday: "Alerts today",
      apiCalls: "API calls",
    },
    usageWidget: {
      percentUsedAria: (pct) => `${pct}% used`,
      progressAria: (title, pct) => `${title}: ${pct}% used`,
      warningNearLimit: "You are approaching your limit.",
      criticalNearLimit:
        "Limit almost reached — consider upgrading your subscription.",
    },
    unlimitedAlerts: "Unlimited alerts",
    maxAlertsPerDay: (n) => `${n} alerts / day`,
    limitExceeded: (used, max) =>
      `You have exceeded your plan limit (${used}/${max} objects). Some actions are blocked until you upgrade.`,
    limits: {
      free: "Free",
      perMonth: "/month",
    },
    planComparison: {
      title: "Change plan",
      recommended: "Recommended",
      current: "Current plan",
      upgradeTo: (plan) => `Upgrade to ${plan}`,
      choose: (plan) => `Choose ${plan}`,
      updating: "Updating…",
      maxPlanReached: "Maximum plan reached",
      switchToFree: "Switch to free",
      unlimitedObjects: "Unlimited objects",
      maxObjects: (n) => `${n} objects max`,
      unlimitedParams: "Unlimited parameters",
      maxParams: (n) => `${n} parameters / object`,
      unlimitedHistory: "Unlimited history",
      historyDays: (n) => `${n}-day history`,
    },
    banner: {
      limitReached: "Subscription limit reached",
      viewPlans: "View plans",
    },
  },
  reports: {
    export: {
      title: "Export measurements",
      description: (limit) =>
        `Download history as CSV or JSON. Limit: ${limit} rows per export.`,
      empty: "Create at least one monitored object to export measurements.",
      object: "Object",
      objectPlaceholder: "Choose an object",
      period: "Period",
      periods: {
        "24h": "Last 24 hours",
        "7d": "Last 7 days",
        "30d": "Last 30 days",
      },
      parameters: "Parameters",
      noParameters: "No parameters on this object.",
      paramTypes: { numeric: "num.", geospatial: "geo.", string: "txt." },
      format: "Format",
      sampling: "Sample if limit exceeded",
      limitTitle: "Export limit",
      download: "Download export",
      errors: {
        selectParameter: "Select at least one parameter.",
        exportFailed: "Export failed.",
      },
      success: (count, format) =>
        `${count} measurement(s) exported as ${format}.`,
      truncated: (exported, total, limit) =>
        `Export truncated to ${limit} rows out of ${total} available. Enable sampling to cover the full period.`,
      sampled: (exported, total, limit) =>
        `Sampled dataset: ${exported} rows exported out of ${total} (${limit} max).`,
    },
    generator: {
      title: "Generate a report",
      description:
        "Summary with statistics and charts for the selected period.",
      scope: "Scope",
      scopes: {
        objet: "My object",
        utilisateur: "My account",
        plateforme: "Entire platform",
        global: "Global view",
      },
      period: "Period",
      periods: { "7d": "7 days", "30d": "30 days", "90d": "90 days" },
      titleOptional: "Title (optional)",
      titlePlaceholder: "E.g. Monthly report — Greenhouses",
      includeStats: "Statistics",
      includeCharts: "Charts",
      includeAlerts: "Alerts",
      generate: "Generate report",
      exportJson: "Export as JSON",
      errors: {
        generateFailed: "Could not generate the report. Please try again.",
      },
    },
    preview: {
      generatedOn: (date) => `Generated on ${date}`,
      stats: {
        measurements: "Measurements",
        alerts: "Alerts",
        objects: "Objects",
        average: "Average",
      },
      alertBreakdown: "Alert breakdown",
    },
    scheduled: {
      description: "Automatically send exports by email.",
      schedule: "Schedule",
      empty: "No scheduled reports.",
      active: "Active",
      paused: "Paused",
      nextSend: (date) => `Next send: ${date}`,
      deleteConfirm: "Delete this scheduled report?",
      toggleAria: "Enable or disable",
      deleteAria: "Delete",
      dialogTitle: "New scheduled report",
      title: "Title",
      scope: "Scope",
      frequency: "Frequency",
      frequencies: {
        quotidien: "Daily",
        hebdomadaire: "Weekly",
        mensuel: "Monthly",
      },
      format: "Format",
      recipientEmail: "Recipient email",
      cancel: "Cancel",
      create: "Create",
      errors: {
        loadFailed: "Could not load scheduled reports.",
      },
    },
  },
  onboarding: {
    tour: {
      step: (current, total) => `Step ${current} / ${total}`,
      skipAria: "Skip tutorial",
      skip: "Skip",
      next: "Next",
      finish: "Finish",
    },
    banner: {
      title: "Discover Yowfencer",
      progress: (done, total) =>
        `${done} of ${total} steps completed — continue the tutorial to master the platform.`,
      resume: "Resume",
    },
    steps: {
      particulier: {
        dashboard: {
          title: "Dashboard",
          description:
            "View your KPIs, recent activity, and a quick overview of monitored objects.",
        },
        objects: {
          title: "Your objects",
          description:
            "Create and manage connected objects, configure parameters, and view history.",
        },
        alerts: {
          title: "Alert center",
          description:
            "View and filter alerts triggered by your monitoring rules.",
        },
        rapports: {
          title: "Export & reports",
          description:
            "Export your measurements as CSV/JSON and generate custom activity reports.",
        },
        subscription: {
          title: "Subscription",
          description:
            "Track usage against your plan limits and upgrade when needed.",
        },
        profil: {
          title: "My profile",
          description:
            "Manage your personal information, notification preferences, and interface language.",
        },
      },
      plateforme: {
        dashboard: {
          title: "Dashboard",
          description:
            "Platform overview: objects, alerts, and team activity at a glance.",
        },
        templates: {
          title: "Object templates",
          description:
            "Create standardized object models your teams can reuse at scale.",
        },
        "api-keys": {
          title: "API keys",
          description:
            "Generate and manage API keys to integrate Yowfencer with your systems.",
        },
        webhook: {
          title: "Webhook",
          description:
            "Configure an endpoint to receive alerts in real time in your system.",
        },
        stats: {
          title: "Statistics",
          description:
            "Track multi-user usage and analyze your platform performance.",
        },
        rapports: {
          title: "Export & reports",
          description:
            "Produce aggregated activity reports and schedule automatic sends.",
        },
        subscription: {
          title: "Subscription",
          description:
            "View your current plan, track usage, and switch plans if needed.",
        },
      },
      superadmin: {
        dashboard: {
          title: "Dashboard",
          description:
            "Global view of the Yowfencer ecosystem: platforms, individuals, and activity.",
        },
        plateformes: {
          title: "Platforms",
          description:
            "Manage client organizations, their limits, and access to the solution.",
        },
        particuliers: {
          title: "Individuals",
          description:
            "Manage individual accounts and track their activity across the service.",
        },
        abonnements: {
          title: "Subscription plans",
          description:
            "Create, edit, and activate the plans offered to platform users.",
        },
        "chiffre-affaires": {
          title: "Revenue",
          description:
            "Track MRR, ARR, and recurring revenue trends by plan and currency.",
        },
        stats: {
          title: "Statistics",
          description: "Analyze global platform metrics and usage trends.",
        },
        rapports: {
          title: "Export & reports",
          description:
            "Export data and generate reports across the entire platform.",
        },
        parametres: {
          title: "Settings",
          description:
            "Configure system thresholds, maintenance mode, and data retention policy.",
        },
      },
    },
  },
  platform: {
    statistics: {
      activePlatforms: "Active platforms",
      activeIndividuals: "Active individuals",
      monitoredObjects: "Monitored objects",
      measurementsToday: "Measurements today",
      alertsToday: "Alerts today",
      suspendedAccounts: "Suspended accounts",
      activeDevices: "Active devices",
      inactiveDevices: "Inactive devices",
      volume14d: "Measurement volume (last 14 days)",
      registrations14d: "New sign-ups (14 days)",
      measures7d: "Measurement volume (7 days)",
      alerts7d: "Alerts (7 days)",
      series: {
        platforms: "Platforms",
        individuals: "Individuals",
        volume: "Volume",
        alerts: "Alerts",
      },
      planDistribution: "Plan distribution",
    },
    accounts: {
      searchPlatforms: "Search a platform…",
      searchIndividuals: "Search an individual…",
      columns: {
        user: "User",
        platform: "Platform",
        users: "Users",
        plan: "Plan",
        status: "Status",
        objects: "Objects",
        actions: "Actions",
      },
      status: { active: "Active", suspended: "Suspended", inactive: "Disabled" },
      actions: { suspend: "Suspend", reactivate: "Reactivate",},
      suspension: {
        suspendTitle: "Suspend account",
        reactivateTitle: "Reactivate account",
        suspendDesc: (name) =>
          `Account "${name}" will be suspended. The user will no longer be able to sign in.`,
        reactivateDesc: (name) =>
          `Account "${name}" will be reactivated. The user will regain access to their space.`,
        reason: "Reason",
        reasonPlaceholder: "Suspension reason",
        cancel: "Cancel",
        confirmSuspend: "Suspend",
        confirmReactivate: "Reactivate",
      },
    },
    subscriptionPlans: {
      unlimited: "Unlimited",
      free: "Free",
      admin: {
        titleIndividuals: "Individual plans",
        titlePlatforms: "Platform plans",
        empty: (type) => `No ${type} plans.`,
        columns: {
          name: "Name",
          price: "Price",
          objects: "Objects",
          parameters: "Parameters",
          retention: "Retention",
          status: "Status",
          actions: "Actions",
        },
        status: { active: "Active", inactive: "Inactive" },
        delete: "Delete",
        saveError: "Could not save plan. Please try again.",
        create: "Create plan",
        newPlan: "New plan",
        cancel: "Cancel",
        recommended: "Recommended",
        toggleStatusError: "Could not update plan status.",
        deleteError: "Could not delete plan.",
        deleting: "Deleting…",
        deleteTitle: "Delete plan",
        deleteDescription: (name) =>
          `Are you sure you want to delete plan ${name}? This action cannot be undone. Existing subscriptions on this plan will not be affected immediately.`,
        perMonthSuffix: "/mo",
        retentionDays: (days) => `${days}d`,
        planCount: (count) => `(${count} plan${count !== 1 ? "s" : ""})`,
        editPlan: (name) => `Edit ${name}`,
        activatePlan: (name) => `Activate ${name}`,
        deactivatePlan: (name) => `Deactivate ${name}`,
        deletePlan: (name) => `Delete ${name}`,
      },
      form: {
        editTitle: "Edit plan",
        createTitle: "Create plan",
        editDesc: "Update plan details and limits.",
        createDesc: "Configure details and limits for the new plan.",
        sectionGeneral: "General information",
        name: "Plan name",
        namePlaceholder: "E.g. Standard, Business…",
        description: "Description",
        descriptionPlaceholder: "Briefly describe this plan…",
        type: "Plan type",
        typeLocked: "Plan type cannot be changed.",
        types: { particulier: "Individual", plateforme: "Platform" },
        price: "Monthly price",
        priceSuffixByCurrency: {
          eur: "€/mo",
          usd: "$/mo",
          fcfa: "FCFA/mo",
        },
        currency: "Currency",
        currencies: {
          EUR: "Euro (EUR)",
          USD: "US Dollar (USD)",
          FCFA: "CFA Franc (FCFA)",
        },
        period: "Billing period",
        periodMonthly: "Monthly",
        periodAnnual: "Annual",
        options: "Options",
        active: "Active plan",
        recommended: "Recommended",
        limitsTitle: "Limits",
        limitsHint: 'Enable "Unlimited" to remove a limit (value -1).',
        limits: {
          objects: "Max objects",
          parameters: "Parameters / object",
          devices: "Max devices",
          retention: "Retention (days)",
          alerts: "Alerts / day",
          api: "API calls / min",
        },
        unlimitedToggle: "Unlimited",
        unlimitedPlaceholder: "Unlimited",
        limitExample: "E.g. 10",
        features: "Included features",
        featuresHint: "These lines appear on the plan presentation card.",
        featurePlaceholder: "E.g. CSV/JSON export, Priority support…",
        noFeatures: "No features added.",
        addFeature: "Add",
        removeFeatureAria: (name) => `Remove "${name}"`,
        cancel: "Cancel",
        errors: {
          name: "Name is required.",
          description: "Description is required.",
          price: "Price must be a number ≥ 0.",
          global: "An error occurred. Please try again.",
        },
        saving: "Saving…",
        update: "Update",
        create: "Create plan",
      },
    },
  },
  plateforme: {
    webhook: {
      deliveryFailures: "Webhook delivery failures",
      deliveryFailuresDesc: (count, retries, emailSent) =>
        `${count} delivery failure(s) after ${retries} attempt(s).${
          emailSent
            ? " An alert email was sent to the platform administrator."
            : ""
        }`,
      configTitle: "Webhook configuration",
      configDesc: (retries) =>
        `Your platform alerts will be sent as JSON POST to this URL. Retry policy: ${retries} attempt(s) before email notification.`,
      url: "Webhook URL",
      urlPlaceholder: "https://...",
      active: "Webhook active",
      activeHint: "Disable to pause deliveries",
      maxRetries: "Max attempts before failure",
      emailAlert: "Email alert after failure",
      emailAlertHint: "Notify platform admin after retries are exhausted",
      save: "Save",
      sendTest: "Send test",
      saved: "Configuration saved.",
      historyTitle: "Delivery history",
      columns: {
        date: "Date",
        status: "Status",
        attempt: "Attempt",
        http: "HTTP",
        error: "Error",
      },
      status: { succes: "Success", echec: "Failed", retry: "Retrying" },
    },
    apiKeys: {
      generate: "Generate key",
      generatedTitle: "Key generated — copy it now",
      generatedDesc: "This key will not be shown in full again after closing.",
      copyAria: "Copy",
      close: "Close",
      createdOn: (date) => `Created on ${date}`,
      status: { active: "Active", revoked: "Revoked" },
      revokeAria: "Revoke",
      revokeTitle: "Revoke this key?",
      revokeDesc: (name) =>
        `Key "${name}" will be invalidated immediately. Integrations using it will stop working.`,
      revokeConfirm: "Revoke",
      dialogTitle: "New platform API key",
      nameLabel: "Key name",
      namePlaceholder: "E.g. ERP integration",
      cancel: "Cancel",
      generateAction: "Generate",
    },
    templates: {
      summary: (count) =>
        `${count} template${count !== 1 ? "s" : ""} — standardized object types for your users.`,
      empty: "No templates. Create a model to standardize your objects.",
      create: "New template",
      parameters: (count) => `${count} parameter(s)`,
      requiredShort: "req.",
      edit: "Edit",
      delete: "Delete",
      deleteConfirm:
        "Delete this template? Existing objects will not be affected.",
      b2bIntegrationTitle: "B2B integration",
      b2bIntegrationDescription:
        "To create objects from your templates, call POST /v1/instances with the template UUID and your platform API key. Pass typeAppareil (mobile_app or hardware_sensor) and transmissionIntervalSeconds based on your hardware. For a physical device, also pass cleActivation (key printed on the device label). After instantiation, call PATCH /v1/objets/{id}/appareil to change the type or the transmission interval.",
      b2bIntegrationDocLink: "View API documentation",
      mobileMapping: {
        cardLabel: "Probable mobile mapping",
        title: "Mobile mapping preview",
        hint: "Indicative — based on template names and hints. The actual QR comes from configurationMobile after POST /v1/instances.",
        empty: "Add named parameters to see the probable mobile mapping.",
        catalogueTitle: "Catalog sensors",
        fictifsTitle: "Fictive sensors",
        catalogueShort: (capteurId) => `catalog (${capteurId})`,
        fictifShort: "fictive sensor",
      },
      form: {
        editTitle: "Edit template",
        createTitle: "New template",
        name: "Name",
        description: "Description",
        parameters: "Parameters",
        addParameter: "Add parameter",
        paramName: "Name",
        types: {
          numeric: "Numeric",
          geospatial: "Geospatial",
          string: "String",
        },
        required: "Required",
        removeParameter: "Remove parameter",
        cancel: "Cancel",
        save: "Save",
        create: "Create",
        mobileSensorId: "Mobile sensor (optional)",
        mobileSensorIdHint:
          "Force mapping to a native sensor. Leave empty for automatic name matching.",
        mobileSensorAuto: "Automatic (name alias)",
        unitPlaceholder: "Unit (e.g. °C, km/h)",
        allowedValuesLabel: "Suggested CHAINE values (optional)",
        allowedValuesHint:
          "Comma-separated. Propagated as hints at instantiation; integrators may override.",
        allowedValuesPlaceholder: "ON, OFF, FAULT",
      },
    },
  },
  help: {
    "/dashboard": {
      links: [
        { label: "Getting started", href: "/dashboard" },
        { label: "Create an object", href: "/objects" },
      ],
    },
    "/objects": {
      links: [
        { label: "Configure a parameter", href: "/objects" },
        { label: "Connect a device", href: "/objects" },
      ],
    },
    "/alerts": {
      links: [
        { label: "Filter alerts", href: "/alerts" },
        { label: "Email notifications", href: "/profil" },
      ],
    },
    default: {
      links: [
        { label: "Documentation", href: "/documentation-api" },
        { label: "Support", href: "/" },
      ],
    },
  },
};

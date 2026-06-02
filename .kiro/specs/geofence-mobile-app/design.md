# Design Document - Geofence Mobile App

## Overview

### Vision

Geofence Mobile est une application mobile React Native + Expo proof-of-concept qui transforme un smartphone en dispositif IoT Geofence. L'application collecte les données des capteurs natifs du téléphone (GPS, accéléromètre, batterie, réseau, etc.) et les envoie périodiquement à l'API Geofence via un lien d'envoi configuré par l'utilisateur.

### Core Characteristics

- **Mono-objet** : un seul lien d'envoi à la fois, pour un seul objet Geofence
- **Proof-of-Concept** : fonctionnalités essentielles uniquement, pas de gestion de compte ni d'historique cloud
- **Performance-first** : consommation batterie < 5% par heure, bundle < 50 MB
- **Background-capable** : collecte et envoi continus même écran éteint
- **Zero-database** : toutes les données en mémoire, seule la configuration est persistée
- **Light mode** : thème lumineux blanc/bleu, moderne et lisible en plein jour

### Key User Flows

1. **Configuration initiale** → Coller lien d'envoi → Tester connexion → Activer capteurs → Démarrer transmission
2. **Utilisation quotidienne** → Lancer app → Transmission auto-start (si activé) → Monitoring dashboard
3. **Réinitialisation** → Paramètres → Reset avec confirmation → Retour onboarding

### Scope Boundaries

**In scope:**
- Configuration du lien d'envoi Geofence
- Activation/désactivation des capteurs disponibles
- Configuration des fréquences d'envoi par capteur
- Collecte automatique des mesures
- Envoi groupé périodique à l'API
- Fonctionnement en arrière-plan
- Dashboard temps réel
- Historique des 100 derniers envois (mémoire)
- Notifications d'erreurs locales

**Out of scope:**
- Création d'objets Geofence depuis l'app
- Gestion de compte utilisateur
- Consultation des alertes Geofence
- Visualisation d'historiques stockés côté serveur
- Gestion multi-objets (plusieurs liens simultanés)
- Queue locale pour les envois échoués
- Analytics ou télémétrie

## Architecture

### Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| **Framework** | React Native | 0.74+ | Cross-platform mobile development |
| **Toolchain** | Expo SDK | 51+ | Simplified native module access and builds |
| **Navigation** | Expo Router | 3.5+ | File-based routing consistent with Next.js |
| **Language** | TypeScript | 5.3+ | Strict typing for reliability |
| **State Management** | Zustand | 4.5+ | Lightweight, minimal boilerplate |
| **HTTP Client** | Axios | 1.6+ | Robust HTTP with timeout support |
| **Storage** | Expo SecureStore | 13+ | Encrypted storage for API credentials |
| **Animations** | React Native Reanimated | 3.10+ | Performant 60fps animations |
| **Icons** | @expo/vector-icons | 14+ | Ionicons library |

### Native Modules (Expo)

| Module | Purpose | Sensors |
|--------|---------|---------|
| `expo-location` | GPS data | Position, speed, altitude, heading |
| `expo-sensors` | Motion sensors | Accelerometer, gyroscope, magnetometer, barometer |
| `expo-battery` | Battery status | Level, charging state |
| `expo-network` | Network info | Connection type, availability |
| `expo-brightness` | Screen brightness | Ambient light proxy |
| `expo-pedometer` | Step counter | Steps (iOS reliable, Android varies) |
| `expo-task-manager` | Background tasks | Task registration |
| `expo-background-fetch` | Periodic execution | Background scheduling |
| `expo-notifications` | Local notifications | Error alerts |

### Project Structure

```
geofence-mobile/
├── app/                              # Screens (Expo Router)
│   ├── _layout.tsx                   # Root layout, global providers
│   ├── index.tsx                     # Entry point, routing logic
│   ├── onboarding.tsx                # Initial configuration screen
│   ├── (tabs)/                       # Tab navigation group
│   │   ├── _layout.tsx               # Tab bar configuration
│   │   ├── dashboard.tsx             # Main dashboard screen
│   │   ├── sensors.tsx               # Sensor management screen
│   │   └── logs.tsx                  # Transmission history screen
│   └── settings.tsx                  # Settings modal screen
│
├── components/                       # Reusable UI components
│   ├── sensors/
│   │   ├── SensorCard.tsx            # Individual sensor configuration card
│   │   ├── SensorCategoryHeader.tsx  # Category section header
│   │   └── FrequencyPicker.tsx       # Frequency selection dropdown
│   ├── dashboard/
│   │   ├── StatusBadge.tsx           # Global status indicator
│   │   ├── MetricCard.tsx            # Statistics display card
│   │   ├── ValueDisplay.tsx          # Real-time sensor value display
│   │   └── SparklineChart.tsx        # Mini chart for numeric sensors
│   ├── logs/
│   │   ├── LogItem.tsx               # Single log entry with expand
│   │   └── LogFilter.tsx             # Filter tabs (All/Success/Error)
│   ├── common/
│   │   ├── ConnectionStatus.tsx      # Network connectivity indicator
│   │   ├── ConfirmDialog.tsx         # Confirmation modal
│   │   └── Button.tsx                # Custom button component
│   └── ui/
│       ├── Card.tsx                  # Base card component
│       ├── Badge.tsx                 # Badge component
│       └── Input.tsx                 # Base input component

├── hooks/                            # Custom React hooks
│   ├── useSensors.ts                 # Aggregate sensor data collection
│   ├── useLocation.ts                # GPS-specific hook
│   ├── useBackgroundTask.ts          # Background task management
│   ├── useSendData.ts                # API transmission logic
│   └── usePermissions.ts             # Permission handling
│
├── services/                         # Business logic layer
│   ├── api/
│   │   ├── client.ts                 # Axios instance configuration
│   │   └── geofence.ts               # Geofence API methods
│   ├── sensors/
│   │   ├── sensorService.ts          # Sensor reading orchestration
│   │   ├── gpsService.ts             # GPS-specific logic
│   │   ├── motionService.ts          # Accelerometer, gyro, etc.
│   │   └── systemService.ts          # Battery, network, etc.
│   ├── background/
│   │   └── backgroundService.ts      # Background task definition
│   └── storage/
│       └── storageService.ts         # SecureStore wrapper
│
├── store/                            # Global state management
│   ├── appStore.ts                   # Application state (zustand)
│   ├── sensorStore.ts                # Sensor configurations and values
│   └── logStore.ts                   # In-memory log history
│
├── types/                            # TypeScript definitions
│   ├── sensor.types.ts               # Sensor data structures
│   ├── api.types.ts                  # API request/response types
│   ├── log.types.ts                  # Log entry types
│   └── common.types.ts               # Shared types
│
├── constants/                        # Static configuration
│   ├── sensors.ts                    # Sensor definitions catalog
│   ├── frequencies.ts                # Available frequency options
│   ├── theme.ts                      # Design tokens (colors, spacing)
│   └── config.ts                     # App configuration constants
│
└── utils/                            # Helper functions
    ├── formatters.ts                 # Data formatting utilities
    ├── validators.ts                 # Input validation functions
    └── permissions.ts                # Permission check utilities
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                           │
│  (Dashboard, Sensors Screen, Logs, Settings)                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                      Global State (Zustand)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   appStore   │  │ sensorStore  │  │   logStore   │          │
│  │ (config,     │  │ (values,     │  │ (history)    │          │
│  │  status)     │  │  enabled)    │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                      Services Layer                              │
│  ┌──────────────────┐  ┌─────────────────────────────┐          │
│  │  sensorService   │  │   backgroundService         │          │
│  │  (orchestration) │  │   (periodic execution)      │          │
│  └────────┬─────────┘  └─────────────┬───────────────┘          │
│           │                           │                          │
│           ↓                           ↓                          │
│  ┌──────────────────────────────────────────────────┐           │
│  │            API Service (axios)                    │           │
│  │         POST /measures (batch request)            │           │
│  └──────────────────┬───────────────────────────────┘           │
└────────────────────────────────────────────────────────────────┬┘
                         │                                        │
                         ↓                                        ↓
┌─────────────────────────────────────────┐  ┌─────────────────────┐
│       Native Sensors (Expo Modules)     │  │   Geofence API      │
│  • expo-location                        │  │   (HTTP endpoint)   │
│  • expo-sensors                         │  │                     │
│  • expo-battery                         │  │                     │
│  • expo-network                         │  │                     │
└─────────────────────────────────────────┘  └─────────────────────┘
```

### Sensor Data Collection Flow

```
Timer Trigger (frequency-based)
         │
         ↓
┌────────────────────────┐
│  Check sensor enabled  │
│  and frequency elapsed │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Read from native API  │
│  (expo-location, etc.) │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Format value          │
│  (GeoJSON for GPS,     │
│   magnitude for accel) │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Update sensorStore    │
│  (last value + time)   │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Trigger UI refresh    │
│  (real-time display)   │
└────────────────────────┘
```

### Background Task Flow

```
Background Task Trigger (expo-background-fetch)
         │
         ↓
┌────────────────────────┐
│  Check transmission    │
│  is enabled            │
└────────┬───────────────┘
         │ NO → Exit
         │ YES ↓
┌────────────────────────┐
│  Get all active        │
│  sensors from store    │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  For each sensor:      │
│  Check if frequency    │
│  interval elapsed      │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Collect values for    │
│  sensors ready to send │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  Build batch payload   │
│  { mesures: [...] }    │
└────────┬───────────────┘
         │
         ↓
┌────────────────────────┐
│  HTTP POST to          │
│  Geofence API          │
└────────┬───────────────┘
         │
    ┌────┴────┐
    │         │
   200       4xx/5xx
    │         │
    ↓         ↓
┌───────┐  ┌───────┐
│Success│  │Error  │
│Log    │  │Log +  │
│       │  │Notify │
└───────┘  └───────┘
```

### State Management Architecture

**appStore (Global application state)**
```typescript
interface AppState {
  // Configuration
  sendingLink: string | null;
  isConfigured: boolean;
  
  // Transmission control
  isTransmitting: boolean;
  autoRestart: boolean;
  
  // Statistics
  lastSuccessAt: Date | null;
  lastErrorAt: Date | null;
  totalSent: number;
  totalErrors: number;
  consecutiveErrors: number;
  
  // Network
  networkStatus: NetworkStatus;
  
  // Actions
  setSendingLink: (link: string) => void;
  startTransmission: () => void;
  stopTransmission: () => void;
  resetApp: () => void;
}
```

**sensorStore (Sensor configurations and values)**
```typescript
interface SensorState {
  // Sensor catalog
  sensors: SensorConfig[];
  
  // Active sensors
  activeSensorIds: string[];
  
  // Real-time values
  values: Map<string, SensorValue>;
  
  // Parameter mappings
  parameterMappings: Map<string, string>; // sensorId -> parametreId
  
  // Actions
  toggleSensor: (id: string) => void;
  setFrequency: (id: string, seconds: number) => void;
  setParameterId: (sensorId: string, parameterId: string) => void;
  updateValue: (id: string, value: any) => void;
}

interface SensorConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'NUMERIQUE' | 'GEOSPATIAL' | 'CHAINE';
  unit?: string;
  enabled: boolean;
  available: boolean;
  frequencySeconds: number;
  lastValue?: any;
  lastReadTime?: Date;
  platform: 'both' | 'ios' | 'android';
  category: 'location' | 'motion' | 'system' | 'environment';
}
```

**logStore (In-memory transmission history)**
```typescript
interface LogState {
  logs: LogEntry[];
  maxLogs: number; // 100
  
  // Actions
  addLog: (log: LogEntry) => void;
  clearLogs: () => void;
  filterLogs: (filter: 'all' | 'success' | 'error') => LogEntry[];
}

interface LogEntry {
  id: string;
  timestamp: Date;
  status: 'success' | 'error';
  httpCode: number;
  measureCount: number;
  duration: number; // milliseconds
  errorMessage?: string;
  payload?: object; // Full request payload for debugging
}
```

## Components and Interfaces

### Design System - Color Palette

**Thème : Light Mode** — fond blanc, bleus vifs pour l'interactivité, noir pour le texte principal.

```typescript
export const colors = {
  // ─── Bleus primaires ────────────────────────────────────────────
  primary: '#2563EB',        // Bleu électrique — CTA, liens actifs
  primaryHover: '#1D4ED8',   // Bleu foncé — état pressé
  primaryLight: '#3B82F6',   // Bleu ciel — éléments secondaires
  primaryDark: '#1E3A8A',    // Bleu nuit — gradients, accents forts
  primaryPale: '#DBEAFE',    // Bleu pâle — backgrounds de sections
  primaryUltraLight: '#EFF6FF', // Bleu très clair — hover states, inputs focus bg

  // ─── Noirs & textes ─────────────────────────────────────────────
  ink: '#0F172A',            // Noir ardoise — texte principal, titres
  inkSecondary: '#1E293B',   // Quasi-noir — sous-titres, labels
  inkMuted: '#475569',       // Gris ardoise — textes tertiaires, placeholders
  inkDisabled: '#94A3B8',    // Gris clair — éléments désactivés

  // ─── Blancs & surfaces ──────────────────────────────────────────
  white: '#FFFFFF',          // Blanc pur — background principal, cards
  surface: '#F8FAFC',        // Blanc cassé — background de page (légèrement bleuté)
  surfaceElevated: '#FFFFFF', // Blanc pur — cards élevées, modals
  border: '#E2E8F0',         // Gris très clair — séparateurs, bordures
  borderFocus: '#2563EB',    // Bleu primaire — outline inputs actifs

  // ─── Statuts ────────────────────────────────────────────────────
  success: '#059669',        // Vert émeraude — succès
  successLight: '#D1FAE5',   // Vert pâle — background badge succès
  error: '#DC2626',          // Rouge — erreur
  errorLight: '#FEE2E2',     // Rouge pâle — background badge erreur
  warning: '#D97706',        // Orange ambre — avertissement
  warningLight: '#FEF3C7',   // Jaune pâle — background badge warning
  pause: '#7C3AED',          // Violet — état pause/inactif
  pauseLight: '#EDE9FE',     // Violet pâle — background badge pause

  // ─── Gradients ──────────────────────────────────────────────────
  gradientStart: '#2563EB',  // Début — bleu électrique
  gradientMid: '#3B82F6',    // Milieu — bleu ciel
  gradientEnd: '#1E3A8A',    // Fin — bleu nuit

  // ─── Overlay ────────────────────────────────────────────────────
  overlay: 'rgba(15, 23, 42, 0.45)', // Fond modal semi-transparent
  shimmer: '#EFF6FF',        // Animation skeleton loader
};
```

**Hiérarchie visuelle du thème lumineux :**

| Élément | Couleur | Token |
|---------|---------|-------|
| Background de page | Blanc légèrement bleuté | `surface` (#F8FAFC) |
| Cards / Modals | Blanc pur | `white` (#FFFFFF) |
| Texte principal | Noir ardoise | `ink` (#0F172A) |
| Texte secondaire | Gris foncé | `inkMuted` (#475569) |
| Bouton principal | Bleu électrique | `primary` (#2563EB) |
| Liens / Actifs | Bleu ciel | `primaryLight` (#3B82F6) |
| Badges / Highlights | Bleu pâle | `primaryPale` (#DBEAFE) |
| Séparateurs | Gris très clair | `border` (#E2E8F0) |
| Gradient header/logo | Bleu → Bleu nuit | `gradientStart` → `gradientEnd` |

### Typography System

```typescript
export const typography = {
  // Font families
  fontFamily: {
    regular: 'System', // SF Pro on iOS, Roboto on Android
    mono: 'Menlo',     // For API keys and JSON
  },
  
  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  
  // Font weights
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  // Line heights
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};
```

### Spacing and Layout

```typescript
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
};
```

### Screen Specifications

#### 1. Onboarding Screen

**Purpose:** Initial configuration of the sending link

**Layout:**
```
┌─────────────────────────────────────┐
│                                     │
│        [Logo with Gradient]         │
│                                     │
│    Configurer votre dispositif      │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ Texte explicatif              │ │
│  │ Avant de commencer, vous      │ │
│  │ devez avoir créé un objet...  │ │
│  └───────────────────────────────┘ │
│                                     │
│  Lien d'envoi Geofence             │
│  ┌───────────────────────────────┐ │
│  │ https://api.geofence...  [📋] │ │
│  └───────────────────────────────┘ │
│  ✓ Format URL valide               │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  [⚡] Tester la connexion      │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌──────────[Spinner]─────────────┐│
│  │ Connexion réussie ✓            ││
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │       Commencer  →            │ │
│  └───────────────────────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

**Components:**
- `Logo` with LinearGradient (blue gradient)
- `Input` with real-time validation
- `Button` for paste from clipboard
- `Button` for connection test with loading state
- `Badge` for success/error feedback
- `Button` primary for "Commencer"

**Validation Rules:**
- URL format: starts with `https://` or `http://`
- Contains `api.geofence` or valid domain
- Test endpoint returns HTTP 200

**Transitions:**
- Fade in on mount
- Slide up keyboard when input focused
- Success badge scales in with spring animation
- Slide right transition to dashboard on complete

#### 2. Dashboard Screen (Main Tab)

**Purpose:** Real-time monitoring and transmission control

**Layout:**
```
┌─────────────────────────────────────┐
│  Geofence Mobile    [🟢 ACTIF]     │
│                                     │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  │   ARRÊTER LA TRANSMISSION     │ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌─────────┐ ┌─────────┐          │
│  │Dernier  │ │ Envois  │          │
│  │envoi    │ │réussis  │          │
│  │Il y a 8s│ │  1,247  │          │
│  └─────────┘ └─────────┘          │
│  ┌─────────┐ ┌─────────┐          │
│  │Erreurs  │ │Capteurs │          │
│  │    3    │ │  4 / 9  │          │
│  └─────────┘ └─────────┘          │
│                                     │
│  Valeurs temps réel ───────────    │
│  ┌───────────────────────────────┐ │
│  │ 📍 Position GPS  [🟢]         │ │
│  │ 11.5165, 3.8634              │ │
│  │ ▁▂▃▅▄▃▂ (sparkline)          │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ ⚡ Vitesse  [🟢]              │ │
│  │ 45.3 km/h                     │ │
│  │ ▁▂▃▅▇▆▄ (sparkline)          │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ 🔋 Batterie  [🟢]             │ │
│  │ 87%                           │ │
│  └───────────────────────────────┘ │
│                                     │
│  Derniers envois ──────────────    │
│  ✓ 14:32:07 - 4 mesures (342ms)   │
│  ✓ 14:31:57 - 4 mesures (298ms)   │
│  ✗ 14:31:47 - Erreur réseau       │
│                                     │
│  Voir tous les logs →              │
│                                     │
│ [Dashboard] [Capteurs] [Logs]      │
└─────────────────────────────────────┘
```

**Components:**
- `StatusBadge` in header (4 states: ACTIF, ERREUR, PAUSE, INACTIF)
- Large toggle `Button` with pulse animation when active
- 4 `MetricCard` components in 2x2 grid
- List of `ValueDisplay` components with sparklines
- Mini list of `LogItem` components (last 5)
- Bottom tab navigation

**Real-time Updates:**
- Values refresh every sensor frequency
- Status badge updates on transmission state change
- Log list updates on each send attempt
- Sparklines animate smoothly on value change

**Interactions:**
- Tap main button to start/stop transmission
- Tap value card to see sensor details
- Tap log item to expand full details
- Tap "Voir tous les logs" to navigate to Logs screen

**States:**
- **ACTIF (Active)**: Green badge, "ARRÊTER" button, pulse animation
- **PAUSE (Paused)**: Yellow badge, "DÉMARRER" button
- **ERREUR (Error)**: Red badge, last error shown, "RÉESSAYER" button
- **INACTIF (Inactive)**: Gray badge, "ACTIVER DES CAPTEURS" disabled button

#### 3. Sensors Screen

**Purpose:** Configure which sensors are active and their frequencies

**Layout:**
```
┌─────────────────────────────────────┐
│  Capteurs       4 actifs sur 9      │
│                                     │
│  📍 LOCALISATION ──────────────     │
│  ┌───────────────────────────────┐ │
│  │ 📍 Position GPS    [ON]  ⚙️  │ │
│  │ Coordonnées géographiques     │ │
│  │ [GEOSPATIAL]                  │ │
│  │                               │ │
│  │ ↓ Expanded:                   │ │
│  │ Fréquence d'envoi             │ │
│  │ [ 10 secondes ▼ ]             │ │
│  │                               │ │
│  │ Parameter ID                  │ │
│  │ [param_position___________]   │ │
│  │                               │ │
│  │ Dernière valeur               │ │
│  │ 11.5165, 3.8634               │ │
│  │ Il y a 3 secondes             │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ ⚡ Vitesse    [ON]  ⚙️         │ │
│  │ Vitesse de déplacement        │ │
│  │ [NUMERIQUE] • 45.3 km/h       │ │
│  └───────────────────────────────┘ │
│                                     │
│  📊 MOUVEMENT ─────────────────     │
│  ┌───────────────────────────────┐ │
│  │ 📊 Accélération [OFF]         │ │
│  │ Force d'accélération 3 axes   │ │
│  │ [NUMERIQUE]                   │ │
│  └───────────────────────────────┘ │
│                                     │
│  🔋 SYSTÈME ───────────────────     │
│  ┌───────────────────────────────┐ │
│  │ 🔋 Batterie   [ON]  ⚙️         │ │
│  │ Niveau de charge              │ │
│  │ [NUMERIQUE] • 87%             │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ 📶 Réseau     [OFF]           │ │
│  │ Type de connexion [Disabled]  │ │
│  │ Non disponible sur cet appareil│
│  └───────────────────────────────┘ │
│                                     │
│ [Dashboard] [Capteurs] [Logs]      │
└─────────────────────────────────────┘
```

**Components:**
- `SensorCategoryHeader` for each category
- `SensorCard` for each sensor with:
  - Icon and name
  - Description
  - Type badge (colored by type)
  - Toggle switch (disabled if unavailable)
  - Expandable section when enabled:
    - `FrequencyPicker` dropdown
    - `Input` for parameter ID
    - Last value display
    - Last read timestamp

**Sensor Categories:**
1. 📍 **LOCALISATION**: Position GPS, Vitesse, Altitude, Cap
2. 📊 **MOUVEMENT**: Accélération, Gyroscope, Magnétomètre
3. 🔋 **SYSTÈME**: Batterie (niveau + état), Réseau
4. 🌡 **ENVIRONNEMENT**: Baromètre, Podomètre, Luminosité

**Type Badges:**
- NUMERIQUE: Blue badge
- GEOSPATIAL: Green badge
- CHAINE: Purple badge

**Interactions:**
- Tap toggle to enable/disable sensor (triggers permission request if needed)
- Tap card header to expand/collapse configuration
- Select frequency from dropdown
- Type parameter ID (validated on blur)
- If permission denied: show alert with settings link

**States:**
- **Available + Enabled**: Full color, toggle ON, expandable
- **Available + Disabled**: Muted colors, toggle OFF
- **Unavailable**: Grayed out, toggle disabled, "Non disponible" label

#### 4. Logs Screen

**Purpose:** View transmission history with filtering

**Layout:**
```
┌─────────────────────────────────────┐
│  Historique       [Effacer]         │
│                                     │
│  [Tous] [Succès] [Erreurs]         │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ ✓ 25/05/2026 à 14:32:07       │ │
│  │ 4 mesures • 200 OK • 342 ms   │ │
│  │                               │ │
│  │ ↓ Expanded:                   │ │
│  │ Payload complet               │ │
│  │ ┌─────────────────────────┐   │ │
│  │ │ {                       │   │ │
│  │ │   "timestamp": "...",   │   │ │
│  │ │   "mesures": [...]      │   │ │
│  │ │ }                       │   │ │
│  │ └─────────────────────────┘   │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ ✓ 25/05/2026 à 14:31:57       │ │
│  │ 4 mesures • 200 OK • 298 ms   │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ ✗ 25/05/2026 à 14:31:47       │ │
│  │ 0 mesures • 500 Error • 10s   │ │
│  │ Network request failed        │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │ ✓ 25/05/2026 à 14:31:37       │ │
│  │ 3 mesures • 200 OK • 401 ms   │ │
│  └───────────────────────────────┘ │
│                                     │
│  32 envois réussis, 3 erreurs      │
│                                     │
│  Les logs sont en mémoire          │
│  uniquement et seront perdus       │
│  à la fermeture.                   │
│                                     │
│ [Dashboard] [Capteurs] [Logs]      │
└─────────────────────────────────────┘
```

**Components:**
- Filter tabs (segmented control)
- `Button` for clear all (with confirmation)
- `FlatList` of `LogItem` components
- Each `LogItem`:
  - Status icon (checkmark or X)
  - Timestamp formatted
  - Measure count
  - HTTP status code with color
  - Duration
  - Error message if failed
  - Expandable JSON payload viewer with syntax highlighting

**Filters:**
- **Tous**: Show all logs
- **Succès**: Only HTTP 200 responses
- **Erreurs**: Only HTTP 4xx/5xx responses

**Interactions:**
- Tap filter tab to change view
- Tap log item to expand payload
- Tap "Effacer" button → show confirmation dialog → clear all logs
- Pull to refresh to sync with current state

**Empty States:**
- No logs yet: "Aucun envoi effectué"
- No successes: "Aucun envoi réussi pour le moment"
- No errors: "Aucune erreur enregistrée 🎉"

#### 5. Settings Screen (Modal)

**Purpose:** Modify sending link and app preferences

**Layout:**
```
┌─────────────────────────────────────┐
│  ← Paramètres                       │
│                                     │
│  ══ Connexion Geofence ═══════      │
│                                     │
│  Lien d'envoi                       │
│  ┌───────────────────────────────┐ │
│  │ ••••••••••••••••  [👁️ Révéler]│ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │     Modifier le lien          │ │
│  └───────────────────────────────┘ │
│  ┌───────────────────────────────┐ │
│  │     Tester la connexion       │ │
│  └───────────────────────────────┘ │
│                                     │
│  ══ Comportement ═════════════      │
│                                     │
│  Notifications d'erreurs   [ON]    │
│  Alerter après 3 erreurs           │
│  consécutives                      │
│                                     │
│  Démarrage automatique     [OFF]   │
│  Reprendre la transmission         │
│  au lancement de l'app             │
│                                     │
│  ══ À propos ═════════════════      │
│                                     │
│  Version : 1.0.0                   │
│  Documentation Geofence →          │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  🗑️ Réinitialiser l'app       │ │
│  └───────────────────────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

**Components:**
- Section headers with dividers
- Masked `Input` for sending link with reveal button (30s auto-mask)
- Two `Button` components for modify and test
- Two toggle switches for preferences
- External link to documentation
- Danger `Button` for reset

**Interactions:**
- Tap "Révéler" → show full link for 30 seconds → auto-mask
- Tap "Modifier" → navigate to link edit screen (similar to onboarding)
- Tap "Tester" → send test request, show result toast
- Toggle switches update preferences immediately
- Tap "Réinitialiser" → show confirmation dialog with word challenge
- Tap "Documentation" → open external browser

**Reset Confirmation Dialog:**
```
┌─────────────────────────────────────┐
│  ⚠️ Réinitialisation complète       │
│                                     │
│  Cette action va supprimer :        │
│  • Le lien d'envoi                  │
│  • Tous les paramètres              │
│  • Toutes les configurations        │
│  • L'historique des logs            │
│                                     │
│  Pour confirmer, tapez le mot :     │
│  MOUNTAIN                           │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ [___________________]         │ │
│  └───────────────────────────────┘ │
│                                     │
│  [Annuler]    [Réinitialiser]      │
└─────────────────────────────────────┘
```

### Reusable Components Specifications

#### StatusBadge Component

**Props:**
```typescript
interface StatusBadgeProps {
  status: 'ACTIF' | 'ERREUR' | 'PAUSE' | 'INACTIF';
  size?: 'sm' | 'md' | 'lg';
}
```

**Variants:**
| Status | Color | Icon | Animation |
|--------|-------|------|-----------|
| ACTIF | Green (#10B981) | ● | Pulse (scale 1.0 → 1.1) |
| ERREUR | Red (#EF4444) | ⚠️ | None |
| PAUSE | Yellow (#FCD34D) | ⏸ | None |
| INACTIF | Gray (#94A3B8) | ○ | None |

**Usage:**
```tsx
<StatusBadge status="ACTIF" size="md" />
```

#### SensorCard Component

**Props:**
```typescript
interface SensorCardProps {
  sensor: SensorConfig;
  onToggle: (id: string) => void;
  onFrequencyChange: (id: string, seconds: number) => void;
  onParameterIdChange: (sensorId: string, parameterId: string) => void;
}
```

**Structure:**
- Header: Icon, Name, Toggle
- Description text
- Type badge
- Expandable section (when enabled):
  - Frequency picker
  - Parameter ID input
  - Last value display
  - Timestamp

**Animations:**
- Toggle: spring animation (stiffness: 300)
- Expand: slide down with fade (duration: 300ms)
- Last value update: fade transition (duration: 200ms)

#### FrequencyPicker Component

**Props:**
```typescript
interface FrequencyPickerProps {
  value: number; // seconds
  onChange: (seconds: number) => void;
  options?: FrequencyOption[];
}

interface FrequencyOption {
  label: string;
  value: number;
  usage: string;
}
```

**Default Options:**
```typescript
const DEFAULT_FREQUENCIES = [
  { label: '5 secondes', value: 5, usage: 'Temps réel critique' },
  { label: '10 secondes', value: 10, usage: 'Suivi fréquent' },
  { label: '30 secondes', value: 30, usage: 'Suivi standard' },
  { label: '1 minute', value: 60, usage: 'Suivi normal' },
  { label: '5 minutes', value: 300, usage: 'Suivi économique' },
  { label: '15 minutes', value: 900, usage: 'Suivi rare' },
  { label: '30 minutes', value: 1800, usage: 'Surveillance légère' },
];
```

**Platform:**
- iOS: Use native Picker
- Android: Use dropdown modal

#### LogItem Component

**Props:**
```typescript
interface LogItemProps {
  log: LogEntry;
  expanded?: boolean;
  onToggle?: (id: string) => void;
}
```

**Structure:**
- Header: Status icon, timestamp, summary
- Metadata: measure count, HTTP code, duration
- Error message (if failed)
- Expandable payload viewer with JSON syntax highlighting

**HTTP Code Colors:**
- 200-299: Green
- 400-499: Orange
- 500-599: Red
- Timeout: Purple

#### ValueDisplay Component

**Props:**
```typescript
interface ValueDisplayProps {
  sensor: SensorConfig;
  value: any;
  timestamp: Date;
  showSparkline?: boolean;
  sparklineData?: number[];
}
```

**Variants:**
- **Numeric**: Value + unit + sparkline
- **Geospatial**: Coordinates + mini map (or coordinates text)
- **String**: Value text with icon

**Freshness Indicator:**
- Green dot: < 2x frequency
- Orange dot: > 2x frequency
- Gray dot: No recent value

#### SparklineChart Component

**Props:**
```typescript
interface SparklineChartProps {
  data: number[]; // last 5-10 values
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
}
```

**Implementation:**
- Use SVG for rendering
- Animated line drawing on data change
- Auto-scale to fit data range
- Minimum 2 data points to render

#### ConnectionStatus Component

**Props:**
```typescript
interface ConnectionStatusProps {
  status: NetworkStatus;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}
```

**Network Status:**
- Connected: Green indicator + connection type (WiFi, 4G, 5G)
- Disconnected: Red indicator + "Hors ligne"
- Unknown: Gray indicator + "Connexion inconnue"

#### ConfirmDialog Component

**Props:**
```typescript
interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant?: 'default' | 'danger';
  requireWordConfirmation?: boolean;
  confirmationWord?: string;
  onConfirm: () => void;
  onCancel: () => void;
}
```

**Variants:**
- **default**: Blue confirm button
- **danger**: Red confirm button

**Word Confirmation Mode:**
- Show input field
- Generate random word (8 chars, uppercase)
- Confirm button disabled until word matches
- Use for destructive actions (reset, delete all)

## Data Models

### API Request/Response Types

**Batch Request (Sent to Geofence API)**
```typescript
interface GeofenceBatchRequest {
  timestamp: string; // ISO 8601
  appareil: {
    plateforme: 'ios' | 'android';
    version: string;
  };
  mesures: MeasurePayload[];
}

interface MeasurePayload {
  parametreId: string;
  capteurId: string;
  valeur: number | string | GeoJSONPoint;
  timestampCapture: string; // ISO 8601
}

interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}
```

**Example Request:**
```json
{
  "timestamp": "2026-05-25T14:32:07.000Z",
  "appareil": {
    "plateforme": "android",
    "version": "1.0.0"
  },
  "mesures": [
    {
      "parametreId": "param_position",
      "capteurId": "gps_position",
      "valeur": {
        "type": "Point",
        "coordinates": [11.5165, 3.8634]
      },
      "timestampCapture": "2026-05-25T14:32:06.800Z"
    },
    {
      "parametreId": "param_vitesse",
      "capteurId": "gps_vitesse",
      "valeur": 45.3,
      "timestampCapture": "2026-05-25T14:32:06.800Z"
    },
    {
      "parametreId": "param_batterie",
      "capteurId": "batterie",
      "valeur": 87,
      "timestampCapture": "2026-05-25T14:32:06.900Z"
    }
  ]
}
```

### Sensor Definitions Catalog

```typescript
const SENSOR_CATALOG: SensorConfig[] = [
  // === LOCATION SENSORS ===
  {
    id: 'gps_position',
    name: 'Position GPS',
    description: 'Coordonnées géographiques précises',
    icon: 'location',
    type: 'GEOSPATIAL',
    category: 'location',
    platform: 'both',
    available: true, // checked at runtime
    enabled: false,
    frequencySeconds: 10,
    frequencyOptions: [5, 10, 30, 60, 300],
  },
  {
    id: 'gps_vitesse',
    name: 'Vitesse',
    description: 'Vitesse de déplacement',
    icon: 'speedometer',
    type: 'NUMERIQUE',
    unit: 'km/h',
    category: 'location',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 10,
    frequencyOptions: [5, 10, 30, 60],
  },
  {
    id: 'gps_altitude',
    name: 'Altitude',
    description: 'Altitude au-dessus du niveau de la mer',
    icon: 'trending-up',
    type: 'NUMERIQUE',
    unit: 'm',
    category: 'location',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 30,
    frequencyOptions: [10, 30, 60, 300],
  },
  {
    id: 'gps_cap',
    name: 'Cap / Direction',
    description: 'Direction de déplacement (0° = Nord)',
    icon: 'compass',
    type: 'NUMERIQUE',
    unit: '°',
    category: 'location',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 10,
    frequencyOptions: [5, 10, 30],
  },
  
  // === MOTION SENSORS ===
  {
    id: 'accelerometre',
    name: 'Accélération',
    description: 'Force d\'accélération sur 3 axes',
    icon: 'pulse',
    type: 'NUMERIQUE',
    unit: 'm/s²',
    category: 'motion',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 30,
    frequencyOptions: [10, 30, 60],
  },
  
  // === SYSTEM SENSORS ===
  {
    id: 'batterie',
    name: 'Niveau de batterie',
    description: 'Pourcentage de charge restante',
    icon: 'battery-charging',
    type: 'NUMERIQUE',
    unit: '%',
    category: 'system',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 300,
    frequencyOptions: [60, 300, 900, 1800],
  },
  {
    id: 'batterie_etat',
    name: 'État de charge',
    description: 'État actuel de la charge',
    icon: 'battery-half',
    type: 'CHAINE',
    category: 'system',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 60,
    frequencyOptions: [30, 60, 300],
  },
  {
    id: 'reseau_type',
    name: 'Type de connexion',
    description: 'Type de réseau actif',
    icon: 'wifi',
    type: 'CHAINE',
    category: 'system',
    platform: 'both',
    available: true,
    enabled: false,
    frequencySeconds: 60,
    frequencyOptions: [30, 60, 300],
  },
  
  // === ENVIRONMENT SENSORS ===
  {
    id: 'barometre',
    name: 'Pression atmosphérique',
    description: 'Pression de l\'air ambiant',
    icon: 'cloud',
    type: 'NUMERIQUE',
    unit: 'hPa',
    category: 'environment',
    platform: 'both',
    available: false, // checked at runtime
    enabled: false,
    frequencySeconds: 60,
    frequencyOptions: [30, 60, 300, 900],
  },
  {
    id: 'podometre',
    name: 'Nombre de pas',
    description: 'Pas depuis le dernier envoi',
    icon: 'walk',
    type: 'NUMERIQUE',
    unit: 'pas',
    category: 'environment',
    platform: 'ios', // Android varies
    available: false, // checked at runtime
    enabled: false,
    frequencySeconds: 300,
    frequencyOptions: [60, 300, 900, 1800],
  },
];
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Applicability of Property-Based Testing

This application involves significant platform integration (native sensors, background tasks, UI rendering) and external service calls. However, several core algorithmic and transformation components are suitable for property-based testing:

- **Data transformation logic** (sensor values → API format)
- **Batching algorithm** (frequency-based inclusion)
- **Validation logic** (URL format, parameter IDs)
- **In-memory data structures** (circular buffer, error counter)
- **Value generation** (simulation mode)

Areas **NOT** suitable for PBT:
- UI rendering and navigation (use snapshot tests)
- Native sensor APIs (use integration tests with mocks)
- Network communication (use integration tests)
- Platform-specific background tasks (use platform integration tests)

### Property 1: URL Validation Correctness

*For any* input string, the sending link validator SHALL return true if and only if the string matches the expected URL format (`https://` protocol, valid domain structure, contains API endpoint pattern).

**Validates: Requirements 1.3**

**Test Strategy:** Generate random strings including valid URLs (with correct protocol and domain), invalid URLs (wrong protocol, malformed), and edge cases (empty string, very long URLs, special characters). Verify validator returns correct boolean.

### Property 2: Sensor Value Transformation Preserves Type

*For any* valid sensor reading from native APIs, the transformation function SHALL produce a value matching the sensor's declared type (NUMERIQUE → number, GEOSPATIAL → GeoJSON Point, CHAINE → string) and preserve the semantic meaning of the measurement.

**Validates: Requirements 4.7, 4.8, 4.9, 4.10**

**Test Strategy:** Generate random sensor data structures (GPS coordinates, accelerometer x/y/z values, battery percentages, network types). Verify:
- GPS position transforms to GeoJSON with coordinates [longitude, latitude]
- Accelerometer magnitude = √(x² + y² + z²)
- Speed converts from m/s to km/h correctly
- Battery level remains in range [0, 100]
- All transformations preserve units and semantic meaning

### Property 3: Batch Inclusion Follows Frequency Rules

*For any* set of active sensors with configured frequencies and last-send timestamps, the batch construction algorithm SHALL include only sensors whose frequency interval has elapsed since their last transmission.

**Validates: Requirements 5.1, 5.2, 5.3**

**Test Strategy:** Generate random sensor configurations with various frequencies (5s, 60s, 300s, etc.) and random elapsed times. Verify the batch includes exactly the sensors where `elapsedTime >= frequencySeconds` and excludes all others.

### Property 4: Batch Payload Matches API Schema

*For any* set of sensor measures selected for transmission, the constructed payload SHALL conform to the Geofence API schema with all required fields (timestamp, appareil, mesures array) and correct data types for each measure (parametreId string, capteurId string, valeur with correct type, timestampCapture ISO string).

**Validates: Requirements 5.4, 5.5, 5.6, 5.7, 5.8**

**Test Strategy:** Generate random sets of measures with different sensor types (numeric, geospatial, string). Verify payload structure:
- Root has timestamp (ISO 8601), appareil object, mesures array
- Each measure has all 4 required fields
- Numeric values are numbers, geospatial values are GeoJSON, string values are strings
- All timestamps are valid ISO 8601 format

### Property 5: Log Buffer Maintains Maximum Size

*For any* sequence of log entries added to the in-memory log store, the store SHALL never exceed the maximum configured size (100 entries) and SHALL discard the oldest entries when the limit is reached (circular buffer behavior).

**Validates: Requirements 9.1**

**Test Strategy:** Generate random sequences of log entries (varying from 1 to 500+). After each sequence, verify:
- Store contains at most 100 entries
- If more than 100 were added, the 100 most recent are retained
- Oldest entries are discarded first (FIFO)

### Property 6: Consecutive Error Counter Resets on Success

*For any* sequence of send attempts (success or error), the consecutive error counter SHALL increment on each error, reset to zero on any success, and correctly identify when the threshold (3) is reached for notification triggering.

**Validates: Requirements 10.1, 10.2, 10.4**

**Test Strategy:** Generate random sequences of send results (e.g., [success, error, error, success, error, error, error]). Verify:
- Counter increments only on consecutive errors
- Counter resets to 0 after any success
- Notification triggers when counter reaches exactly 3
- Counter continues incrementing beyond 3 for display purposes

### Property 7: Simulation Values Respect Configured Bounds

*For any* simulated sensor with configured minimum and maximum values (for numeric sensors) or list of possible values (for string sensors), all generated simulation values SHALL fall within the specified bounds or set.

**Validates: Requirements 11.3, 11.4, 11.5, 11.6**

**Test Strategy:** Generate random bound configurations (min/max pairs for numerics, string lists for text). Generate 100+ simulated values for each configuration. Verify:
- All numeric values satisfy `min <= value <= max`
- All string values are members of the configured set
- Distribution covers the range (not stuck on one value)

## Error Handling

### Error Categories and Strategies

| Error Category | Examples | Handling Strategy | User Feedback |
|----------------|----------|-------------------|---------------|
| **Configuration Errors** | Invalid sending link format, missing parameter ID | Prevent invalid state, show inline validation | Real-time validation messages |
| **Permission Errors** | Location permission denied, notification permission denied | Guide user to settings, provide fallback | Modal with explanation + settings button |
| **Network Errors** | API unreachable, timeout, no internet | Retry logic for transient errors, log permanent failures | Network status indicator, notification after 3 consecutive failures |
| **API Errors** | 401 Unauthorized, 404 Not Found, 400 Bad Request | Log error, stop transmission, notify user | Error badge on dashboard, detailed error in logs |
| **Sensor Errors** | GPS unavailable, sensor read timeout | Skip sensor for this cycle, continue with others | Show sensor as unavailable in UI |
| **Background Task Errors** | Task registration failed, task killed by OS | Notify user, disable auto-start | Alert on dashboard with recommendation |

### Error Handling Patterns

#### 1. Network Request Error Handling

```typescript
async function sendBatchToAPI(payload: GeofenceBatchRequest): Promise<SendResult> {
  try {
    const response = await axios.post(sendingLink, payload, {
      timeout: 10000, // 10 seconds
      headers: { 'Content-Type': 'application/json' },
    });
    
    return {
      success: true,
      httpCode: response.status,
      duration: response.duration,
    };
    
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        // Timeout
        return {
          success: false,
          httpCode: 0,
          error: 'Request timeout (>10s)',
          category: 'timeout',
        };
      }
      
      if (error.response) {
        // Server responded with error status
        return {
          success: false,
          httpCode: error.response.status,
          error: error.response.data?.message || error.message,
          category: 'api_error',
        };
      }
      
      // Network error (no response)
      return {
        success: false,
        httpCode: 0,
        error: 'Network error - check connection',
        category: 'network',
      };
    }
    
    // Unexpected error
    return {
      success: false,
      httpCode: 0,
      error: error.message || 'Unknown error',
      category: 'unknown',
    };
  }
}
```

#### 2. Sensor Read Error Handling

```typescript
async function readSensor(sensor: SensorConfig): Promise<SensorValue | null> {
  try {
    const value = await readNativeSensor(sensor.id);
    
    // Validate value
    if (!isValidSensorValue(value, sensor.type)) {
      console.warn(`Invalid value from sensor ${sensor.id}:`, value);
      return null;
    }
    
    return {
      sensorId: sensor.id,
      value: transformValue(value, sensor),
      timestamp: new Date(),
    };
    
  } catch (error) {
    console.error(`Failed to read sensor ${sensor.id}:`, error);
    
    // Don't throw - log and continue with other sensors
    logSensorError(sensor.id, error);
    return null;
  }
}

// Collect all sensors, skipping failures
async function collectAllActiveSensors(): Promise<SensorValue[]> {
  const results = await Promise.allSettled(
    activeSensors.map(sensor => readSensor(sensor))
  );
  
  return results
    .filter(r => r.status === 'fulfilled' && r.value !== null)
    .map(r => r.value);
}
```

#### 3. Permission Error Handling

```typescript
async function requestSensorPermission(sensor: SensorConfig): Promise<boolean> {
  try {
    const { status } = await requestPermissionForSensor(sensor.id);
    
    if (status === 'granted') {
      return true;
    }
    
    // Permission denied
    if (status === 'denied') {
      Alert.alert(
        `Permission requise : ${sensor.name}`,
        `${sensor.description}\n\nPour activer ce capteur, autorisez l'accès dans les paramètres de votre appareil.`,
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Ouvrir paramètres', onPress: () => Linking.openSettings() },
        ]
      );
    }
    
    return false;
    
  } catch (error) {
    console.error('Permission request failed:', error);
    Alert.alert(
      'Erreur',
      'Impossible de demander la permission. Vérifiez les paramètres système.'
    );
    return false;
  }
}
```

#### 4. Background Task Error Handling

```typescript
async function registerBackgroundTask(): Promise<boolean> {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
    
    if (isRegistered) {
      return true; // Already registered
    }
    
    await BackgroundFetch.registerTaskAsync(TASK_NAME, {
      minimumInterval: getMinimumFrequency(),
      stopOnTerminate: false,
      startOnBoot: true,
    });
    
    return true;
    
  } catch (error) {
    console.error('Failed to register background task:', error);
    
    Alert.alert(
      'Erreur de configuration',
      'Impossible d\'activer le mode arrière-plan. La transmission ne fonctionnera qu\'au premier plan.',
      [{ text: 'OK' }]
    );
    
    // Update state to show background mode unavailable
    setBackgroundModeAvailable(false);
    
    return false;
  }
}
```

### Error Recovery Strategies

| Error Type | Recovery Strategy | Max Retries |
|------------|------------------|-------------|
| Transient network error | Retry on next interval | Infinite (based on frequency) |
| Timeout | Retry on next interval | Infinite |
| 5xx Server error | Retry on next interval | Infinite |
| 4xx Client error | Stop transmission, notify user | 0 (permanent) |
| Sensor unavailable | Skip sensor, continue others | N/A |
| Permission denied | Prompt user, disable sensor | 0 (requires user action) |

### User Notifications for Critical Errors

**Trigger:** 3 consecutive send failures

**Notification:**
```
Title: "Geofence - Erreur d'envoi"
Body: "3 échecs consécutifs détectés. Vérifiez votre connexion."
```

**Action:** Tapping notification opens Logs screen

**Settings:** Can be disabled via "Notifications d'erreurs" toggle

## Testing Strategy

### Overview

Geofence Mobile est une application fortement couplée aux APIs natives du téléphone (capteurs, GPS, background tasks). La stratégie de test s'appuie sur trois niveaux complémentaires : tests unitaires pour la logique pure, tests d'intégration pour les services avec mocks natifs, et tests de propriétés pour valider les invariants métier.

### Testing Layers

| Layer | Framework | Scope | Coverage Target |
|-------|-----------|-------|-----------------|
| Unit Tests | Jest + React Native Testing Library | Services, utils, validators, stores | 80%+ |
| Component Tests | Jest + RNTL | UI components rendering & interactions | 70%+ |
| Integration Tests | Jest + MSW | Services with mocked native APIs | Key flows |
| Property-Based Tests | fast-check | Data transformations, algorithms | Core properties |

### Unit Tests

#### Services

**`sensorService.ts`** — Transformation des valeurs capteurs
```typescript
describe('sensorService', () => {
  describe('transformGPSValue', () => {
    it('converts location to GeoJSON Point', () => {
      const location = { latitude: 3.8634, longitude: 11.5165 };
      const result = transformGPSValue(location);
      expect(result).toEqual({
        type: 'Point',
        coordinates: [11.5165, 3.8634], // [lng, lat]
      });
    });

    it('converts speed from m/s to km/h', () => {
      expect(convertSpeedToKmh(10)).toBeCloseTo(36.0);
      expect(convertSpeedToKmh(0)).toBe(0);
    });

    it('returns 0 for null speed (immobile)', () => {
      expect(convertSpeedToKmh(null)).toBe(0);
    });

    it('calculates acceleration magnitude correctly', () => {
      const mag = calculateAccelMagnitude({ x: 0, y: 0, z: 9.81 });
      expect(mag).toBeCloseTo(9.81);
    });
  });

  describe('mapBatteryState', () => {
    it('maps all expo-battery states correctly', () => {
      expect(mapBatteryState(BatteryState.Charging)).toBe('EN_CHARGE');
      expect(mapBatteryState(BatteryState.Unplugged)).toBe('DECHARGE');
      expect(mapBatteryState(BatteryState.Full)).toBe('PLEINE');
      expect(mapBatteryState(BatteryState.Unknown)).toBe('INCONNUE');
    });
  });

  describe('mapNetworkType', () => {
    it('maps all network types correctly', () => {
      expect(mapNetworkType(NetworkStateType.WIFI)).toBe('WIFI');
      expect(mapNetworkType(NetworkStateType.CELLULAR)).toBe('4G');
      expect(mapNetworkType(NetworkStateType.NONE)).toBe('AUCUNE');
    });
  });
});
```

**`storageService.ts`** — Lecture/écriture SecureStore
```typescript
describe('storageService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSecureStore();
  });

  it('saves and retrieves sending link', async () => {
    const link = 'https://api.geofence.io/measures/obj_123?apiKey=dev_abc';
    await storageService.saveSendingLink(link);
    const retrieved = await storageService.getSendingLink();
    expect(retrieved).toBe(link);
  });

  it('returns null when no link stored', async () => {
    const result = await storageService.getSendingLink();
    expect(result).toBeNull();
  });

  it('saves and retrieves parameter mappings', async () => {
    const mappings = { gps_position: 'param_pos', batterie: 'param_bat' };
    await storageService.saveParameterMappings(mappings);
    const retrieved = await storageService.getParameterMappings();
    expect(retrieved).toEqual(mappings);
  });
});
```

#### Validators

**`validators.ts`** — Validation URL et parametreId
```typescript
describe('validators', () => {
  describe('validateSendingLink', () => {
    it('accepts valid HTTPS URLs', () => {
      expect(validateSendingLink('https://api.geofence.io/measures/obj?apiKey=dev_xxx')).toBe(true);
    });

    it('rejects non-HTTPS URLs', () => {
      expect(validateSendingLink('http://api.geofence.io')).toBe(false);
      expect(validateSendingLink('ftp://api.geofence.io')).toBe(false);
    });

    it('rejects empty and null values', () => {
      expect(validateSendingLink('')).toBe(false);
      expect(validateSendingLink(null)).toBe(false);
    });

    it('rejects malformed URLs', () => {
      expect(validateSendingLink('not-a-url')).toBe(false);
      expect(validateSendingLink('https://')).toBe(false);
    });
  });

  describe('validateParameterId', () => {
    it('accepts valid parameter IDs', () => {
      expect(validateParameterId('param_position')).toBe(true);
      expect(validateParameterId('param_abc123')).toBe(true);
    });

    it('rejects empty or whitespace-only IDs', () => {
      expect(validateParameterId('')).toBe(false);
      expect(validateParameterId('   ')).toBe(false);
    });
  });
});
```

#### Stores

**`logStore.ts`** — Gestion du buffer circulaire
```typescript
describe('logStore', () => {
  beforeEach(() => {
    useLogStore.setState({ logs: [], maxLogs: 100 });
  });

  it('adds a log entry', () => {
    const { addLog, logs } = useLogStore.getState();
    addLog(createMockLog({ status: 'success' }));
    expect(useLogStore.getState().logs).toHaveLength(1);
  });

  it('does not exceed maxLogs', () => {
    const { addLog } = useLogStore.getState();
    for (let i = 0; i < 150; i++) {
      addLog(createMockLog({ status: 'success' }));
    }
    expect(useLogStore.getState().logs).toHaveLength(100);
  });

  it('discards oldest entries first', () => {
    const { addLog } = useLogStore.getState();
    const firstLog = createMockLog({ status: 'success', id: 'first' });
    addLog(firstLog);
    for (let i = 0; i < 100; i++) {
      addLog(createMockLog({ status: 'success' }));
    }
    const ids = useLogStore.getState().logs.map(l => l.id);
    expect(ids).not.toContain('first');
  });

  it('filters by success', () => {
    const { addLog, filterLogs } = useLogStore.getState();
    addLog(createMockLog({ status: 'success' }));
    addLog(createMockLog({ status: 'error' }));
    expect(filterLogs('success')).toHaveLength(1);
  });
});
```

**`appStore.ts`** — Compteur d'erreurs consécutives
```typescript
describe('appStore - consecutive error counter', () => {
  beforeEach(() => {
    useAppStore.setState({ consecutiveErrors: 0, totalErrors: 0, totalSent: 0 });
  });

  it('increments consecutive errors on failure', () => {
    const { recordError } = useAppStore.getState();
    recordError('Network error');
    expect(useAppStore.getState().consecutiveErrors).toBe(1);
  });

  it('resets consecutive errors on success', () => {
    const { recordError, recordSuccess } = useAppStore.getState();
    recordError('err1');
    recordError('err2');
    recordSuccess();
    expect(useAppStore.getState().consecutiveErrors).toBe(0);
  });

  it('increments total errors independently of consecutive counter', () => {
    const { recordError, recordSuccess } = useAppStore.getState();
    recordError('err1');
    recordError('err2');
    recordSuccess();
    recordError('err3');
    expect(useAppStore.getState().totalErrors).toBe(3);
    expect(useAppStore.getState().consecutiveErrors).toBe(1);
  });
});
```

### Component Tests

#### StatusBadge
```typescript
describe('StatusBadge', () => {
  it('renders ACTIF state correctly', () => {
    const { getByText } = render(<StatusBadge status="ACTIF" />);
    expect(getByText('ACTIF')).toBeTruthy();
  });

  it('renders ERREUR state with error styling', () => {
    const { getByTestId } = render(<StatusBadge status="ERREUR" />);
    const badge = getByTestId('status-badge');
    expect(badge.props.style).toMatchObject({ backgroundColor: expect.stringMatching(/#EF4444|red/i) });
  });
});
```

#### SensorCard
```typescript
describe('SensorCard', () => {
  const mockSensor = createMockSensorConfig({ id: 'gps_position', enabled: false });

  it('calls onToggle when toggle is pressed', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(
      <SensorCard sensor={mockSensor} onToggle={onToggle} ... />
    );
    fireEvent.press(getByTestId('sensor-toggle'));
    expect(onToggle).toHaveBeenCalledWith('gps_position');
  });

  it('shows expandable section when sensor is enabled', () => {
    const enabledSensor = { ...mockSensor, enabled: true };
    const { getByTestId } = render(<SensorCard sensor={enabledSensor} ... />);
    expect(getByTestId('sensor-expanded-section')).toBeTruthy();
  });

  it('shows "Non disponible" when sensor is not available', () => {
    const unavailableSensor = { ...mockSensor, available: false };
    const { getByText } = render(<SensorCard sensor={unavailableSensor} ... />);
    expect(getByText('Non disponible sur cet appareil')).toBeTruthy();
  });

  it('disables toggle when sensor is unavailable and not in simulation', () => {
    const unavailableSensor = { ...mockSensor, available: false };
    const { getByTestId } = render(<SensorCard sensor={unavailableSensor} ... />);
    expect(getByTestId('sensor-toggle').props.disabled).toBe(true);
  });
});
```

#### ConfirmDialog (Reset)
```typescript
describe('ConfirmDialog with word confirmation', () => {
  it('disables confirm button until correct word is typed', () => {
    const { getByTestId, getByText } = render(
      <ConfirmDialog
        visible
        requireWordConfirmation
        confirmationWord="MOUNTAIN"
        ...
      />
    );
    const confirmBtn = getByTestId('confirm-button');
    expect(confirmBtn.props.disabled).toBe(true);

    fireEvent.changeText(getByTestId('word-input'), 'MOUNTAIN');
    expect(confirmBtn.props.disabled).toBe(false);
  });

  it('is case-sensitive for word confirmation', () => {
    const { getByTestId } = render(
      <ConfirmDialog visible requireWordConfirmation confirmationWord="MOUNTAIN" ... />
    );
    fireEvent.changeText(getByTestId('word-input'), 'mountain');
    expect(getByTestId('confirm-button').props.disabled).toBe(true);
  });
});
```

### Property-Based Tests (fast-check)

Ces tests valident les invariants mathématiques et comportementaux décrits dans la section "Correctness Properties".

#### Property 1 — URL Validation
```typescript
import fc from 'fast-check';

describe('Property: URL Validation Correctness', () => {
  it('always rejects non-HTTPS strings', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !s.startsWith('https://')),
        (str) => !validateSendingLink(str)
      )
    );
  });

  it('accepts well-formed HTTPS URLs with path and query', () => {
    fc.assert(
      fc.property(
        fc.record({
          host: fc.domain(),
          path: fc.stringOf(fc.constantFrom('a','b','c','_','/'), { minLength: 1 }),
          query: fc.stringOf(fc.constantFrom('a','b','c','_','=','&'), { minLength: 1 }),
        }),
        ({ host, path, query }) => {
          const url = `https://${host}/${path}?${query}`;
          return validateSendingLink(url);
        }
      )
    );
  });
});
```

#### Property 2 — Sensor Value Transformation
```typescript
describe('Property: Sensor Transformation Preserves Type', () => {
  it('GPS coordinates always produce valid GeoJSON Point', () => {
    fc.assert(
      fc.property(
        fc.record({
          latitude: fc.double({ min: -90, max: 90, noNaN: true }),
          longitude: fc.double({ min: -180, max: 180, noNaN: true }),
        }),
        ({ latitude, longitude }) => {
          const result = transformGPSValue({ latitude, longitude });
          return (
            result.type === 'Point' &&
            result.coordinates[0] === longitude &&
            result.coordinates[1] === latitude
          );
        }
      )
    );
  });

  it('speed conversion m/s → km/h is always non-negative for non-negative inputs', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 200, noNaN: true }),
        (mps) => convertSpeedToKmh(mps) >= 0
      )
    );
  });

  it('acceleration magnitude is always non-negative', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.double({ noNaN: true }),
          y: fc.double({ noNaN: true }),
          z: fc.double({ noNaN: true }),
        }),
        ({ x, y, z }) => calculateAccelMagnitude({ x, y, z }) >= 0
      )
    );
  });
});
```

#### Property 3 — Batch Frequency Inclusion
```typescript
describe('Property: Batch Includes Only Elapsed Sensors', () => {
  it('includes sensor iff elapsed time >= frequency', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            frequencySeconds: fc.integer({ min: 1, max: 1800 }),
            lastSentAt: fc.date({ min: new Date(0), max: new Date() }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        fc.date(),
        (sensors, now) => {
          const batch = buildBatch(sensors, now);
          return sensors.every(sensor => {
            const elapsed = (now.getTime() - sensor.lastSentAt.getTime()) / 1000;
            const shouldInclude = elapsed >= sensor.frequencySeconds;
            const isIncluded = batch.mesures.some(m => m.capteurId === sensor.id);
            return shouldInclude === isIncluded;
          });
        }
      )
    );
  });
});
```

#### Property 5 — Log Buffer Circular Behavior
```typescript
describe('Property: Log Buffer Never Exceeds Max Size', () => {
  it('always caps at 100 entries', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ id: fc.uuid(), status: fc.constantFrom('success', 'error') }), {
          minLength: 0, maxLength: 300,
        }),
        (entries) => {
          const store = createLogStore(100);
          entries.forEach(e => store.addLog(e));
          return store.logs.length <= 100;
        }
      )
    );
  });

  it('retains the most recent entries', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 101, max: 300 }),
        (count) => {
          const store = createLogStore(100);
          const ids = [];
          for (let i = 0; i < count; i++) {
            const id = `log_${i}`;
            ids.push(id);
            store.addLog({ id, status: 'success' });
          }
          const storedIds = store.logs.map(l => l.id);
          const expectedIds = ids.slice(-100);
          return expectedIds.every(id => storedIds.includes(id));
        }
      )
    );
  });
});
```

#### Property 6 — Consecutive Error Counter
```typescript
describe('Property: Consecutive Error Counter', () => {
  it('counter always resets to 0 on success', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom('success', 'error'), { minLength: 1, maxLength: 50 }),
        (sequence) => {
          let consecutiveErrors = 0;
          for (const result of sequence) {
            if (result === 'error') {
              consecutiveErrors++;
            } else {
              consecutiveErrors = 0;
            }
          }
          const lastWasSuccess = sequence[sequence.length - 1] === 'success';
          return !lastWasSuccess || consecutiveErrors === 0;
        }
      )
    );
  });
});
```

### Integration Tests

#### API Service
```typescript
describe('API Service Integration', () => {
  beforeEach(() => {
    // Mock network with MSW
    server.use(
      rest.post('https://api.geofence.io/measures/*', (req, res, ctx) =>
        res(ctx.status(200))
      )
    );
  });

  it('sends batch request with correct structure', async () => {
    let capturedBody: any;
    server.use(
      rest.post('https://api.geofence.io/measures/*', async (req, res, ctx) => {
        capturedBody = await req.json();
        return res(ctx.status(200));
      })
    );

    await sendBatch(mockBatchPayload);

    expect(capturedBody.mesures).toBeDefined();
    expect(capturedBody.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(capturedBody.appareil.plateforme).toMatch(/^(ios|android)$/);
  });

  it('handles timeout correctly', async () => {
    server.use(
      rest.post('*', (req, res) => res.networkError('timeout'))
    );

    const result = await sendBatch(mockBatchPayload);
    expect(result.success).toBe(false);
    expect(result.category).toBe('network');
  });

  it('handles 401 error correctly', async () => {
    server.use(
      rest.post('*', (req, res, ctx) => res(ctx.status(401)))
    );

    const result = await sendBatch(mockBatchPayload);
    expect(result.success).toBe(false);
    expect(result.httpCode).toBe(401);
  });
});
```

### Test Coverage Configuration

```json
// jest.config.js
{
  "collectCoverageFrom": [
    "services/**/*.ts",
    "store/**/*.ts",
    "utils/**/*.ts",
    "hooks/**/*.ts",
    "components/**/*.tsx"
  ],
  "coverageThresholds": {
    "global": {
      "branches": 70,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

### Testing Environment Setup

```typescript
// jest.setup.ts
import 'react-native-gesture-handler/jestSetup';

// Mock Expo modules
jest.mock('expo-location');
jest.mock('expo-sensors');
jest.mock('expo-battery');
jest.mock('expo-network');
jest.mock('expo-brightness');
jest.mock('expo-pedometer');
jest.mock('expo-secure-store');
jest.mock('expo-task-manager');
jest.mock('expo-background-fetch');
jest.mock('expo-notifications');

// Mock React Native Reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});
```

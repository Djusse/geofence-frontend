# Design Document: Yowfencer Frontend

## Overview

The Yowfencer Frontend is a modern web application built with React and TypeScript that provides a user interface for the Yowfencer intelligent monitoring system. The application enables users to monitor physical objects in real-time, configure alert rules, receive notifications, and manage their subscriptions through an intuitive, responsive interface.

### Key Design Goals

1. **Real-time Monitoring**: Provide live visualization of object parameters with interactive charts and maps
2. **Role-based Access**: Support three distinct user roles (SuperAdmin, Plateforme_Admin, Individual_User) with appropriate feature sets
3. **Responsive Design**: Ensure optimal user experience across desktop, tablet, and mobile devices
4. **Accessibility**: Comply with WCAG 2.1 AA standards for inclusive design
5. **Performance**: Maintain fast load times and smooth interactions even with large datasets
6. **Security**: Implement robust authentication, authorization, and data protection measures

### Research Summary

Based on the requirements analysis, several key research areas were identified:

1. **Real-time Data Visualization**: Research needed for optimal charting libraries that support time-series data, geospatial mapping, and real-time updates
2. **Authentication & Authorization**: Research needed for JWT-based auth with role-based permissions in React
3. **State Management**: Research needed for managing complex application state with real-time updates
4. **API Integration**: Research needed for efficient integration with the Geofence_System backend API
5. **Performance Optimization**: Research needed for handling large datasets and real-time updates efficiently

### Key Findings from Research

**Real-time Visualization Libraries**:
- **Chart.js** with **react-chartjs-2**: Excellent for time-series charts with real-time updates
- **Leaflet** with **react-leaflet**: Industry standard for interactive maps with geospatial data
- **Recharts**: Lightweight React charting library with good TypeScript support
- **Mapbox GL JS**: Alternative for advanced mapping features with 3D capabilities

**State Management**:
- **React Context + useReducer**: Suitable for medium complexity applications
- **Redux Toolkit**: Recommended for complex state with real-time updates and middleware needs
- **Zustand**: Lightweight alternative for simpler state management
- **React Query**: Excellent for server state management and caching

**Authentication & Authorization**:
- **JWT tokens** with secure storage in HTTP-only cookies
- **Role-based access control (RBAC)** with route guards and component-level permissions
- **Auth0** or **Clerk** for production-ready authentication solutions

**Performance Optimization**:
- **React.lazy()** and **Suspense** for code splitting
- **Virtualized lists** for large datasets (react-window or react-virtualized)
- **WebSocket connections** for real-time updates with fallback to polling
- **Service Workers** for offline capabilities and caching

**UI Component Libraries**:
- **Material-UI (MUI)**: Comprehensive component library with good accessibility
- **Ant Design**: Enterprise-grade components with extensive features
- **Chakra UI**: Accessible, composable components with good customization
- **Tailwind CSS**: Utility-first CSS framework for custom designs

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Yowfencer Frontend                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐   │
│  │   UI Layer  │  │ State Layer │  │   Service Layer   │   │
│  │  Components │  │   Contexts   │  │   API Clients     │   │
│  │   Layouts   │  │   Reducers   │  │   WebSockets      │   │
│  │   Routing   │  │   Selectors  │  │   Caching         │   │
│  └─────────────┘  └─────────────┘  └───────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    Geofence_System API                       │
│                    (Backend Service)                         │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Core Framework**:
- **Next.js 14+ (App Router)**: Full-stack React framework with SSR/SSG
- **TypeScript 5+**: Type safety and developer experience
- **React 18+**: Modern React with concurrent features

**State Management**:
- **Redux Toolkit**: Predictable state container for complex client state
- **TanStack Query (React Query)**: Server state management and caching
- **React Context**: Local component state

**UI & Styling**:
- **Shadcn/ui**: Accessible, customizable component library
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Primitives for accessible components
- **Lucide React**: Icon library

**Real-time Features**:
- **HTTP Polling**: Client-side polling for real-time updates (MVP)
- **Server-Sent Events (SSE)**: Optional for server push notifications
- **Recharts**: Lightweight React charting library
- **Mapbox GL JS** or **Leaflet**: Interactive geospatial mapping

**Testing**:
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing
- **Cypress**: End-to-end testing
- **MSW (Mock Service Worker)**: API mocking
- **axe-core**: Accessibility testing

**Build & Deployment**:
- **Next.js Build**: Optimized production builds
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **GitHub Actions**: CI/CD pipeline
- **Vercel**: Recommended deployment platform

### Application Structure (Next.js App Router)

```
app/
├── (auth)/              # Authentication layout group
│   ├── login/           # Login page
│   ├── register/        # Registration page
│   └── layout.tsx       # Auth layout
├── (dashboard)/         # Dashboard layout group
│   ├── page.tsx         # Dashboard page
│   ├── objects/         # Object management
│   │   ├── page.tsx     # Objects list
│   │   ├── [id]/        # Object details
│   │   │   ├── page.tsx # Object details page
│   │   │   └── edit/    # Edit object
│   │   └── new/         # Create new object
│   ├── monitoring/      # Real-time monitoring
│   ├── alerts/          # Alert center
│   ├── devices/         # Device management
│   ├── subscription/    # Subscription management
│   ├── profile/         # User profile
│   └── layout.tsx       # Dashboard layout
├── (admin)/             # Admin layout group
│   ├── plateforme/    # Plateforme admin
│   ├── platform/        # SuperAdmin platform
│   └── layout.tsx       # Admin layout
├── (marketing)/         # Marketing pages (SSR/SSG)
│   ├── page.tsx         # Homepage
│   ├── pricing/         # Pricing page
│   ├── features/        # Features page
│   └── layout.tsx       # Marketing layout
├── api/                 # API routes (if needed)
│   ├── webhook/         # Webhook endpoints
│   └── proxy/           # API proxy routes
├── components/          # Reusable UI components
│   ├── ui/              # Shadcn/ui components
│   ├── layout/          # Layout components
│   ├── dashboard/       # Dashboard components
│   ├── objects/         # Object management
│   ├── monitoring/      # Monitoring visualizations
│   └── alerts/          # Alert components
├── lib/                 # Utilities and libraries
│   ├── api/             # API clients
│   ├── auth/            # Authentication
│   ├── utils/           # Utility functions
│   └── constants/       # Application constants
├── store/               # Redux store
│   ├── slices/          # Redux slices
│   └── selectors/       # Redux selectors
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
└── styles/              # Global styles
```

### Next.js Specific Features

**App Router Benefits**:
- **File-based routing**: Intuitive route structure
- **Server Components**: Reduced client bundle size
- **Streaming**: Progressive content loading
- **SEO Optimization**: SSR for marketing pages, SSG for static content
- **Image Optimization**: Built-in next/image component
- **API Routes**: Serverless functions for backend logic

**Rendering Strategies**:
- **SSR (Server-Side Rendering)**: Marketing pages for SEO
- **SSG (Static Site Generation)**: Pricing, documentation pages
- **CSR (Client-Side Rendering)**: Dashboard and admin interfaces
- **ISR (Incremental Static Regeneration)**: Frequently updated content

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthService
    participant BackendAPI

    User->>Frontend: Enter credentials
    Frontend->>AuthService: Submit login request
    AuthService->>BackendAPI: Authenticate user
    BackendAPI-->>AuthService: Return JWT token
    AuthService-->>Frontend: Store token, set user context
    Frontend-->>User: Redirect to dashboard
    
    Note over Frontend,BackendAPI: Token included in all subsequent requests
    Frontend->>BackendAPI: API request with JWT
    BackendAPI-->>Frontend: Authorized response
```

### Real-time Data Flow (HTTP Polling)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant PollingService
    participant BackendAPI
    participant Device

    Note over Frontend,PollingService: Initialization
    Frontend->>PollingService: Start polling intervals
    PollingService->>PollingService: Configure intervals per parameter
    
    Note over Device,BackendAPI: Device sends data (HTTP polling)
    Device->>BackendAPI: Send measurement data (5s to 1h intervals)
    
    Note over Frontend,BackendAPI: Frontend polls for updates
    loop Polling intervals
        PollingService->>BackendAPI: GET /measurements/latest
        BackendAPI-->>PollingService: Return latest measurements
        PollingService->>Frontend: Update Redux store
        Frontend->>Frontend: Re-render visualizations
        Frontend-->>User: Display updated data
    end
    
    Note over Frontend,PollingService: Optional SSE upgrade
    Frontend->>BackendAPI: Connect SSE stream
    BackendAPI-->>Frontend: Push updates via SSE
```

### Real-time Strategy

**HTTP Polling (MVP)**:
- **Simple implementation**: setInterval with API calls
- **Configurable intervals**: Based on parameter criticality
- **Efficient batching**: Multiple parameters in single request
- **Error handling**: Exponential backoff on failures

**Server-Sent Events (Optional)**:
- **Unidirectional push**: Server to client only
- **Automatic reconnection**: Built-in reconnection logic
- **Event types**: Measurement updates, alerts, device status
- **Fallback to polling**: If SSE not supported

**Polling Configuration**:
```typescript
interface PollingConfig {
  // Critical parameters (position, status)
  critical: {
    interval: 5000, // 5 seconds
    retryCount: 3,
    retryDelay: 1000
  },
  // Standard parameters (temperature, fuel)
  standard: {
    interval: 30000, // 30 seconds
    retryCount: 2,
    retryDelay: 2000
  },
  // Non-critical parameters
  lowPriority: {
    interval: 300000, // 5 minutes
    retryCount: 1,
    retryDelay: 5000
  }
}
```

## Components and Interfaces

### Core Components

#### 1. Authentication Components
- **LoginForm**: Handles user authentication with email/password
- **RegisterForm**: New user registration with validation
- **PasswordReset**: Password recovery flow
- **TwoFactorAuth**: Multi-factor authentication component

#### 2. Layout Components
- **AppLayout**: Main application layout with header and sidebar
- **Header**: Top navigation with user menu and notifications
- **Sidebar**: Navigation menu with role-based items
- **Breadcrumbs**: Navigation breadcrumbs for deep hierarchies

#### 3. Dashboard Components
- **StatsCard**: Display key statistics with trends
- **ActivityTimeline**: Recent activity feed
- **QuickActions**: Common action shortcuts
- **UsageWidget**: Subscription usage visualization

#### 4. Object Management Components
- **ObjectList**: Paginated list of monitored objects
- **ObjectCard**: Compact object display card
- **ObjectForm**: Create/edit object form
- **ObjectDetails**: Tabbed object details view

#### 5. Parameter Configuration Components
- **ParameterForm**: Base parameter configuration form
- **NumericalParameterForm**: Numerical parameter configuration
- **GeospatialParameterForm**: Geospatial parameter configuration
- **StringParameterForm**: String parameter configuration
- **ThresholdEditor**: Numerical threshold configuration
- **ZoneEditor**: Geospatial zone configuration
- **RouteEditor**: Predefined route configuration

#### 6. Real-time Monitoring Components
- **TimeSeriesChart**: Interactive time-series visualization
- **GeospatialMap**: Interactive map with object positions
- **ParameterDashboard**: Multi-parameter monitoring dashboard
- **LiveDataFeed**: Real-time data stream display

#### 7. Alert Management Components
- **AlertList**: Filterable list of alerts
- **AlertCard**: Individual alert display
- **AlertFilters**: Advanced filtering controls
- **AlertStatistics**: Alert frequency and trends

#### 8. Device Management Components
- **DeviceStatus**: Device connectivity status
- **ApiKeyDisplay**: Secure API key display
- **IntegrationExamples**: Code examples for device integration
- **DeviceTroubleshooting**: Diagnostic tools for device issues

### Component Interfaces

#### Authentication Interfaces
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'superadmin' | 'plateforme_admin' | 'individual_user';
  plateformeId?: string;
  preferences: UserPreferences;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}
```

#### Object Management Interfaces
```typescript
interface MonitoredObject {
  id: string;
  name: string;
  description?: string;
  type: string;
  plateformeId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  parameters: Parameter[];
  devices: Device[];
  alerts: Alert[];
}

interface Parameter {
  id: string;
  objectId: string;
  name: string;
  type: 'numerical' | 'geospatial' | 'string';
  unit?: string;
  thresholds?: Threshold[];
  zones?: GeospatialZone[];
  allowedValues?: string[];
  createdAt: string;
  updatedAt: string;
}
```

#### Real-time Data Interfaces
```typescript
interface Measurement {
  id: string;
  parameterId: string;
  objectId: string;
  value: MeasurementValue;
  timestamp: string;
  deviceId: string;
  status: 'normal' | 'warning' | 'critical';
}

type MeasurementValue = number | string | GeoPoint;

interface GeoPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
}

interface RealTimeUpdate {
  type: 'measurement' | 'alert' | 'status' | 'device';
  data: Measurement | Alert | DeviceStatus;
  timestamp: string;
  source: 'polling' | 'sse' | 'manual';
}

// Polling response
interface PollingResponse {
  measurements: Measurement[];
  alerts?: Alert[];
  deviceStatuses?: DeviceStatus[];
  timestamp: string;
  nextPoll?: number; // Suggested next poll interval
}
```

### Service Interfaces

#### API Service
```typescript
interface ApiService {
  // Authentication
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  logout(): Promise<void>;
  refreshToken(): Promise<AuthResponse>;
  
  // Objects
  getObjects(params: PaginationParams): Promise<PagedResponse<MonitoredObject>>;
  createObject(object: CreateObjectRequest): Promise<MonitoredObject>;
  updateObject(id: string, updates: UpdateObjectRequest): Promise<MonitoredObject>;
  deleteObject(id: string): Promise<void>;
  
  // Parameters
  getParameters(objectId: string): Promise<Parameter[]>;
  createParameter(parameter: CreateParameterRequest): Promise<Parameter>;
  updateParameter(id: string, updates: UpdateParameterRequest): Promise<Parameter>;
  
  // Measurements
  getMeasurements(params: MeasurementQueryParams): Promise<PagedResponse<Measurement>>;
  streamMeasurements(params: StreamParams): WebSocket;
  
  // Alerts
  getAlerts(params: AlertQueryParams): Promise<PagedResponse<Alert>>;
  markAlertAsRead(id: string): Promise<Alert>;
  
  // Devices
  getDevices(objectId: string): Promise<Device[]>;
  regenerateApiKey(deviceId: string): Promise<Device>;
  
  // Subscriptions
  getSubscription(): Promise<Subscription>;
  updateSubscription(planId: string): Promise<Subscription>;
}
```

#### Polling Service
```typescript
interface PollingService {
  // Start polling for specific parameters
  startPolling(params: PollingParams): string;
  
  // Stop polling for a specific subscription
  stopPolling(subscriptionId: string): void;
  
  // Update polling configuration
  updateConfig(config: PollingConfig): void;
  
  // Get current polling status
  getStatus(): PollingStatus;
  
  // Manually trigger a poll
  pollNow(subscriptionId?: string): Promise<void>;
}

interface PollingParams {
  parameterIds: string[];
  interval: number; // milliseconds
  onUpdate: (data: Measurement[]) => void;
  onError?: (error: Error) => void;
}

interface PollingConfig {
  baseUrl: string;
  defaultInterval: number;
  maxRetries: number;
  retryDelay: number;
  batchSize: number;
}

interface PollingStatus {
  activeSubscriptions: number;
  lastPollTime: string | null;
  nextPollTime: string | null;
  errors: PollingError[];
}

// Server-Sent Events Service (Optional)
interface SSEService {
  connect(): Promise<void>;
  disconnect(): void;
  subscribe(eventType: string, callback: (data: any) => void): string;
  unsubscribe(subscriptionId: string): void;
  isConnected(): boolean;
  reconnect(): Promise<void>;
}
```

## Data Models

### Core Data Models

#### User Model
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  plateformeId?: string;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  
  // Relationships
  plateforme?: Plateforme;
  objects?: MonitoredObject[];
  alerts?: Alert[];
}

type UserRole = 'superadmin' | 'plateforme_admin' | 'individual_user';

interface UserPreferences {
  language: string;
  timezone: string;
  emailNotifications: boolean;
  dailySummary: boolean;
  theme: 'light' | 'dark' | 'auto';
}
```

#### Plateforme Model
```typescript
interface Plateforme {
  id: string;
  name: string;
  description?: string;
  contactEmail: string;
  subscriptionPlanId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Relationships
  users?: User[];
  templates?: ObjectTemplate[];
  webhookConfig?: WebhookConfig;
}

interface ObjectTemplate {
  id: string;
  plateformeId: string;
  name: string;
  description?: string;
  parameterTypes: ParameterTypeDefinition[];
  createdAt: string;
  updatedAt: string;
}

interface ParameterTypeDefinition {
  name: string;
  type: 'numerical' | 'geospatial' | 'string';
  required: boolean;
  unit?: string;
  defaultThresholds?: Threshold[];
  defaultZones?: GeospatialZone[];
}
```

#### Monitored Object Model
```typescript
interface MonitoredObject {
  id: string;
  name: string;
  description?: string;
  type: string;
  userId: string;
  plateformeId?: string;
  status: 'active' | 'inactive' | 'warning';
  createdAt: string;
  updatedAt: string;
  lastMeasurementAt?: string;
  
  // Relationships
  user?: User;
  plateforme?: Plateforme;
  parameters?: Parameter[];
  devices?: Device[];
  alerts?: Alert[];
  measurements?: Measurement[];
}

interface Parameter {
  id: string;
  objectId: string;
  name: string;
  type: ParameterType;
  unit?: string;
  description?: string;
  thresholds?: Threshold[];
  zones?: GeospatialZone[];
  allowedValues?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Relationships
  object?: MonitoredObject;
  measurements?: Measurement[];
  alerts?: Alert[];
}

type ParameterType = 'numerical' | 'geospatial' | 'string';
```

#### Measurement and Alert Models
```typescript
interface Measurement {
  id: string;
  parameterId: string;
  objectId: string;
  deviceId: string;
  value: MeasurementValue;
  timestamp: string;
  status: 'normal' | 'warning' | 'critical';
  metadata?: Record<string, any>;
  
  // Relationships
  parameter?: Parameter;
  object?: MonitoredObject;
  device?: Device;
}

type MeasurementValue = number | string | GeoPoint;

interface GeoPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  timestamp?: string;
}

interface Alert {
  id: string;
  parameterId: string;
  objectId: string;
  userId: string;
  type: 'threshold' | 'zone' | 'value' | 'device';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  data: AlertData;
  isRead: boolean;
  triggeredAt: string;
  resolvedAt?: string;
  
  // Relationships
  parameter?: Parameter;
  object?: MonitoredObject;
  user?: User;
}

interface AlertData {
  threshold?: Threshold;
  zone?: GeospatialZone;
  value?: MeasurementValue;
  expectedValue?: MeasurementValue;
  deviceStatus?: DeviceStatus;
}
```

#### Device Model
```typescript
interface Device {
  id: string;
  objectId: string;
  name: string;
  type: string;
  apiKey: string;
  status: 'active' | 'inactive' | 'error';
  lastMeasurementAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // Relationships
  object?: MonitoredObject;
  measurements?: Measurement[];
}

interface DeviceStatus {
  deviceId: string;
  status: 'online' | 'offline' | 'error';
  lastSeen: string;
  batteryLevel?: number;
  signalStrength?: number;
  errors?: string[];
}
```

#### Subscription Model
```typescript
interface Subscription {
  id: string;
  userId?: string;
  plateformeId?: string;
  planId: string;
  status: 'active' | 'suspended' | 'cancelled';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  limits: SubscriptionLimits;
  usage: SubscriptionUsage;
  createdAt: string;
  updatedAt: string;
  
  // Relationships
  user?: User;
  plateforme?: Plateforme;
  plan?: SubscriptionPlan;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billingPeriod: 'monthly' | 'yearly';
  limits: SubscriptionLimits;
  features: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionLimits {
  maxObjects: number;
  maxParametersPerObject: number;
  maxDevices: number;
  dataRetentionDays: number;
  maxAlertsPerDay: number;
  maxUsers?: number; // For plateforme plans
  apiRateLimit: number;
}

interface SubscriptionUsage {
  objects: number;
  parameters: number;
  devices: number;
  alertsToday: number;
  apiCallsToday: number;
}
```

### Configuration Models

#### Threshold Configuration
```typescript
interface Threshold {
  id: string;
  parameterId: string;
  type: 'min' | 'max' | 'range' | 'trend';
  value: number;
  secondaryValue?: number; // For range thresholds
  severity: 'warning' | 'critical';
  duration?: number; // For trend detection
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### Geospatial Configuration
```typescript
interface GeospatialZone {
  id: string;
  parameterId: string;
  name: string;
  type: 'circle' | 'polygon' | 'route';
  rules: ZoneRule[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ZoneRule {
  type: 'entry' | 'exit' | 'inside' | 'outside';
  action: 'alert' | 'log' | 'both';
  severity: 'info' | 'warning' | 'critical';
}

interface CircleZone {
  center: GeoPoint;
  radius: number; // in meters
}

interface PolygonZone {
  vertices: GeoPoint[];
}

interface Route {
  waypoints: RouteWaypoint[];
  tolerance: number; // in meters
}

interface RouteWaypoint {
  position: GeoPoint;
  order: number;
  expectedTime?: string;
}
```

### State Management Models

#### Application State
```typescript
interface AppState {
  auth: AuthState;
  user: UserState;
  objects: ObjectsState;
  parameters: ParametersState;
  measurements: MeasurementsState;
  alerts: AlertsState;
  devices: DevicesState;
  subscriptions: SubscriptionsState;
  ui: UIState;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

interface ObjectsState {
  items: MonitoredObject[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;
  pagination: Pagination;
  filters: ObjectFilters;
}

interface MeasurementsState {
  byParameterId: Record<string, Measurement[]>;
  realTimeUpdates: RealTimeUpdate[];
  isLoading: boolean;
  error: string | null;
}

interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  notifications: Notification[];
  modals: ModalState[];
  loadingStates: Record<string, boolean>;
}
```

### API Request/Response Models

#### Pagination
```typescript
interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface PagedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

#### Filter Models
```typescript
interface ObjectFilters {
  search?: string;
  type?: string;
  status?: string;
  dateRange?: DateRange;
}

interface MeasurementQueryParams {
  parameterId: string;
  startDate: string;
  endDate: string;
  interval?: 'raw' | 'minute' | 'hour' | 'day';
  limit?: number;
}

interface AlertQueryParams {
  objectId?: string;
  parameterId?: string;
  severity?: string;
  isRead?: boolean;
  startDate?: string;
  endDate?: string;
}
```

This completes the initial design sections. Next, I need to assess PBT applicability and proceed with the Correctness Properties section.

## Correctness Properties

*Note: Property-Based Testing (PBT) is not the primary testing strategy for this frontend application. The Yowfencer Frontend is primarily a UI application with significant integration components, real-time data visualization, and user interaction logic. While some pure functions (data transformations, validation logic, state reducers) could benefit from property-based testing, the majority of the application requires different testing approaches:*

- **UI Components**: Snapshot tests and component tests with React Testing Library
- **User Interactions**: Integration tests and E2E tests
- **API Integration**: Mock-based unit tests and integration tests
- **Real-time Features**: WebSocket integration tests

*Therefore, this section focuses on the testing strategies that are most appropriate for this type of application rather than property-based testing properties.*

### Key Testing Focus Areas

1. **Component Behavior**: Verify UI components render correctly and respond to user interactions
2. **State Management**: Ensure application state updates correctly in response to actions
3. **API Integration**: Validate proper handling of API requests and responses
4. **Authentication Flow**: Test secure authentication and authorization
5. **Real-time Updates**: Verify WebSocket connections and real-time data handling
6. **Form Validation**: Test input validation and user feedback
7. **Accessibility**: Ensure WCAG 2.1 AA compliance
8. **Performance**: Validate application performance under various conditions

## Error Handling

### Error Classification

#### 1. Authentication Errors
- **Invalid credentials**: Display user-friendly message without revealing security details
- **Expired session**: Redirect to login with appropriate message
- **Permission denied**: Show role-based access explanation

#### 2. API Errors
- **Network errors**: Provide retry options and offline fallback
- **Rate limiting**: Display wait time and suggest reducing frequency
- **Validation errors**: Show field-specific error messages
- **Server errors**: Display generic error with support contact

#### 3. Data Errors
- **Invalid data format**: Validate and sanitize inputs
- **Missing required fields**: Highlight required fields
- **Data consistency errors**: Provide data recovery options

#### 4. Real-time Errors
- **Polling failures**: Exponential backoff and retry logic
- **Network connectivity issues**: Offline mode with local caching
- **Data synchronization conflicts**: Timestamp-based conflict resolution
- **Out-of-order updates**: Sequence numbers for ordering
- **SSE connection loss**: Automatic reconnection with backoff

### Error Handling Strategy

#### Client-Side Error Boundaries
```typescript
// Global error boundary for unexpected errors
class GlobalErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    // Log error to monitoring service
    logErrorToService(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

#### API Error Handling
```typescript
// Centralized API error handler
class ApiErrorHandler {
  static handleError(error: ApiError): UserFriendlyError {
    if (error.status === 401) {
      return {
        message: 'Your session has expired. Please log in again.',
        action: 'redirectToLogin',
        severity: 'warning'
      };
    }
    
    if (error.status === 403) {
      return {
        message: 'You don\'t have permission to perform this action.',
        action: 'showPermissions',
        severity: 'error'
      };
    }
    
    if (error.status === 429) {
      return {
        message: 'Too many requests. Please try again in a few minutes.',
        action: 'retryLater',
        severity: 'warning'
      };
    }
    
    // Default error
    return {
      message: 'Something went wrong. Please try again or contact support.',
      action: 'retry',
      severity: 'error'
    };
  }
}
```

#### Real-time Error Recovery
```typescript
// Polling service with error recovery
class PollingManager {
  private retryAttempts = 0;
  private maxRetryAttempts = 3;
  private currentInterval: number;
  
  constructor(private config: PollingConfig) {
    this.currentInterval = config.defaultInterval;
  }
  
  async startPolling(params: PollingParams) {
    try {
      await this.executePoll(params);
      this.retryAttempts = 0;
      this.currentInterval = this.config.defaultInterval;
      
      // Schedule next poll
      setTimeout(() => this.startPolling(params), this.currentInterval);
    } catch (error) {
      this.handlePollingError(error, params);
    }
  }
  
  private handlePollingError(error: Error, params: PollingParams) {
    if (this.retryAttempts < this.maxRetryAttempts) {
      // Exponential backoff
      const delay = Math.min(
        this.config.retryDelay * Math.pow(2, this.retryAttempts),
        30000
      );
      this.retryAttempts++;
      
      setTimeout(() => this.startPolling(params), delay);
    } else {
      // Fallback to longer interval
      this.currentInterval = Math.min(this.currentInterval * 2, 300000); // Max 5 minutes
      this.retryAttempts = 0;
      
      setTimeout(() => this.startPolling(params), this.currentInterval);
    }
  }
  
  private async executePoll(params: PollingParams) {
    const response = await fetch(`${this.config.baseUrl}/measurements/latest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parameterIds: params.parameterIds })
    });
    
    if (!response.ok) {
      throw new Error(`Polling failed: ${response.status}`);
    }
    
    const data = await response.json();
    params.onUpdate(data.measurements);
  }
}

// SSE Service with fallback to polling
class SSEServiceWithFallback {
  private sseConnected = false;
  private pollingManager: PollingManager;
  
  constructor(private sseUrl: string, pollingConfig: PollingConfig) {
    this.pollingManager = new PollingManager(pollingConfig);
  }
  
  async connect(params: PollingParams) {
    try {
      await this.connectSSE(params);
      this.sseConnected = true;
    } catch (error) {
      console.warn('SSE connection failed, falling back to polling');
      this.sseConnected = false;
      this.pollingManager.startPolling(params);
    }
  }
  
  private async connectSSE(params: PollingParams) {
    const eventSource = new EventSource(this.sseUrl);
    
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      params.onUpdate(data.measurements);
    };
    
    eventSource.onerror = () => {
      eventSource.close();
      throw new Error('SSE connection error');
    };
    
    // Store reference for cleanup
    this.eventSource = eventSource;
  }
}
```

### User Feedback for Errors

#### Error Display Components
- **Toast Notifications**: For transient errors that don't require user action
- **Inline Form Errors**: For validation errors in forms
- **Modal Dialogs**: For critical errors requiring user attention
- **Empty States**: For data loading errors with retry options
- **Loading Skeletons**: For better perceived performance during errors

#### Error Recovery Options
1. **Retry**: For transient network errors
2. **Refresh**: For stale data or session issues
3. **Contact Support**: For persistent or unknown errors
4. **Offline Mode**: For network connectivity issues
5. **Data Recovery**: For data corruption or loss

### Monitoring and Logging

#### Error Tracking
- **Client-side error logging** to centralized service (Sentry, LogRocket)
- **User action tracking** to reproduce errors
- **Performance monitoring** to detect degradation
- **Real-time alerting** for critical errors

#### Error Analytics
- **Error frequency and trends**
- **User impact analysis**
- **Root cause identification**
- **Resolution tracking**

## Testing Strategy

### Testing Pyramid

```
        ┌─────────────────┐
        │   E2E Tests     │  (10-20%)
        │  User workflows │
        └─────────────────┘
              ┌─────┐
              │     │
        ┌─────────────────┐
        │ Integration     │  (20-30%)
        │  Tests          │
        └─────────────────┘
              ┌─────┐
              │     │
        ┌─────────────────┐
        │   Unit Tests    │  (50-60%)
        │  Components &   │
        │   Utilities     │
        └─────────────────┘
```

### 1. Unit Testing

#### Component Unit Tests
- **Testing Library**: React Testing Library for component testing
- **Test Coverage**: Aim for 80%+ coverage on business logic
- **Mocking**: Jest mocks for external dependencies

```typescript
// Example: ObjectCard component test
describe('ObjectCard', () => {
  it('displays object name and status', () => {
    const object = {
      id: '1',
      name: 'Test Object',
      status: 'active',
      lastMeasurementAt: '2024-01-15T10:30:00Z'
    };
    
    render(<ObjectCard object={object} />);
    
    expect(screen.getByText('Test Object')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });
  
  it('calls onSelect when clicked', () => {
    const onSelect = jest.fn();
    const object = { id: '1', name: 'Test Object' };
    
    render(<ObjectCard object={object} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Test Object'));
    
    expect(onSelect).toHaveBeenCalledWith('1');
  });
});
```

#### Utility Function Tests
```typescript
// Example: Data transformation utility test
describe('formatMeasurementValue', () => {
  it('formats numerical values with units', () => {
    expect(formatMeasurementValue(25.5, '°C')).toBe('25.5 °C');
    expect(formatMeasurementValue(100, 'km/h')).toBe('100 km/h');
  });
  
  it('formats geospatial coordinates', () => {
    const point = { latitude: 40.7128, longitude: -74.0060 };
    expect(formatMeasurementValue(point, 'location')).toBe('40.7128° N, 74.0060° W');
  });
  
  it('handles string values', () => {
    expect(formatMeasurementValue('running', 'status')).toBe('Running');
  });
});
```

#### Reducer Tests
```typescript
// Example: Redux reducer test
describe('objectsReducer', () => {
  it('handles FETCH_OBJECTS_SUCCESS', () => {
    const initialState = { items: [], isLoading: true };
    const action = {
      type: 'FETCH_OBJECTS_SUCCESS',
      payload: [{ id: '1', name: 'Object 1' }]
    };
    
    const newState = objectsReducer(initialState, action);
    
    expect(newState.items).toHaveLength(1);
    expect(newState.isLoading).toBe(false);
    expect(newState.items[0].name).toBe('Object 1');
  });
});
```

### 2. Integration Testing

#### API Integration Tests
- **Mock Service Worker (MSW)**: For mocking API responses
- **Test Scenarios**: Happy path, error cases, edge cases
- **Authentication**: Test token handling and refresh

```typescript
// Example: API integration test with MSW
describe('Objects API integration', () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());
  
  it('fetches objects from API', async () => {
    server.use(
      rest.get('/api/objects', (req, res, ctx) => {
        return res(
          ctx.json([{ id: '1', name: 'Test Object' }]),
          ctx.set('X-Total-Count', '1')
        );
      })
    );
    
    const { result } = renderHook(() => useObjects());
    
    await waitFor(() => {
      expect(result.current.objects).toHaveLength(1);
      expect(result.current.objects[0].name).toBe('Test Object');
    });
  });
});
```

#### WebSocket Integration Tests
```typescript
// Example: WebSocket integration test
describe('RealTimeService', () => {
  let mockSocket: MockWebSocket;
  
  beforeEach(() => {
    mockSocket = new MockWebSocket('ws://localhost');
    RealTimeService.socket = mockSocket;
  });
  
  it('handles real-time measurement updates', () => {
    const callback = jest.fn();
    RealTimeService.subscribe('measurements', callback);
    
    const measurement = {
      parameterId: '1',
      value: 25.5,
      timestamp: '2024-01-15T10:30:00Z'
    };
    
    mockSocket.simulateMessage({
      type: 'measurement',
      data: measurement
    });
    
    expect(callback).toHaveBeenCalledWith(measurement);
  });
});
```

### 3. End-to-End Testing

#### Cypress E2E Tests
- **User Workflows**: Complete user journeys
- **Cross-browser Testing**: Chrome, Firefox, Safari
- **Visual Regression**: Screenshot comparisons

```typescript
// Example: Cypress E2E test
describe('Object Management', () => {
  beforeEach(() => {
    cy.login('test@example.com', 'password');
    cy.visit('/objects');
  });
  
  it('creates a new object', () => {
    cy.get('[data-testid="create-object-button"]').click();
    cy.get('[data-testid="object-name-input"]').type('New Test Object');
    cy.get('[data-testid="object-type-select"]').select('vehicle');
    cy.get('[data-testid="save-object-button"]').click();
    
    cy.contains('New Test Object').should('be.visible');
    cy.contains('Object created successfully').should('be.visible');
  });
  
  it('displays validation errors', () => {
    cy.get('[data-testid="create-object-button"]').click();
    cy.get('[data-testid="save-object-button"]').click();
    
    cy.contains('Name is required').should('be.visible');
    cy.contains('Type is required').should('be.visible');
  });
});
```

### 4. Specialized Testing

#### Accessibility Testing
- **axe-core**: Automated accessibility testing
- **Screen Reader Testing**: NVDA, VoiceOver compatibility
- **Keyboard Navigation**: Tab order and focus management
- **Color Contrast**: WCAG 2.1 AA compliance

```typescript
// Example: Accessibility test
describe('Accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<LoginForm />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  
  it('supports keyboard navigation', () => {
    render(<ObjectList objects={mockObjects} />);
    
    // Tab through interactive elements
    userEvent.tab();
    expect(screen.getByTestId('first-object')).toHaveFocus();
    
    userEvent.tab();
    expect(screen.getByTestId('second-object')).toHaveFocus();
  });
});
```

#### Performance Testing
- **Lighthouse CI**: Performance, accessibility, best practices
- **Bundle Size Analysis**: Webpack bundle analyzer
- **Load Testing**: Simulated user load
- **Memory Leak Detection**: React profiling

```typescript
// Example: Performance test
describe('Performance', () => {
  it('loads dashboard within 2 seconds', () => {
    const startTime = performance.now();
    render(<Dashboard />);
    const endTime = performance.now();
    
    expect(endTime - startTime).toBeLessThan(2000);
  });
  
  it('handles large object lists efficiently', () => {
    const largeObjectList = Array.from({ length: 1000 }, (_, i) => ({
      id: `object-${i}`,
      name: `Object ${i}`,
      status: 'active'
    }));
    
    render(<ObjectList objects={largeObjectList} />);
    
    // Virtualized list should render only visible items
    expect(screen.getAllByRole('listitem')).toHaveLength(20); // Only visible items
  });
});
```

#### Visual Regression Testing
- **Storybook**: Component documentation and visual testing
- **Chromatic**: Visual testing platform
- **Percy**: Visual testing and review

```typescript
// Example: Storybook story for visual testing
export default {
  title: 'Components/ObjectCard',
  component: ObjectCard,
};

export const Default = () => (
  <ObjectCard
    object={{
      id: '1',
      name: 'Test Object',
      status: 'active',
      lastMeasurementAt: '2024-01-15T10:30:00Z'
    }}
  />
);

export const WarningStatus = () => (
  <ObjectCard
    object={{
      id: '2',
      name: 'Warning Object',
      status: 'warning',
      lastMeasurementAt: '2024-01-15T09:45:00Z'
    }}
  />
);
```

### 5. Test Environment Configuration

#### Test Setup
```typescript
// jest.setup.js
import '@testing-library/jest-dom';
import { server } from './mocks/server';

// Establish API mocking before all tests
beforeAll(() => server.listen());

// Reset any request handlers between tests
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());

// Mock WebSocket
global.WebSocket = jest.fn(() => ({
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
}));
```

#### Test Utilities
```typescript
// test-utils.tsx
import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '../store';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </Provider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };
```

### 6. Continuous Testing Pipeline

#### GitHub Actions Workflow
```yaml
name: Test Suite
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run unit tests
      run: npm test -- --coverage
      
    - name: Run integration tests
      run: npm run test:integration
      
    - name: Run E2E tests
      run: npm run test:e2e
      
    - name: Run accessibility tests
      run: npm run test:a11y
      
    - name: Upload coverage
      uses: codecov/codecov-action@v2
      
    - name: Lighthouse CI
      run: npm run lhci
```

### 7. Test Coverage Goals

- **Unit Tests**: 80%+ coverage on business logic
- **Integration Tests**: Critical user flows and API interactions
- **E2E Tests**: Key user journeys (login, object management, monitoring)
- **Accessibility Tests**: 100% of components tested for WCAG compliance
- **Performance Tests**: Critical paths under performance budget

### 8. Testing Tools Stack

- **Jest**: Test runner and assertion library
- **React Testing Library**: Component testing
- **Cypress**: E2E testing
- **MSW (Mock Service Worker)**: API mocking
- **axe-core**: Accessibility testing
- **Lighthouse CI**: Performance testing
- **Storybook**: Component documentation and visual testing
- **Testing Library User Event**: User interaction simulation

### 9. Test Data Management

#### Factory Functions
```typescript
// factories/object.factory.ts
export const createObject = (overrides: Partial<MonitoredObject> = {}): MonitoredObject => ({
  id: faker.string.uuid(),
  name: faker.commerce.productName(),
  type: 'vehicle',
  status: 'active',
  createdAt: faker.date.recent().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  ...overrides
});

export const createParameter = (overrides: Partial<Parameter> = {}): Parameter => ({
  id: faker.string.uuid(),
  name: faker.science.unit().name,
  type: 'numerical',
  unit: '°C',
  isActive: true,
  createdAt: faker.date.recent().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  ...overrides
});
```

#### Mock Data
```typescript
// mocks/data.ts
export const mockObjects: MonitoredObject[] = [
  {
    id: '1',
    name: 'Delivery Truck #1',
    type: 'vehicle',
    status: 'active',
    lastMeasurementAt: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-01T08:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  // ... more mock objects
];

export const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  role: 'individual_user',
  preferences: {
    language: 'en',
    timezone: 'UTC',
    emailNotifications: true,
    dailySummary: true,
    theme: 'light'
  }
};
```

This comprehensive testing strategy ensures the Yowfencer Frontend application is reliable, performant, accessible, and provides an excellent user experience across all supported platforms and devices.


## Additional Components and Features

### Interactive Maps for Geospatial Parameters

**Requirements**:
- Display real-time object positions on interactive maps
- Draw and edit geospatial zones (circles and polygons)
- Define predefined routes with waypoints
- Visualize historical trajectories
- Show zone boundaries and route paths

**Technology Selection**:
- **Primary**: Mapbox GL JS
  - High-performance vector maps
  - 3D terrain support
  - Rich styling capabilities
  - Good React integration (react-map-gl)
- **Alternative**: Leaflet.js
  - Open source, lightweight
  - Extensive plugin ecosystem
  - Good mobile support
  - React integration (react-leaflet)

**Map Components**:
```typescript
// Map visualization component
interface GeospatialMapProps {
  objectId: string;
  parameterId: string;
  timeRange: TimeRange;
  zones?: GeospatialZone[];
  routes?: Route[];
  showHistory?: boolean;
  interactive?: boolean;
}

// Zone drawing component
interface ZoneEditorProps {
  initialZone?: GeospatialZone;
  onSave: (zone: GeospatialZone) => void;
  onCancel: () => void;
  mode: 'circle' | 'polygon';
}

// Route planning component
interface RoutePlannerProps {
  initialRoute?: Route;
  onSave: (route: Route) => void;
  tolerance: number; // meters
}
```

### Interactive Charts for Numerical Parameters

**Requirements**:
- Time-series charts for historical data
- Real-time streaming updates
- Threshold visualization (colored zones)
- Interactive zoom and pan
- Multiple parameter comparison
- Export to image/PDF

**Technology Selection**:
- **Primary**: Recharts
  - Native React components
  - Good TypeScript support
  - Lightweight and performant
  - Responsive design
- **Features**:
  - Line charts for time-series
  - Area charts with threshold zones
  - Tooltips with detailed information
  - Zoomable time ranges
  - Multiple y-axes for different units

**Chart Components**:
```typescript
// Time-series chart component
interface TimeSeriesChartProps {
  parameterId: string;
  timeRange: TimeRange;
  thresholds?: Threshold[];
  showAlerts?: boolean;
  streaming?: boolean;
  height?: number;
}

// Multi-parameter dashboard
interface ParameterDashboardProps {
  objectId: string;
  parameterIds: string[];
  layout: 'grid' | 'stacked' | 'comparison';
  refreshInterval?: number;
}
```

### API Key Management Interface

**Requirements**:
- Generate new API keys for devices
- Display keys with secure masking
- Copy to clipboard functionality
- Key regeneration with confirmation
- Key usage statistics
- Revocation of compromised keys

**Security Considerations**:
- Keys displayed only once upon generation
- Secure masking with reveal toggle
- Confirmation before regeneration
- Audit logging of key operations
- Rate limiting per key

**API Key Components**:
```typescript
// API key display component
interface ApiKeyDisplayProps {
  deviceId: string;
  apiKey?: string;
  onRegenerate: () => Promise<void>;
  onCopy: () => void;
  showUsage?: boolean;
}

// Key generation modal
interface ApiKeyGenerationModalProps {
  objectId: string;
  deviceName: string;
  onGenerate: (key: string) => void;
  onClose: () => void;
}

// Key usage statistics
interface ApiKeyUsageProps {
  deviceId: string;
  timeRange: TimeRange;
  showChart?: boolean;
}
```

### Marketing Pages and SEO

**Requirements**:
- Server-side rendered marketing pages
- Static generation for pricing and documentation
- SEO optimization (meta tags, structured data)
- Performance optimization (Core Web Vitals)
- Multi-language support
- Analytics integration

**Next.js Features Utilized**:
- **App Router**: File-based routing with layout groups
- **Server Components**: Reduced client bundle size
- **Static Generation**: Fast-loading static pages
- **Image Optimization**: Automatic image optimization
- **Metadata API**: SEO meta tags management

**Marketing Page Structure**:
```
app/(marketing)/
├── page.tsx              # Homepage (SSR)
├── layout.tsx            # Marketing layout
├── pricing/
│   ├── page.tsx         # Pricing page (SSG)
│   └── components/      # Pricing components
├── features/
│   ├── page.tsx         # Features page (SSR)
│   └── components/      # Feature showcases
├── documentation/
│   ├── page.tsx         # Docs landing (SSG)
│   └── [slug]/          # Individual docs pages
└── blog/                # Blog section (ISR)
```

**SEO Implementation**:
```typescript
// Example: Homepage metadata
export const metadata = {
  title: 'Yowfencer - Intelligent Monitoring Platform',
  description: 'Monitor physical objects in real-time with intelligent alerts',
  keywords: ['iot', 'monitoring', 'real-time', 'alerts', 'geofencing'],
  openGraph: {
    title: 'Yowfencer - Intelligent Monitoring',
    description: 'Real-time monitoring for physical objects',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Yowfencer - Intelligent Monitoring',
    description: 'Real-time monitoring for physical objects',
    images: ['/twitter-image.png'],
  },
};
```

### Testing Strategy Updates

**Critical User Journeys (E2E Tests)**:
1. **User Registration and Login**
   - Create account as Individual_User
   - Verify email confirmation
   - Login with credentials

2. **Object and Parameter Setup**
   - Create new monitored object
   - Add numerical parameter with thresholds
   - Configure geospatial parameter with zones
   - Set up string parameter with alert values

3. **Real-time Monitoring**
   - Simulate device measurements
   - Verify real-time updates
   - Trigger and display alerts
   - Test alert notifications

4. **Plateforme Administration**
   - SuperAdmin creates plateforme
   - Plateforme_Admin configures templates
   - Test webhook configuration
   - Verify plateforme statistics

5. **Subscription Management**
   - View current subscription
   - Upgrade subscription plan
   - Verify limit enforcement
   - Test billing integration

**Accessibility Testing**:
- **axe-core** integration for automated testing
- **Screen reader** testing with NVDA/JAWS
- **Keyboard navigation** testing
- **Color contrast** verification
- **Focus management** testing

**Performance Testing**:
- **Lighthouse CI** for Core Web Vitals
- **Load testing** with simulated users
- **Bundle size analysis**
- **Render performance profiling**

### Summary of Technology Decisions

| Category | Technology | Rationale |
|----------|------------|-----------|
| Framework | Next.js 14+ (App Router) | SSR/SSG for SEO, built-in optimization, Vercel deployment |
| UI Components | Shadcn/ui + Tailwind CSS | Customizable, accessible, modern design system |
| State Management | Redux Toolkit + TanStack Query | Predictable state + server state caching |
| Real-time Updates | HTTP Polling (MVP) + SSE (optional) | Simple implementation, matches device polling model |
| Maps | Mapbox GL JS | High performance, rich features, good React integration |
| Charts | Recharts | Lightweight, React-native, good TypeScript support |
| Testing | Jest + RTL + Cypress | Comprehensive testing pyramid |
| Deployment | Vercel | Optimized for Next.js, global CDN, automatic previews |

### Implementation Roadmap

**Phase 1: Foundation (Weeks 1-2)**
- Next.js project setup with TypeScript
- Authentication system (NextAuth.js or custom)
- Basic layout and routing structure
- Redux Toolkit store configuration
- API client setup with error handling

**Phase 2: Core Features (Weeks 3-6)**
- Dashboard with statistics
- Object management (CRUD operations)
- Parameter configuration forms
- Basic real-time polling implementation
- Alert management interface

**Phase 3: Advanced Features (Weeks 7-10)**
- Interactive maps with Mapbox GL JS
- Time-series charts with Recharts
- Advanced real-time features (SSE)
- Device management with API keys
- Subscription management

**Phase 4: Polish and Optimization (Weeks 11-12)**
- Marketing pages (SSR/SSG)
- Performance optimization
- Accessibility improvements
- Comprehensive testing
- Deployment and monitoring

This updated design document incorporates all feedback and provides a clear roadmap for implementing the Yowfencer Frontend with modern technologies and best practices.


### PostGIS-Compatible Geospatial Types

**PostGIS Integration**:
The frontend uses GeoJSON-compatible types that map directly to PostGIS geometry types in the backend. This ensures seamless integration and proper spatial operations.

```typescript
// PostGIS Point for position measurements
interface MesureGeospatiale {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude] - GeoJSON order
  timestamp?: string;
  accuracy?: number;
  altitude?: number;
}

// Circular zone (PostGIS Point + radius)
interface ZoneCercle {
  type: 'CERCLE';
  centre: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  rayonMetres: number;
  typeRegle: 'INTERDITE_ENTREE' | 'INTERDITE_SORTIE';
  actif: boolean;
}

// Polygonal zone (PostGIS Polygon)
interface ZonePolygone {
  type: 'POLYGONE';
  geometrie: {
    type: 'Polygon';
    coordinates: [number, number][][]; // GeoJSON Polygon format
  };
  typeRegle: 'INTERDITE_ENTREE' | 'INTERDITE_SORTIE';
  actif: boolean;
}

// Predefined route (PostGIS LineString)
interface TrajetPredefini {
  id: string;
  nom: string;
  geometrie: {
    type: 'LineString';
    coordinates: [number, number][]; // Ordered points [longitude, latitude]
  };
  toleranceMetres: number; // Fixed tolerance for entire route
  actif: boolean;
  destination?: string; // Optional destination name
}

// Complete geospatial parameter
interface ParametreGeospatial {
  id: string;
  nom: string;
  type: 'GEOSPATIAL';
  dernierePosition: MesureGeospatiale | null;
  derniereMiseAJour: string;
  regleZone: ZoneCercle | ZonePolygone | null;
  trajetPredefini: TrajetPredefini | null;
  eta?: ETAEstimation; // Optional ETA calculation
}

// ETA (Estimated Time of Arrival) calculation
interface ETAEstimation {
  destination: string;
  distanceRestante: number; // meters
  vitesseMoyenne: number; // meters per second
  heureArriveeEstimee: string; // ISO timestamp
  calculLe: string; // When ETA was calculated
}

// Geospatial rule types
type GeospatialRuleType = 'ZONE_CERCLE' | 'ZONE_POLYGONE' | 'TRAJET_PREDEFINI';
type ZoneRuleType = 'INTERDITE_ENTREE' | 'INTERDITE_SORTIE';
```

**GeoJSON Compatibility**:
All geospatial data follows the GeoJSON standard for interoperability:
- **Coordinates order**: [longitude, latitude] (GeoJSON standard)
- **Geometry types**: Point, Polygon, LineString
- **Nested arrays**: Properly formatted for PostGIS ingestion
- **CRS**: WGS84 (EPSG:4326) by default

**Frontend-Backend Mapping**:
- Frontend GeoJSON → PostGIS geometry columns
- Map interactions → GeoJSON feature collection
- Zone editing → Direct PostGIS geometry creation
- Route planning → LineString with tolerance

This approach ensures that geospatial data created in the frontend can be directly stored and queried using PostGIS spatial functions in the backend.


## Detailed Page Structures and User Flows

### Marketing Website Structure

#### 1.1 Landing Page Components
- **Hero Section**: Large headline, subheading, call-to-action buttons, animated illustration
- **How It Works**: 3-4 step process with icons and descriptions
- **Feature Cards**: Grid of 6 feature cards with icons, titles, and descriptions
- **Parameter Type Tabs**: Interactive tabs showcasing Numerical, Geospatial, and String parameters
- **Use Case Showcases**: Alternating image/text layouts for different industries
- **Target Audience Columns**: Side-by-side comparison for Individuals vs Developers/Enterprises
- **Pricing Cards**: Tiered pricing for Individuals and Plateformes
- **Testimonials Carousel**: Customer feedback with ratings and logos
- **FAQ Accordion**: Expandable questions and answers
- **Final CTA**: Full-width banner with strong call-to-action

#### 1.2 API Documentation Page
- **Sidebar Navigation**: Fixed left sidebar with section hierarchy
- **Code Examples**: Right-side panel with language switcher (curl, JavaScript, Python, Java)
- **Authentication Section**: JWT and API key explanations with examples
- **Endpoint Documentation**: RESTful API endpoints with parameters, request/response examples
- **Webhook Documentation**: Payload format, signature verification, retry policy
- **Error Codes**: Comprehensive HTTP status code reference
- **Rate Limits**: Usage limits and quota information

### SuperAdmin Interface Structure

#### 2.1 Dashboard Layout
- **Sidebar**: Fixed left navigation with platform management sections
- **Header**: Page title, global search, system notifications, date/time
- **KPI Cards**: 6 key metrics with trends and icons
- **Growth Charts**: Line charts for registrations over time
- **Volume Charts**: Bar charts for measurement and alert volumes
- **Distribution Charts**: Donut charts for subscription and alert type distribution
- **Recent Activity Tables**: Latest registrations and system alerts

#### 2.2 Plateforme Management
- **Plateforme List**: Searchable, filterable table with pagination
- **Plateforme Detail**: Tabbed interface (Overview, Templates, Subscription, Suspension History, Webhook)
- **Template Management**: Create/edit object type templates with parameter definitions
- **Subscription Management**: Plan modification with limit validation

#### 2.3 Individual User Management
- **User List**: Similar structure to plateforme management
- **User Detail**: Tabbed interface (Overview, Objects, Subscription, Suspension History)
- **Object Management**: View user's objects with status and measurement history

#### 2.4 Subscription Plan Management
- **Plan List**: Separate tables for Individual and Plateforme plans
- **Plan Form**: Comprehensive form with all limit fields and pricing
- **Plan Statistics**: Current subscriber counts and revenue metrics

#### 2.5 Global Statistics
- **Date Range Filters**: Custom period selection
- **Growth Analytics**: Account and object growth over time
- **Activity Analytics**: Measurement and alert volume analysis
- **Revenue Analytics**: MRR tracking and plan distribution
- **Export Functionality**: CSV and PDF export options

### Plateforme Admin Interface Structure

#### 3.1 Dashboard Layout
- **Sidebar**: Plateforme-specific navigation with template and API key management
- **Header**: Page title, subscription badge, API documentation link
- **Plateforme KPIs**: 6 metrics specific to the plateforme
- **Activity Charts**: Measurement and alert trends
- **Recent Alerts**: Latest alerts across the plateforme
- **Inactive Devices**: Devices without recent measurements

#### 3.2 Template Management
- **Template List**: Object type templates with instance counts
- **Template Form**: Create/edit templates with parameter type definitions
- **Template Detail**: Template usage statistics and instance list

#### 3.3 API Key Management
- **Key List**: API keys with partial display and status
- **Key Generation**: Form with name and optional expiration
- **Key Display**: One-time full key display with copy functionality
- **Key Revocation**: Confirmation-based key revocation

#### 3.4 Webhook Configuration
- **Webhook Form**: URL input with validation and secret management
- **Test Functionality**: Send test payload and display results
- **Delivery History**: Timeline of webhook deliveries with status
- **Failure Monitoring**: Alert system for delivery failures

#### 3.5 Plateforme Statistics
- **Period Filters**: Custom date range selection
- **Activity Analysis**: Measurement and alert trends
- **Object Type Analysis**: Usage by template type
- **User Analysis**: Usage by user (opaque identifiers only)
- **Device Analysis**: Device status and performance metrics

### Individual User Interface Structure

#### 4.1 Dashboard Layout
- **Sidebar**: User navigation with object and alert management
- **Header**: Page title, limit badge, notification bell
- **Personal KPIs**: 4 key metrics for the user
- **Quick Object View**: Grid of object cards with status indicators
- **Alert History**: 7-day alert chart by object
- **Recent Alerts**: Latest 5 alerts with details

#### 4.2 Object Management
- **Object List**: Toggle between grid and table views
- **Object Creation**: Simple form with name and description
- **Object Detail**: Tabbed interface (Overview, Parameters, Device, History, Alerts)

#### 4.3 Parameter Configuration Workflow
- **Type Selection**: Numerical, Geospatial, or String parameter
- **Numerical Configuration**:
  - Simple Thresholds: Min/max values with alert toggles
  - Dynamic Thresholds: Time-based ranges with visual timeline
  - Trend Detection: Percentage change over time period
- **Geospatial Configuration**:
  - Zone Drawing: Interactive map with circle/polygon tools
  - Route Planning: Ordered waypoints with tolerance setting
  - Rule Selection: Entry/exit restrictions
- **String Configuration**:
  - Value Definition: Add allowed values one by one
  - Alert Selection: Toggle alerts for specific values

#### 4.4 Device Management
- **Device Status**: Active/inactive indicator with last measurement
- **API Key Display**: Secure reveal with copy functionality
- **Endpoint URL**: Measurement URL with copy functionality
- **Integration Examples**: Code snippets in multiple languages
- **Inactivity Alerts**: Configurable inactivity notification

#### 4.5 Measurement History
- **Numerical History**: Time-series charts with threshold zones
- **Geospatial History**: Interactive maps with position history
- **String History**: Timeline and frequency charts
- **Time Filters**: 1h, 24h, 7d, 30d, custom range
- **Export Options**: CSV and JSON data export

#### 4.6 Alert Center
- **Alert List**: Filterable table with pagination
- **Filter Controls**: Object, parameter, type, period, read status
- **Alert Details**: Complete alert information with related history links
- **Bulk Operations**: Mark as read, delete multiple alerts
- **Alert Statistics**: Frequency visualization over time

### Registration and Authentication Flows

#### 5.1 Account Type Selection
- **Visual Cards**: Large cards for Individual vs Plateforme selection
- **Clear Differentiation**: Feature comparison between account types
- **Guided Selection**: Help text for appropriate choice

#### 5.2 Registration Forms
- **Individual Form**: Personal information with password strength validation
- **Plateforme Form**: Company and admin information with validation
- **Plan Selection**: Available plans for the selected account type
- **Terms Acceptance**: Required checkbox with link to terms

#### 5.3 Email Verification
- **Confirmation Email**: Clear instructions and verification link
- **Verification Page**: Success/error states with next steps
- **Resend Functionality**: Option to resend verification email

#### 5.4 Login Experience
- **Login Form**: Email/password with show/hide toggle
- **Password Recovery**: Email-based reset flow
- **Session Management**: Remember me option and session timeout

### Responsive Design Implementation

#### 6.1 Breakpoint Strategy
- **Mobile**: < 768px (single column, hamburger menu)
- **Tablet**: 768px - 1024px (adjusted grids, optimized tables)
- **Desktop**: > 1024px (full layout, multi-column grids)

#### 6.2 Mobile Optimizations
- **Navigation**: Hamburger menu with slide-out panel
- **Tables**: Horizontal scrolling or card alternatives
- **Forms**: Appropriate input types and spacing
- **Charts**: Responsive scaling with touch interactions
- **Maps**: Touch-friendly controls and gestures

#### 6.3 Performance Considerations
- **Image Optimization**: Next.js Image component with automatic optimization
- **Code Splitting**: Route-based and component-based lazy loading
- **Caching Strategy**: Client-side and service worker caching
- **Bundle Optimization**: Tree shaking and dependency optimization

### Component Library Specifications

#### 7.1 Shadcn/ui Component Customization
- **Theme Configuration**: Custom color palette and design tokens
- **Component Variants**: Primary, secondary, destructive, outline, ghost, link
- **Size Variants**: sm, md, lg, xl for consistent sizing
- **Accessibility**: ARIA labels, keyboard navigation, focus management

#### 7.2 Custom Component Development
- **KPI Cards**: Metric display with trends and icons
- **Data Tables**: Filterable, sortable tables with pagination
- **Chart Components**: Recharts-based visualizations with consistent styling
- **Map Components**: Mapbox GL JS integration with custom controls
- **Form Wizards**: Multi-step forms with progress indicators
- **Alert Components**: Toast notifications, inline alerts, modal dialogs

#### 7.3 Icon System
- **Lucide React**: Consistent icon library
- **Custom Icons**: Brand-specific icons where needed
- **Icon Sizing**: Consistent size scale (16px, 20px, 24px, 32px)
- **Icon Colors**: Theme-aware color application

This detailed structure provides comprehensive guidance for implementing all user interfaces described in the requirements, ensuring consistent user experience across all user roles and device types.
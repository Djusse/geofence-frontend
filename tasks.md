# Implementation Plan: Yeofencer Frontend

## Overview

The Yeofencer Frontend is a modern web application built with Next.js 14+ (App Router), TypeScript, Shadcn/ui, and Tailwind CSS. This implementation plan breaks down the feature design into discrete coding tasks that build incrementally, focusing on core functionality first, then testing, and finally integration and polish.

## Tasks

- [x] 1. Set up Next.js project and core infrastructure
  - [x] 1.1 Initialize Next.js 14+ project with TypeScript and App Router
    - Create project with `npx create-next-app@latest` using TypeScript, Tailwind CSS, ESLint
    - Configure App Router structure with layout groups
    - Set up absolute imports and path aliases
    - _Requirements: 14.1, 14.2, 14.5, 14.6_
  
  - [x] 1.2 Install and configure Shadcn/ui component library
    - Initialize Shadcn/ui with `npx shadcn@latest init`
    - Configure theme, colors, and design tokens
    - Add essential components (Button, Card, Input, etc.)
    - _Requirements: 13.1, 13.2, 13.5, 13.6_
  
  - [x] 1.3 Set up state management and API client
    - Install Redux Toolkit, TanStack Query, and axios
    - Configure Redux store with slices structure
    - Set up API client with interceptors and error handling
    - _Requirements: 19.1, 19.3, 19.4, 19.5_
  
  - [ ]* 1.4 Configure testing environment
    - Install Jest, React Testing Library, MSW, Cypress
    - Set up test configuration and mocking utilities
    - Configure accessibility testing with axe-core
    - _Requirements: 13.2, 16.1, 16.2, 16.6_

- [x] 2. Implement authentication and authorization system
  - [x] 2.1 Create authentication API client and services
    - Implement login, register, logout API calls
    - Create JWT token management with secure storage
    - Set up axios interceptors for token refresh
    - _Requirements: 1.1, 1.2, 1.6, 18.1, 18.4_
  
  - [x] 2.2 Implement authentication UI components
    - Create LoginForm, RegisterForm, PasswordReset components
    - Implement form validation with React Hook Form
    - Add loading states and error handling
    - _Requirements: 1.1, 1.2, 16.1, 16.2_
  
  - [x] 2.3 Create role-based authorization system
    - Implement User type with role enum
    - Create route guards and permission hooks
    - Set up protected routes and layout groups
    - _Requirements: 1.3, 1.4, 1.5, 18.1_
  
  - [ ]* 2.4 Write property tests for authentication logic
    - **Property: Token validation consistency**
    - **Validates: Requirements 1.1, 1.2, 18.1**
    - Test that valid tokens always grant access, invalid tokens always deny
  
  - [ ]* 2.5 Write unit tests for authentication components
    - Test form validation and error states
    - Test API integration and error handling
    - Test role-based access control
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 3. Checkpoint - Core infrastructure complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement core data models and types
  - [x] 4.1 Define TypeScript interfaces for all data models
    - Create User, Plateforme, MonitoredObject, Parameter interfaces
    - Define Measurement, Alert, Device, Subscription interfaces
    - Create enum types for roles, parameter types, alert severities
    - **Add PostGIS-compatible geospatial types**:
      - ZoneCercle (Point + radius) for circular zones
      - ZonePolygone (Polygon GeoJSON) for polygonal zones  
      - TrajetPredefini (LineString GeoJSON) for predefined routes
      - MesureGeospatiale (Point GeoJSON) for position measurements
      - ParametreGeospatial with zone and route configurations
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.6, 4.7_
  
  - [x] 4.2 Implement validation utilities and transformers
    - Create validation functions for all data models
    - Implement data transformation utilities
    - Create type guards and runtime type checking
    - _Requirements: 4.8, 16.2, 18.3_
  
  - [ ]* 4.3 Write property tests for data validation
    - **Property: Data round-trip consistency**
    - **Validates: Requirements 4.8, 18.3**
    - Test that validated data can be serialized/deserialized without loss
  
  - [ ]* 4.4 Write unit tests for validation utilities
    - Test validation edge cases and error conditions
    - Test data transformation correctness
    - Test type guard accuracy
    - _Requirements: 4.8, 16.2_

- [x] 5. Implement dashboard and layout components
  - [x] 5.1 Create main application layout
    - Implement AppLayout with header and sidebar
    - Create responsive navigation components
    - Add breadcrumbs and user menu
    - _Requirements: 2.1, 2.2, 2.3, 13.1, 13.3_
  
  - [x] 5.2 Implement dashboard statistics components
    - Create StatsCard with trend indicators
    - Implement ActivityTimeline component
    - Create UsageWidget with progress indicators
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_
  
  - [x] 5.3 Create responsive design system
    - Implement mobile-first responsive layouts
    - Create reusable grid and container components
    - Add dark/light theme support
    - _Requirements: 13.1, 13.5, 13.6, 15.7_
  
  - [ ]* 5.4 Write component tests for dashboard
    - Test responsive behavior across screen sizes
    - Test accessibility compliance
    - Test data display correctness
    - _Requirements: 13.1, 13.2, 13.3_

- [ ] 6. Checkpoint - Core UI components complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement object management features
  - [ ] 7.1 Create object list and card components
    - Implement ObjectList with pagination and filtering
    - Create ObjectCard with status indicators
    - Add search and filter functionality
    - _Requirements: 3.1, 3.2, 3.8, 14.2_
  
  - [ ] 7.2 Implement object creation and editing forms
    - Create ObjectForm with validation
    - Implement template-based object creation for plateformes
    - Add free-form object creation for individual users
    - _Requirements: 3.2, 3.3, 3.4, 3.7, 10.3_
  
  - [ ] 7.3 Create object details view with tabs
    - Implement tabbed interface for Details, Parameters, Device, History, Alerts
    - Add parameter management within object context
    - Implement device association and management
    - _Requirements: 3.5, 3.6, 4.1, 7.1_
  
  - [ ]* 7.4 Write property tests for object validation
    - **Property: Object creation consistency**
    - **Validates: Requirements 3.2, 3.3, 3.4**
    - Test that valid objects can always be created, invalid always rejected
  
  - [ ]* 7.5 Write integration tests for object management
    - Test end-to-end object creation flow
    - Test template-based object creation
    - Test object editing and deletion
    - _Requirements: 3.2, 3.3, 3.4, 3.7, 3.8_

- [ ] 8. Implement parameter configuration system
  - [ ] 8.1 Create parameter type-specific forms
    - Implement NumericalParameterForm with threshold configuration
    - Create GeospatialParameterForm with zone and route configuration
    - Implement StringParameterForm with allowed values
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_
  
  - [ ] 8.2 Implement threshold and zone editors
    - Create ThresholdEditor for numerical thresholds
    - Implement ZoneEditor for geospatial zones with PostGIS-compatible data structures:
      - **Cercle**: User clicks map for center (Point PostGIS) + radius input in meters
      - **Polygone**: User draws on map (Polygon PostGIS in GeoJSON format)
      - **Trajet**: User places ordered points on map (LineString PostGIS in GeoJSON)
    - Create RouteEditor for predefined routes with tolerance configuration
    - _Requirements: 4.5, 4.6, 4.7, 4.8_
  
  - [ ] 8.3 Add parameter validation and rule checking
    - Implement validation for all parameter configurations
    - Create rule consistency checking
    - Add conflict detection between rules
    - _Requirements: 4.8, 16.2, 18.3_
  
  - [ ]* 8.4 Write property tests for parameter validation
    - **Property: Parameter rule consistency**
    - **Validates: Requirements 4.8, 18.3**
    - Test that valid parameter configurations are always accepted
  
  - [ ]* 8.5 Write unit tests for parameter forms
    - Test form validation and error handling
    - Test threshold and zone configuration
    - Test rule conflict detection
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 9. Checkpoint - Core data management complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement real-time monitoring visualizations
  - [ ] 10.1 Set up real-time data polling service
    - Implement HTTP polling service with configurable intervals
    - Create polling configuration for critical/standard/low priority parameters
    - Add exponential backoff and error handling
    - _Requirements: 5.7, 14.3, 19.4, 19.6_
  
  - [ ] 10.2 Implement time-series chart components
    - Integrate Recharts for time-series visualization
    - Create TimeSeriesChart with threshold coloring
    - Add interactive controls (zoom, filter, detail view)
    - _Requirements: 5.1, 5.4, 5.8, 14.3_
  
  - [ ] 10.3 Create geospatial map components
    - Integrate Mapbox GL JS or Leaflet for interactive maps
    - Implement GeospatialMap with object positions and zones
    - Add route visualization and zone boundaries
    - **Add ETA calculation feature**: Button to calculate Estimated Time of Arrival on demand
    - **ETA popup**: Display remaining distance, average speed, estimated arrival time
    - _Requirements: 5.2, 5.5, 5.6, 5.8_
  
  - [ ] 10.4 Implement parameter dashboard
    - Create multi-parameter monitoring dashboard
    - Add real-time data feed display
    - Implement parameter grouping and plateforme
    - _Requirements: 5.3, 5.7, 5.8, 14.3_
  
  - [ ]* 10.5 Write property tests for data transformation
    - **Property: Data visualization consistency**
    - **Validates: Requirements 5.1, 5.2, 5.3**
    - Test that data transformations preserve meaning for visualization
  
  - [ ]* 10.6 Write integration tests for real-time features
    - Test polling service behavior
    - Test chart updates with new data
    - Test map interaction and visualization
    - _Requirements: 5.7, 5.8, 14.3_

- [ ] 11. Implement alert management center
  - [ ] 11.1 Create alert list and filtering system
    - Implement AlertList with pagination and advanced filtering
    - Create filter controls for object, parameter, severity, time period
    - Add bulk operations (mark as read, delete)
    - _Requirements: 6.1, 6.2, 6.7, 6.8_
  
  - [ ] 11.2 Implement alert notification system
    - Create AlertNotification component for in-app alerts
    - Implement email notification integration (for individual users)
    - Add webhook notification support (for plateformes)
    - _Requirements: 6.3, 6.4, 6.5, 10.4_
  
  - [ ] 11.3 Create alert details and visualization
    - Implement AlertDetailsView with complete information
    - Add alert frequency visualization over time
    - Create links to related parameter history
    - _Requirements: 6.6, 6.8, 12.3_
  
  - [ ]* 11.4 Write property tests for alert filtering
    - **Property: Alert filter consistency**
    - **Validates: Requirements 6.2, 6.7**
    - Test that filters always produce consistent results
  
  - [ ]* 11.5 Write integration tests for alert system
    - Test alert triggering and notification
    - Test filtering and bulk operations
    - Test alert visualization and details
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 12. Checkpoint - Monitoring and alerts complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Implement device management features
  - [ ] 13.1 Create device status and management components
    - Implement DeviceStatus component with connectivity indicators
    - Create ApiKeyDisplay with secure reveal/copy functionality
    - Add device troubleshooting tools
    - _Requirements: 7.1, 7.2, 7.3, 7.7_
  
  - [ ] 13.2 Implement API key management
    - Create key regeneration with confirmation
    - Implement measurement endpoint URL display
    - Add integration code examples (curl, Python, JavaScript, Java)
    - _Requirements: 7.4, 7.5, 7.6, 19.7_
  
  - [ ] 13.3 Add inactive device notifications
    - Implement configurable inactivity period detection
    - Create notification system for inactive devices
    - Add device health monitoring
    - _Requirements: 7.7, 10.7_
  
  - [ ]* 13.4 Write property tests for device validation
    - **Property: Device status consistency**
    - **Validates: Requirements 7.1, 7.2**
    - Test that device status accurately reflects connectivity
  
  - [ ]* 13.5 Write unit tests for device management
    - Test API key regeneration and security
    - Test device status monitoring
    - Test integration code generation
    - _Requirements: 7.4, 7.5, 7.6, 7.7_

- [ ] 14. Implement subscription and billing features
  - [ ] 14.1 Create subscription management interface
    - Implement SubscriptionManager with plan details and limits
    - Create usage progress indicators against limits
    - Add plan comparison and upgrade/downgrade functionality
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.6_
  
  - [ ] 14.2 Implement limit enforcement system
    - Create validation for object/parameter/device creation against limits
    - Implement graceful degradation when limits exceeded
    - Add upgrade prompts and guidance
    - _Requirements: 8.8, 16.6_
  
  - [ ] 14.3 Add subscription history and billing
    - Implement subscription history display
    - Create billing information management
    - Add payment method management
    - _Requirements: 8.6, 8.7_
  
  - [ ]* 14.4 Write property tests for limit validation
    - **Property: Limit enforcement consistency**
    - **Validates: Requirements 8.8**
    - Test that limits are always enforced consistently
  
  - [ ]* 14.5 Write integration tests for subscription features
    - Test plan change validation and processing
    - Test limit enforcement behavior
    - Test usage tracking and display
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8_

- [ ] 15. Implement user profile and security features
  - [ ] 15.1 Create profile editing interface
    - Implement ProfileEditor for personal information
    - Create email change with confirmation flow
    - Add password change with current password verification
    - _Requirements: 9.1, 9.2, 9.3, 9.6_
  
  - [ ] 15.2 Implement security settings
    - Create SecuritySettings with login history
    - Add session management (log out all other sessions)
    - Implement notification preferences configuration
    - _Requirements: 9.4, 9.5, 9.6_
  
  - [ ] 15.3 Add account management features
    - Implement AccountDeletionHandler with two-step confirmation
    - Create data retention and privacy controls
    - Add security audit log display
    - _Requirements: 9.7, 9.8, 18.6, 18.7_
  
  - [ ]* 15.4 Write property tests for security validation
    - **Property: Security operation consistency**
    - **Validates: Requirements 9.3, 9.7, 18.1**
    - Test that security operations are always handled securely
  
  - [ ]* 15.5 Write integration tests for profile features
    - Test profile editing and validation
    - Test security settings and session management
    - Test account deletion flow
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

- [ ] 16. Checkpoint - User features complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 17. Implement plateforme administration features
  - [ ] 17.1 Create plateforme management interface
    - Implement PlateformeManager for plateforme details
    - Create TemplateManager for object type templates
    - Add webhook configuration with testing and failure monitoring
    - Include webhook retry configuration (2 attempts) and admin email alerts
    - _Requirements: 10.1, 10.2, 10.4, 10.6, 10.7_
  
  - [ ] 17.2 Implement template creation and management
    - Create TemplateCreator for defining object types and parameters
    - Implement template editing and deletion
    - Add template application to object creation
    - _Requirements: 10.2, 10.3, 3.4_
  
  - [ ] 17.3 Add plateforme API key management
    - Implement plateforme-level API key display and regeneration
    - Create webhook failure notification system with 2 retry attempts
    - Add email alert to Plateforme_Admin after failed webhook deliveries
    - Add plateforme statistics dashboard
    - _Requirements: 10.5, 10.6, 10.7_
  
  - [ ]* 17.4 Write property tests for template validation
    - **Property: Template consistency**
    - **Validates: Requirements 10.2, 10.3**
    - Test that templates always produce valid object configurations
  
  - [ ]* 17.5 Write integration tests for plateforme features
    - Test template creation and application
    - Test webhook configuration and testing
    - Test plateforme statistics and management
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

- [ ] 18. Implement SuperAdmin platform management
  - [ ] 18.1 Create platform management dashboard
    - Implement PlatformManager with global statistics
    - Create SubscriptionPlanManager for plan management
    - Add PlateformeAccountManager for plateforme administration
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.7_
  
  - [ ] 18.2 Implement account management tools
    - Create IndividualAccountManager for user management
    - Implement SystemHealthMonitor with performance metrics
    - Add AccountSuspensionHandler with reason tracking
    - _Requirements: 11.4, 11.5, 11.6_
  
  - [ ] 18.3 Add global analytics and reporting
    - Implement GlobalStatistics across all plateformes
    - Create platform-wide reporting tools
    - Add system monitoring and alerting
    - _Requirements: 11.7, 12.4, 12.5_
  
  - [ ]* 18.4 Write property tests for admin operations
    - **Property: Admin operation consistency**
    - **Validates: Requirements 11.2, 11.3, 11.6**
    - Test that admin operations always maintain system integrity
  
  - [ ]* 18.5 Write integration tests for platform management
    - Test subscription plan management
    - Test plateforme account administration
    - Test system health monitoring
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

- [ ] 19. Implement data export and reporting features
  - [ ] 19.1 Create data export functionality
    - Implement DataExporter for CSV and JSON formats
    - Add pagination and sampling for large datasets
    - Create export limit handling and guidance
    - _Requirements: 12.1, 12.6, 12.7_
  
  - [ ] 19.2 Implement report generation system
    - Create ReportGenerator with time range and parameter selection
    - Add summary statistics and visualization in reports
    - Implement scheduled reports with automatic delivery
    - _Requirements: 12.2, 12.3, 12.6_
  
  - [ ] 19.3 Add plateforme and platform-wide reporting
    - Implement plateforme-wide reporting for admins
    - Create platform-wide reporting for SuperAdmins
    - Add report scheduling and delivery configuration
    - _Requirements: 12.4, 12.5, 12.6_
  
  - [ ]* 19.4 Write property tests for data export
    - **Property: Export data integrity**
    - **Validates: Requirements 12.1, 12.7**
    - Test that exported data always matches source data
  
  - [ ]* 19.5 Write integration tests for reporting
    - Test report generation and formatting
    - Test data export functionality
    - Test scheduled report delivery
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

- [ ] 20. Checkpoint - All core features complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 21. Implement marketing pages and SEO optimization
  - [ ] 21.1 Create marketing landing pages
    - Implement homepage with value proposition and features
    - Create pricing page with plan comparison
    - Add features page with detailed explanations
    - _Requirements: 13.1, 14.1, 14.6_
  
  - [ ] 21.2 Implement SEO optimization
    - Add meta tags, Open Graph, and Twitter cards
    - Implement structured data (JSON-LD) for SEO
    - Create sitemap.xml and robots.txt
    - _Requirements: 14.1, 14.6_
  
  - [ ] 21.3 Add onboarding and user education
    - Implement OnboardingTour for new users
    - Create InteractiveTutorials for common workflows
    - Add ContextualHelp and KnowledgeBase
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_
  
  - [ ]* 21.4 Write accessibility tests for marketing pages
    - Test WCAG 2.1 AA compliance
    - Test keyboard navigation and screen reader support
    - Test color contrast and font sizing
    - _Requirements: 13.2, 13.3, 13.4, 13.5, 13.6_

- [ ] 22. Implement performance optimizations
  - [ ] 22.1 Add code splitting and lazy loading
    - Implement React.lazy() and Suspense for route-based splitting
    - Add component-level lazy loading for heavy components
    - Optimize bundle size with dynamic imports
    - _Requirements: 14.1, 14.2, 14.6_
  
  - [ ] 22.2 Implement caching and offline capabilities
    - Add service worker for offline functionality
    - Implement client-side caching for frequently accessed data
    - Create sync mechanism for reconnection
    - _Requirements: 14.5, 14.7, 16.3_
  
  - [ ] 22.3 Optimize real-time performance
    - Implement virtualized lists for large datasets
    - Add progressive loading for historical data
    - Optimize chart and map rendering performance
    - _Requirements: 14.2, 14.3, 14.4_
  
  - [ ]* 22.4 Write performance tests
    - Test load time and rendering performance
    - Test real-time update performance
    - Test memory usage and garbage collection
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_

- [ ] 23. Implement internationalization and localization
  - [ ] 23.1 Set up i18n framework
    - Install and configure next-intl or similar i18n library
    - Create language files for supported languages
    - Implement language detection and switching
    - _Requirements: 15.1, 15.2, 15.7_
  
  - [ ] 23.2 Add locale-specific formatting
    - Implement DateTimeFormatter for locale-specific dates
    - Create NumberFormatter for locale-specific number formatting
    - Add UnitConverter for measurement unit conversion
    - _Requirements: 15.3, 15.4, 15.5_
  
  - [ ] 23.3 Implement RTL layout support
    - Add layout adaptation for RTL languages
    - Test bidirectional text support
    - Ensure icon and component flipping for RTL
    - _Requirements: 15.6, 15.7_
  
  - [ ]* 23.4 Write i18n integration tests
    - Test language switching and persistence
    - Test locale-specific formatting
    - Test RTL layout adaptation
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

- [ ] 24. Implement error handling and user guidance
  - [ ] 24.1 Create comprehensive error handling system
    - Implement ErrorBoundary for React component errors
    - Create user-friendly error messages and recovery options
    - Add error logging and monitoring integration
    - _Requirements: 16.1, 16.3, 16.7_
  
  - [ ] 24.2 Implement validation and feedback system
    - Create ValidationFeedback for form validation
    - Add contextual help and documentation links
    - Implement feature availability indicators
    - _Requirements: 16.2, 16.5, 16.6_
  
  - [ ] 24.3 Add confirmation and undo systems
    - Implement ConfirmationSystem for irreversible actions
    - Add undo functionality where possible
    - Create action history and recovery options
    - _Requirements: 16.4, 16.7_
  
  - [ ]* 24.4 Write error handling integration tests
    - Test error boundary behavior
    - Test validation feedback and user guidance
    - Test confirmation and undo systems
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7_

- [ ] 25. Final integration and polishing
  - [ ] 25.1 Wire all components together
    - Connect authentication to all protected features
    - Integrate real-time monitoring with data management
    - Connect alert system with notifications and visualization
    - _Requirements: 19.1, 19.8_
  
  - [ ] 25.2 Implement cross-browser compatibility
    - Test and fix issues across Chrome, Firefox, Safari, Edge
    - Add feature detection and fallbacks
    - Implement graceful degradation for older browsers
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7_
  
  - [ ] 25.3 Add final security hardening
    - Implement CSRF protection and security headers
    - Add input sanitization and XSS prevention
    - Implement data masking for sensitive information
    - _Requirements: 18.2, 18.3, 18.4, 18.5, 18.7, 18.8_
  
  - [ ]* 25.4 Write end-to-end tests
    - Test complete user workflows
    - Test cross-browser compatibility
    - Test security and accessibility compliance
    - _Requirements: 13.1, 13.2, 17.1, 18.1, 18.2, 18.3_

- [ ] 26. Final checkpoint - Ready for deployment
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (where applicable)
- Unit tests validate specific examples and edge cases
- Integration tests validate component interactions
- The design notes that PBT is not the primary testing strategy for this UI-focused application, but property tests are included for pure functions and validation logic
- Focus on core functionality (tasks 1-20) for MVP, with marketing, performance, i18n, and polishing as enhancements

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "4.1", "5.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.2", "5.2", "5.3"] },
    { "id": 3, "tasks": ["7.1", "7.2", "8.1", "10.1"] },
    { "id": 4, "tasks": ["7.3", "8.2", "8.3", "10.2", "10.3", "10.4"] },
    { "id": 5, "tasks": ["11.1", "11.2", "11.3", "13.1", "13.2", "13.3"] },
    { "id": 6, "tasks": ["14.1", "14.2", "14.3", "15.1", "15.2", "15.3"] },
    { "id": 7, "tasks": ["17.1", "17.2", "17.3", "18.1", "18.2", "18.3"] },
    { "id": 8, "tasks": ["19.1", "19.2", "19.3", "21.1", "21.2"] },
    { "id": 9, "tasks": ["21.3", "22.1", "22.2", "22.3", "23.1", "23.2", "23.3"] },
    { "id": 10, "tasks": ["24.1", "24.2", "24.3", "25.1", "25.2", "25.3"] }
  ]
}
```


- [ ] 27. Implement marketing website and landing pages
  - [ ] 27.1 Create landing page hero section with value proposition and CTAs
    - Implement responsive hero layout with headline, subheading, and buttons
    - Add animated illustration showing monitoring concepts
    - Create logo banner with social proof indicators
    - _Requirements: 21.1, 26.1_
  
  - [ ] 27.2 Implement "How It Works" section with step-by-step illustrations
    - Create 3-4 step process visualization with icons and descriptions
    - Add responsive grid layout for step cards
    - Implement smooth animations between steps
    - _Requirements: 21.2, 26.3_
  
  - [ ] 27.3 Create feature cards section showcasing key capabilities
    - Implement 6-feature grid with icons, titles, and descriptions
    - Add hover effects and responsive card layouts
    - Create mobile-optimized single column layout
    - _Requirements: 21.3, 26.3_
  
  - [ ] 27.4 Implement parameter type tabs with examples
    - Create tabbed interface for Numerical, Geospatial, String parameters
    - Add type-specific examples and functionality lists
    - Implement interactive examples with mock data
    - _Requirements: 21.4, 26.5_
  
  - [ ] 27.5 Create use case showcases for different industries
    - Implement alternating image/text layouts for Transport, Agriculture, Industry, Security
    - Add industry-specific imagery and parameter examples
    - Create responsive layouts for all screen sizes
    - _Requirements: 21.5, 26.3_
  
  - [ ] 27.6 Implement target audience comparison columns
    - Create side-by-side comparison for Individuals vs Developers/Enterprises
    - Add feature lists and call-to-action buttons per audience
    - Implement responsive column layout
    - _Requirements: 21.6, 26.3_
  
  - [ ] 27.7 Create pricing page with subscription plans
    - Implement pricing cards for Individual and Plateforme plans
    - Add plan comparison tables with feature matrices
    - Create responsive card layouts with highlighted recommended plans
    - _Requirements: 21.6, 26.3_
  
  - [ ] 27.8 Implement API documentation page
    - Create sidebar navigation with API section hierarchy
    - Implement code examples with language switcher (curl, JavaScript, Python, Java)
    - Add endpoint documentation with request/response examples
    - Create webhook documentation with payload examples
    - _Requirements: 21.7, 26.5_
  
  - [ ] 27.9 Create FAQ section with accordion interface
    - Implement expandable accordion for common questions
    - Add search functionality for FAQ content
    - Create responsive accordion layout
    - _Requirements: 21.8, 26.5_
  
  - [ ] 27.10 Implement testimonials carousel
    - Create carousel with customer feedback and ratings
    - Add company logos and customer avatars
    - Implement auto-rotation and manual navigation controls
    - _Requirements: 21.9, 26.3_
  
  - [ ]* 27.11 Write accessibility tests for marketing pages
    - Test WCAG 2.1 AA compliance for all marketing components
    - Test keyboard navigation and screen reader support
    - Test color contrast and responsive behavior
    - _Requirements: 13.2, 13.3, 13.4, 13.5, 13.6_

- [ ] 28. Implement SuperAdmin platform management interface
  - [ ] 28.1 Create SuperAdmin dashboard with platform KPIs
    - Implement 6 KPI cards with trends and icons (Plateformes, Individuals, Objects, Measurements, Alerts, Suspended Accounts)
    - Add growth charts for registrations over time
    - Create measurement volume charts with filtering
    - Implement subscription distribution donut charts
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5_
  
  - [ ] 28.2 Implement recent activity tables
    - Create recent registrations table (10 latest) with type, name, email, plan, date, status
    - Implement system alerts table with technical alert monitoring
    - Add search, filtering, and sorting capabilities
    - Create pagination and export functionality
    - _Requirements: 22.6, 22.7_
  
  - [ ] 28.3 Create plateforme management interface
    - Implement plateforme list with search, filters, and bulk operations
    - Create plateforme detail view with tabbed interface (Overview, Templates, Subscription, Suspension History, Webhook)
    - Add template management for object type definitions
    - Implement subscription management with plan modification
    - _Requirements: 22.8, 22.9, 22.10_
  
  - [ ] 28.4 Implement individual user management interface
    - Create user list similar to plateforme management
    - Implement user detail view with object management
    - Add suspension history and account status management
    - Create user activity monitoring and statistics
    - _Requirements: 22.9_
  
  - [ ] 28.5 Create subscription plan management
    - Implement plan list with separate tables for Individual and Plateforme plans
    - Create plan form with comprehensive limit fields and pricing
    - Add plan statistics showing current subscriber counts
    - Implement plan deactivation with user impact warnings
    - _Requirements: 22.10_
  
  - [ ] 28.6 Implement global statistics page
    - Create date range filters for custom period selection
    - Implement growth analytics for accounts and objects
    - Add activity analytics for measurements and alerts
    - Create revenue analytics with MRR tracking
    - Implement CSV and PDF export functionality
    - _Requirements: 22.11_
  
  - [ ]* 28.7 Write integration tests for SuperAdmin features
    - Test plateforme creation and management workflows
    - Test subscription plan configuration and modification
    - Test global statistics and reporting functionality
    - Test user suspension and reactivation processes
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6, 22.7, 22.8, 22.9, 22.10, 22.11_

- [ ] 29. Implement Plateforme Admin interface
  - [ ] 29.1 Create Plateforme Admin dashboard
    - Implement plateforme-specific KPIs (Active Users, Objects, Measurements, Alerts, Active/Inactive Devices)
    - Add measurement volume charts with 7-day and 30-day filters
    - Create alert trend charts for the plateforme
    - Implement recent alerts table (10 latest) with user ID, object, parameter details
    - _Requirements: 23.1, 23.2, 23.3, 23.4_
  
  - [ ] 29.2 Implement inactive devices monitoring
    - Create table identifying devices without recent measurements
    - Add columns for object, user ID, last measurement, inactivity duration
    - Implement alerting for prolonged device inactivity
    - Add device troubleshooting guidance
    - _Requirements: 23.5_
  
  - [ ] 29.3 Create template management system
    - Implement template list with object type definitions and instance counts
    - Create template form for defining object types with parameter associations
    - Add template detail view with usage statistics and instance list
    - Implement template validation and dependency checking
    - _Requirements: 23.6_
  
  - [ ] 29.4 Implement API key management
    - Create key list with partial display and status indicators
    - Implement key generation form with name and optional expiration
    - Add one-time key display with copy functionality
    - Create key revocation with confirmation dialogs
    - _Requirements: 23.7_
  
  - [ ] 29.5 Create webhook configuration interface
    - Implement webhook form with URL validation and secret management
    - Add test functionality for sending test payloads
    - Create delivery history timeline with status tracking
    - Implement failure monitoring with alert system
    - _Requirements: 23.8_
  
  - [ ] 29.6 Implement plateforme statistics page
    - Create period filters for custom date range selection
    - Implement activity analysis for measurements and alerts
    - Add object type analysis by template usage
    - Create user analysis using opaque identifiers
    - Implement CSV export functionality
    - _Requirements: 23.9_
  
  - [ ]* 29.7 Write integration tests for Plateforme Admin features
    - Test template creation and application workflows
    - Test API key generation and management
    - Test webhook configuration and testing
    - Test plateforme statistics and reporting
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5, 23.6, 23.7, 23.8, 23.9_

- [ ] 30. Implement Individual User interface enhancements
  - [ ] 30.1 Create enhanced user dashboard
    - Implement personal KPIs (My Objects, Today's Alerts, Active/Inactive Devices)
    - Create quick object view grid with status indicators
    - Add 7-day alert history chart with object color coding
    - Implement recent alerts table (5 latest) with details
    - _Requirements: 24.1, 24.2, 24.3, 24.4_
  
  - [ ] 30.2 Implement object list with view toggles
    - Create toggle between grid and table views
    - Add search and filtering capabilities
    - Implement responsive grid layouts for object cards
    - Create comprehensive table view with all object details
    - _Requirements: 24.5_
  
  - [ ] 30.3 Enhance parameter configuration workflow
    - Implement guided workflow for Numerical parameter configuration
    - Create interactive Geospatial configuration with map tools
    - Add String parameter configuration with value management
    - Implement configuration validation and conflict detection
    - _Requirements: 24.8_
  
  - [ ] 30.4 Create comprehensive measurement history visualizations
    - Implement time-series charts for Numerical parameters with threshold zones
    - Create interactive maps for Geospatial history with zone/route visualization
    - Add timeline and frequency charts for String parameters
    - Implement time filters (1h, 24h, 7d, 30d, custom) and export options
    - _Requirements: 24.10_
  
  - [ ] 30.5 Enhance alert center functionality
    - Implement advanced filtering by object, parameter, type, period, read status
    - Create alert details view with related history links
    - Add bulk operations for marking as read and deletion
    - Implement alert statistics visualization over time
    - _Requirements: 24.11_
  
  - [ ]* 30.6 Write user experience tests for Individual interface
    - Test object creation and parameter configuration workflows
    - Test measurement history visualization and interaction
    - Test alert management and filtering
    - Test subscription management and limit enforcement
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5, 24.6, 24.7, 24.8, 24.9, 24.10, 24.11, 24.12, 24.13_

- [ ] 31. Implement registration and onboarding system
  - [ ] 31.1 Create account type selection interface
    - Implement visual cards for Individual vs Plateforme selection
    - Add feature comparison between account types
    - Create guided selection with help text
    - Implement responsive card layouts
    - _Requirements: 25.1_
  
  - [ ] 31.2 Implement registration forms
    - Create Individual registration form with personal information and password validation
    - Implement Plateforme registration form with company and admin details
    - Add plan selection with available options for account type
    - Create terms acceptance with required checkbox
    - _Requirements: 25.2, 25.3, 25.4, 25.5_
  
  - [ ] 31.3 Create email verification system
    - Implement confirmation email with clear instructions
    - Create verification page with success/error states
    - Add resend functionality for verification emails
    - Implement account activation workflow
    - _Requirements: 25.6_
  
  - [ ] 31.4 Implement onboarding tour and tutorials
    - Create guided onboarding tour for new users
    - Implement interactive tutorials for common workflows
    - Add contextual help with documentation links
    - Create progress tracking for onboarding completion
    - _Requirements: 25.7, 25.8, 25.9, 25.10_
  
  - [ ]* 31.5 Write registration flow tests
    - Test account type selection and form validation
    - Test email verification and account activation
    - Test onboarding tour and tutorial functionality
    - Test error handling and user guidance
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7, 25.8, 25.9, 25.10_

- [ ] 32. Implement responsive design and mobile optimizations
  - [ ] 32.1 Create mobile navigation system
    - Implement hamburger menu with slide-out panel
    - Add touch-friendly navigation controls
    - Create responsive sidebar adaptations
    - Implement mobile-optimized header components
    - _Requirements: 26.2_
  
  - [ ] 32.2 Optimize dashboard layouts for mobile
    - Reorganize KPI cards for single column viewing
    - Adapt charts for smaller screens with touch interactions
    - Create mobile-optimized table alternatives
    - Implement responsive grid systems
    - _Requirements: 26.3, 26.4, 26.5_
  
  - [ ] 32.3 Optimize form elements for touch devices
    - Implement appropriate input types for mobile
    - Add touch-friendly spacing and sizing
    - Create mobile-optimized form layouts
    - Implement touch gesture support
    - _Requirements: 26.5_
  
  - [ ] 32.4 Optimize visualizations for mobile
    - Create responsive chart scaling for smaller screens
    - Implement touch-friendly map controls
    - Add mobile-optimized interaction patterns
    - Create performance optimizations for mobile devices
    - _Requirements: 26.6, 26.7_
  
  - [ ] 32.5 Implement offline capabilities
    - Create service worker for offline functionality
    - Implement client-side caching for essential data
    - Add sync mechanism for reconnection
    - Create offline state indicators and guidance
    - _Requirements: 26.9_
  
  - [ ]* 32.6 Write cross-device compatibility tests
    - Test responsive behavior across screen sizes
    - Test touch interactions and mobile usability
    - Test offline functionality and reconnection
    - Test performance on mobile devices
    - _Requirements: 26.1, 26.2, 26.3, 26.4, 26.5, 26.6, 26.7, 26.8, 26.9, 26.10_

## Updated Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "27.1", "27.2", "27.3"] },
    { "id": 1, "tasks": ["2.1", "4.1", "5.1", "27.4", "27.5", "27.6"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.2", "5.2", "5.3", "27.7", "27.8"] },
    { "id": 3, "tasks": ["7.1", "7.2", "8.1", "10.1", "27.9", "27.10"] },
    { "id": 4, "tasks": ["7.3", "8.2", "8.3", "10.2", "10.3", "10.4", "31.1", "31.2"] },
    { "id": 5, "tasks": ["11.1", "11.2", "11.3", "13.1", "13.2", "13.3", "31.3", "31.4"] },
    { "id": 6, "tasks": ["14.1", "14.2", "14.3", "15.1", "15.2", "15.3", "32.1", "32.2"] },
    { "id": 7, "tasks": ["17.1", "17.2", "17.3", "18.1", "18.2", "18.3", "32.3", "32.4"] },
    { "id": 8, "tasks": ["19.1", "19.2", "19.3", "21.1", "21.2", "28.1", "28.2", "32.5"] },
    { "id": 9, "tasks": ["21.3", "22.1", "22.2", "22.3", "23.1", "23.2", "23.3", "28.3", "28.4"] },
    { "id": 10, "tasks": ["23.1", "23.2", "23.3", "24.1", "24.2", "24.3", "28.5", "28.6", "29.1", "29.2"] },
    { "id": 11, "tasks": ["24.4", "24.5", "24.6", "24.7", "29.3", "29.4", "29.5", "29.6", "30.1", "30.2"] },
    { "id": 12, "tasks": ["24.8", "24.9", "24.10", "24.11", "30.3", "30.4", "30.5", "31.5"] },
    { "id": 13, "tasks": ["25.1", "25.2", "25.3", "32.6"] }
  ]
}
```

## Implementation Priority Recommendations

**Phase 1 (MVP Core)**: Tasks 1-20 + 27.1-27.6 (Marketing basics) + 31.1-31.3 (Registration)
**Phase 2 (Enhanced UX)**: Tasks 21-26 + 27.7-27.10 + 31.4 (Onboarding) + 32.1-32.4 (Mobile)
**Phase 3 (Advanced Admin)**: Tasks 28-30 + 32.5-32.6 (Offline/Performance)
**Phase 4 (Polish)**: Remaining optional test tasks and optimizations

This updated task list now comprehensively covers all requirements from the detailed frontend description, ensuring complete implementation of the Yeofencer Frontend application.
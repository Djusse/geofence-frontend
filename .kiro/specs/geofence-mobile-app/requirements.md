# Requirements Document

## Introduction

Geofence Mobile est une application mobile React Native + Expo proof-of-concept dont le rôle unique est de transformer un smartphone en dispositif Geofence. L'application collecte les données des capteurs natifs du téléphone et les envoie périodiquement à l'API Geofence via le lien d'envoi fourni par la plateforme.

L'application est mono-objet : elle ne gère qu'un seul lien d'envoi à la fois. Pour surveiller un autre objet Geofence, l'utilisateur doit réinitialiser complètement l'application et reconfigurer un nouveau lien.

## Glossary

- **Mobile_App**: L'application mobile Geofence fonctionnant sur iOS et Android
- **User**: L'utilisateur de l'application mobile
- **Sensor**: Un capteur natif du smartphone (GPS, accéléromètre, batterie, etc.)
- **Geofence_API**: L'API backend Geofence qui reçoit les mesures
- **Sending_Link**: Le lien d'envoi complet fourni par Geofence contenant l'objetId et la clé API
- **Transmission**: Le processus d'envoi périodique et automatique des mesures collectées
- **Measure**: Une valeur collectée par un capteur à un instant donné
- **Batch_Request**: Une requête HTTP groupée contenant toutes les mesures de tous les capteurs actifs
- **Parameter_Id**: L'identifiant du paramètre Geofence auquel un capteur est mappé
- **Simulation_Mode**: Mode permettant de générer des valeurs aléatoires pour un capteur indisponible
- **Background_Mode**: Fonctionnement de l'application lorsque l'écran est éteint ou l'app minimisée
- **Network_Status**: État de la connexion réseau du téléphone
- **Send_Frequency**: Intervalle de temps entre deux envois pour un capteur donné
- **Onboarding**: Processus de configuration initiale de l'application

## Requirements

### Requirement 1: Configuration initiale de l'application

**User Story:** En tant qu'utilisateur, je veux configurer le lien d'envoi Geofence au premier lancement, afin que l'application puisse envoyer les mesures au bon objet.

#### Acceptance Criteria

1. WHEN THE User launches THE Mobile_App for the first time, THE Mobile_App SHALL display an onboarding screen
2. THE Mobile_App SHALL provide an input field to enter THE Sending_Link
3. WHEN THE User pastes a URL from clipboard, THE Mobile_App SHALL validate THE Sending_Link format in real-time
4. THE Mobile_App SHALL provide a button to test THE Sending_Link connectivity
5. WHEN THE User clicks the test button, THE Mobile_App SHALL send an empty payload to THE Geofence_API
6. IF THE Geofence_API responds with HTTP 200, THEN THE Mobile_App SHALL display a success indicator
7. IF THE Geofence_API responds with an error code, THEN THE Mobile_App SHALL display the error message
8. THE Mobile_App SHALL enable the "Continue" button only when THE Sending_Link is valid and connectivity test succeeded
9. WHEN THE User clicks "Continue" after successful validation, THE Mobile_App SHALL save THE Sending_Link securely
10. WHEN THE Sending_Link is saved, THE Mobile_App SHALL redirect THE User to the dashboard screen


### Requirement 2: Activation et configuration des capteurs

**User Story:** En tant qu'utilisateur, je veux activer et configurer individuellement chaque capteur disponible, afin de contrôler quelles données sont collectées et à quelle fréquence.

#### Acceptance Criteria

1. THE Mobile_App SHALL detect all available Sensors on THE device at launch
2. THE Mobile_App SHALL display THE list of supported Sensors grouped by category
3. WHEN A Sensor is not available on THE device, THE Mobile_App SHALL disable its activation toggle
4. WHEN THE User toggles A Sensor to active, THE Mobile_App SHALL request necessary permissions
5. IF THE User denies permission, THEN THE Mobile_App SHALL display an explanatory message and revert THE toggle to inactive
6. WHEN A Sensor is activated, THE Mobile_App SHALL display THE Send_Frequency selector for that Sensor
7. THE Mobile_App SHALL allow THE User to select A Send_Frequency from predefined options for each active Sensor
8. THE Mobile_App SHALL display THE last collected value for each active Sensor
9. WHEN THE User modifies THE Send_Frequency, THE Mobile_App SHALL apply THE new frequency immediately
10. THE Mobile_App SHALL prevent starting Transmission when no Sensor is active


### Requirement 3: Mapping manuel des capteurs aux paramètres Geofence

**User Story:** En tant qu'utilisateur, je veux saisir manuellement le Parameter_Id pour chaque capteur, afin de mapper correctement mes capteurs aux paramètres configurés dans Geofence.

#### Acceptance Criteria

1. THE Mobile_App SHALL provide an onboarding step for entering Parameter_Id mappings
2. THE Mobile_App SHALL allow THE User to skip THE Parameter_Id mapping step during onboarding
3. THE Mobile_App SHALL allow THE User to enter A Parameter_Id for each available Sensor
4. WHEN THE User enters A Parameter_Id, THE Mobile_App SHALL validate THE format
5. THE Mobile_App SHALL save Parameter_Id mappings in persistent storage
6. WHEN THE User modifies A Parameter_Id from THE sensors screen, THE Mobile_App SHALL stop THE Transmission
7. THE Mobile_App SHALL exclude Sensors without A Parameter_Id from THE Batch_Request
8. THE Mobile_App SHALL display A visual indicator for Sensors that have A configured Parameter_Id
9. THE Mobile_App SHALL allow THE User to edit Parameter_Id mappings at any time from THE sensors configuration screen
10. WHEN THE User saves A Parameter_Id mapping, THE Mobile_App SHALL display A confirmation message


### Requirement 4: Collecte des données des capteurs

**User Story:** En tant qu'utilisateur, je veux que l'application collecte automatiquement les données de tous les capteurs actifs, afin de disposer de mesures en temps réel.

#### Acceptance Criteria

1. WHEN A Sensor is activated, THE Mobile_App SHALL start collecting Measures from that Sensor
2. THE Mobile_App SHALL collect A Measure from each active Sensor at THE configured Send_Frequency
3. THE Mobile_App SHALL store THE last collected Measure value for each Sensor in memory
4. THE Mobile_App SHALL record THE timestamp of each Measure collection in ISO 8601 format
5. WHEN A Sensor collection fails, THE Mobile_App SHALL log THE error without stopping other Sensors
6. THE Mobile_App SHALL update THE displayed Measure values in real-time on THE dashboard
7. FOR GPS position Sensor, THE Mobile_App SHALL collect latitude, longitude, altitude, speed, and heading
8. FOR accelerometer Sensor, THE Mobile_App SHALL calculate THE magnitude from x, y, z axes
9. FOR battery Sensor, THE Mobile_App SHALL collect both level percentage and charging state
10. FOR network Sensor, THE Mobile_App SHALL detect THE connection type


### Requirement 5: Envoi groupé des mesures à l'API Geofence

**User Story:** En tant qu'utilisateur, je veux que l'application envoie toutes les mesures en une seule requête groupée, afin d'optimiser la consommation réseau et batterie.

#### Acceptance Criteria

1. THE Mobile_App SHALL determine THE global Send_Frequency as THE minimum frequency among all active Sensors
2. WHEN THE global Send_Frequency interval elapses, THE Mobile_App SHALL construct A Batch_Request
3. THE Mobile_App SHALL include in THE Batch_Request only Sensors whose individual Send_Frequency has elapsed
4. THE Batch_Request SHALL contain A measures array with all collected Measures
5. FOR each Measure in THE Batch_Request, THE Mobile_App SHALL include parametreId, capteurId, valeur, and timestampCapture
6. THE Batch_Request SHALL include A global timestamp in ISO 8601 format
7. THE Batch_Request SHALL include device information with plateforme and version
8. FOR GPS position Measures, THE Mobile_App SHALL format THE value as GeoJSON Point with coordinates array
9. THE Mobile_App SHALL send THE Batch_Request via HTTP POST to THE Sending_Link
10. THE Mobile_App SHALL set A 10 seconds timeout for each HTTP request
11. WHEN THE Geofence_API responds with HTTP 200, THE Mobile_App SHALL record A successful send in THE logs
12. WHEN THE Geofence_API responds with an error, THE Mobile_App SHALL record THE error details in THE logs


### Requirement 6: Fonctionnement en arrière-plan

**User Story:** En tant qu'utilisateur, je veux que l'application continue de collecter et envoyer les mesures même quand l'écran est éteint, afin d'assurer une surveillance continue.

#### Acceptance Criteria

1. WHEN THE User starts THE Transmission, THE Mobile_App SHALL register A background task
2. WHILE THE Mobile_App is in Background_Mode, THE Mobile_App SHALL continue collecting Measures from active Sensors
3. WHILE THE Mobile_App is in Background_Mode, THE Mobile_App SHALL continue sending Batch_Requests at THE configured frequency
4. WHERE THE device runs iOS, THE Mobile_App SHALL warn THE User that frequencies below 15 minutes are only reliable in foreground
5. WHERE THE device runs Android, THE Mobile_App SHALL maintain persistent background service
6. WHEN THE device has no Network_Status, THE Mobile_App SHALL discard unsent Measures
7. THE Mobile_App SHALL update THE last send timestamp even when in Background_Mode
8. WHEN THE User returns to foreground, THE Mobile_App SHALL refresh THE displayed values
9. THE Mobile_App SHALL consume less than 5% battery per hour during normal operation
10. WHEN THE background task fails to register, THE Mobile_App SHALL display an error message and disable THE start button


### Requirement 7: Contrôle de la transmission

**User Story:** En tant qu'utilisateur, je veux pouvoir démarrer et arrêter la transmission à tout moment, afin de contrôler quand mes données sont envoyées.

#### Acceptance Criteria

1. THE Mobile_App SHALL provide A toggle button to start and stop THE Transmission
2. WHEN THE Network_Status is disconnected, THE Mobile_App SHALL disable THE start button
3. WHEN no Sensor is active, THE Mobile_App SHALL disable THE start button and display an explanatory message
4. WHEN THE User clicks THE start button, THE Mobile_App SHALL begin THE Transmission immediately
5. WHEN THE Transmission is active, THE Mobile_App SHALL change THE button label to "Stop Transmission"
6. WHEN THE User clicks THE stop button, THE Mobile_App SHALL stop THE Transmission immediately
7. WHEN THE Transmission is stopped, THE Mobile_App SHALL cancel THE background task
8. THE Mobile_App SHALL display THE current Transmission status as A badge on THE dashboard
9. WHEN THE Transmission starts, THE Mobile_App SHALL update THE status badge to "ACTIVE"
10. WHEN THE Transmission stops, THE Mobile_App SHALL update THE status badge to "PAUSED"


### Requirement 8: Affichage du dashboard temps réel

**User Story:** En tant qu'utilisateur, je veux voir en temps réel le statut des envois et les dernières valeurs collectées, afin de surveiller le bon fonctionnement de l'application.

#### Acceptance Criteria

1. THE Mobile_App SHALL display THE global status badge indicating ACTIVE, ERROR, PAUSED, or INACTIVE
2. THE Mobile_App SHALL display THE timestamp of THE last successful send
3. THE Mobile_App SHALL display THE total count of successful sends since launch
4. THE Mobile_App SHALL display THE total count of errors since launch
5. THE Mobile_App SHALL display THE count of active Sensors out of total available Sensors
6. FOR each active Sensor, THE Mobile_App SHALL display THE last collected value with unit
7. FOR each active Sensor, THE Mobile_App SHALL display A freshness indicator
8. WHEN A Measure is older than twice THE Send_Frequency, THE Mobile_App SHALL change THE freshness indicator color to orange
9. FOR numeric Sensors, THE Mobile_App SHALL display A sparkline chart of THE last 5 values
10. FOR GPS position Sensor, THE Mobile_App SHALL display A minimap centered on THE last position
11. THE Mobile_App SHALL update THE dashboard display in real-time without page reload
12. THE Mobile_App SHALL display THE last 5 send logs with status and timestamp


### Requirement 9: Historique des envois

**User Story:** En tant qu'utilisateur, je veux consulter l'historique des 100 derniers envois, afin de vérifier que mes données sont bien transmises et diagnostiquer d'éventuels problèmes.

#### Acceptance Criteria

1. THE Mobile_App SHALL store THE last 100 send logs in memory
2. THE Mobile_App SHALL display A logs screen accessible via tab navigation
3. FOR each log entry, THE Mobile_App SHALL display success or error status icon
4. FOR each log entry, THE Mobile_App SHALL display THE precise timestamp
5. FOR each log entry, THE Mobile_App SHALL display THE number of Measures included
6. FOR each log entry, THE Mobile_App SHALL display THE HTTP status code
7. FOR each log entry, THE Mobile_App SHALL display THE request duration in milliseconds
8. WHEN A send fails, THE Mobile_App SHALL display THE error message in THE log entry
9. THE Mobile_App SHALL allow THE User to expand A log entry to view THE full JSON payload
10. THE Mobile_App SHALL provide A filter to show all logs, only successes, or only errors
11. THE Mobile_App SHALL provide A clear button to delete all logs with confirmation dialog
12. THE Mobile_App SHALL discard all logs when THE application is closed


### Requirement 10: Notifications d'erreurs

**User Story:** En tant qu'utilisateur, je veux être notifié après plusieurs erreurs consécutives, afin d'être alerté en cas de problème de transmission.

#### Acceptance Criteria

1. THE Mobile_App SHALL count consecutive send errors
2. WHEN THE Mobile_App detects 3 consecutive send errors, THE Mobile_App SHALL send A local notification
3. THE local notification SHALL contain THE error type and timestamp
4. THE Mobile_App SHALL reset THE consecutive error counter when A send succeeds
5. THE Mobile_App SHALL provide A settings toggle to enable or disable error notifications
6. WHEN THE User disables error notifications, THE Mobile_App SHALL stop sending notifications but continue counting errors
7. THE Mobile_App SHALL display THE consecutive error count on THE dashboard when greater than zero
8. WHEN THE User taps THE error notification, THE Mobile_App SHALL open THE logs screen
9. THE Mobile_App SHALL request notification permission during onboarding
10. IF THE User denies notification permission, THE Mobile_App SHALL disable THE notifications toggle in settings


### Requirement 11: Mode simulation pour capteurs indisponibles

**User Story:** En tant qu'utilisateur, je veux activer un mode simulation pour les capteurs non disponibles sur mon appareil, afin de tester l'envoi de données sans matériel physique.

#### Acceptance Criteria

1. WHERE A Sensor is not available on THE device, THE Mobile_App SHALL display A simulation mode toggle
2. WHEN THE User activates simulation mode for A Sensor, THE Mobile_App SHALL allow configuring value ranges
3. THE Mobile_App SHALL allow THE User to define minimum and maximum values for simulated numeric Sensors
4. THE Mobile_App SHALL allow THE User to define A list of possible values for simulated string Sensors
5. WHEN simulation mode is active for A Sensor, THE Mobile_App SHALL generate random values within THE configured range
6. THE Mobile_App SHALL generate simulated Measures at THE configured Send_Frequency
7. THE Mobile_App SHALL include simulated Measures in THE Batch_Request with A simulation flag
8. THE Mobile_App SHALL display A visual indicator for Sensors operating in simulation mode
9. WHEN A Sensor becomes available, THE Mobile_App SHALL allow THE User to switch from simulation to real mode
10. THE Mobile_App SHALL save simulation configuration in persistent storage


### Requirement 12: Indicateur de statut réseau

**User Story:** En tant qu'utilisateur, je veux voir l'état de ma connexion réseau en temps réel, afin de savoir si mes données peuvent être envoyées.

#### Acceptance Criteria

1. THE Mobile_App SHALL detect THE Network_Status at launch
2. THE Mobile_App SHALL monitor THE Network_Status continuously while running
3. WHEN THE Network_Status changes, THE Mobile_App SHALL update THE network indicator in real-time
4. THE Mobile_App SHALL display THE network indicator on THE dashboard
5. WHEN THE Network_Status is connected, THE Mobile_App SHALL display A green network indicator
6. WHEN THE Network_Status is disconnected, THE Mobile_App SHALL display A red network indicator
7. WHEN THE Network_Status is disconnected, THE Mobile_App SHALL disable THE start Transmission button
8. WHEN THE Network_Status is disconnected during active Transmission, THE Mobile_App SHALL continue collecting but not sending Measures
9. WHEN THE Network_Status reconnects during active Transmission, THE Mobile_App SHALL resume sending Measures immediately
10. THE Mobile_App SHALL display THE network connection type in THE dashboard


### Requirement 13: Réinitialisation de l'application

**User Story:** En tant qu'utilisateur, je veux pouvoir réinitialiser complètement l'application, afin de configurer un nouveau lien d'envoi pour un autre objet Geofence.

#### Acceptance Criteria

1. THE Mobile_App SHALL provide A reset option in THE settings screen
2. WHEN THE User clicks THE reset button, THE Mobile_App SHALL display A confirmation dialog
3. THE confirmation dialog SHALL require THE User to copy A random word in uppercase letters
4. THE Mobile_App SHALL generate A random word for each reset attempt
5. WHEN THE User enters THE correct confirmation word, THE Mobile_App SHALL delete all stored configuration
6. THE Mobile_App SHALL delete THE Sending_Link from secure storage
7. THE Mobile_App SHALL delete all Parameter_Id mappings
8. THE Mobile_App SHALL delete all Sensor configurations
9. THE Mobile_App SHALL delete all logs from memory
10. WHEN THE reset is complete, THE Mobile_App SHALL redirect THE User to THE onboarding screen
11. THE Mobile_App SHALL stop THE Transmission before performing THE reset
12. IF THE User cancels THE confirmation dialog, THE Mobile_App SHALL abort THE reset operation


### Requirement 14: Modification du lien d'envoi

**User Story:** En tant qu'utilisateur, je veux pouvoir modifier le lien d'envoi depuis les paramètres, afin de corriger une erreur de configuration sans réinitialiser l'application.

#### Acceptance Criteria

1. THE Mobile_App SHALL provide A modify button for THE Sending_Link in THE settings screen
2. WHEN THE User clicks THE modify button, THE Mobile_App SHALL display THE Sending_Link input field
3. THE Mobile_App SHALL mask THE Sending_Link by default with option to reveal
4. WHEN THE User clicks reveal, THE Mobile_App SHALL display THE full Sending_Link for 30 seconds
5. AFTER 30 seconds, THE Mobile_App SHALL automatically mask THE Sending_Link again
6. THE Mobile_App SHALL validate THE new Sending_Link format in real-time
7. THE Mobile_App SHALL provide A test connectivity button in THE modify screen
8. WHEN THE connectivity test succeeds, THE Mobile_App SHALL enable THE save button
9. WHEN THE User saves THE new Sending_Link, THE Mobile_App SHALL stop THE Transmission
10. WHEN THE new Sending_Link is saved, THE Mobile_App SHALL display A success message
11. THE Mobile_App SHALL require A new connectivity test after each Sending_Link modification
12. IF THE User cancels THE modification, THE Mobile_App SHALL preserve THE previous Sending_Link


### Requirement 15: Gestion des permissions

**User Story:** En tant qu'utilisateur, je veux être guidé clairement lors des demandes de permissions, afin de comprendre pourquoi chaque permission est nécessaire et pouvoir corriger si je refuse accidentellement.

#### Acceptance Criteria

1. WHEN A Sensor requires permissions not yet granted, THE Mobile_App SHALL request THE permissions
2. THE Mobile_App SHALL display AN explanatory message before requesting each permission
3. THE explanatory message SHALL explain why THE permission is needed and what data will be collected
4. IF THE User denies A permission, THEN THE Mobile_App SHALL display A message explaining how to grant it in device settings
5. WHEN THE User returns from device settings, THE Mobile_App SHALL re-check permission status
6. THE Mobile_App SHALL request location permission with "always allow" option for background operation
7. THE Mobile_App SHALL explain that background location is required for continuous GPS tracking
8. IF THE User grants only "while using" location permission, THEN THE Mobile_App SHALL warn that GPS will not work in Background_Mode
9. THE Mobile_App SHALL request notification permission during onboarding
10. THE Mobile_App SHALL list all required permissions in THE settings screen with their grant status
11. WHEN THE User attempts to activate A Sensor with denied permission, THE Mobile_App SHALL display THE explanatory message again
12. THE Mobile_App SHALL provide A button to open device settings for permission management


### Requirement 16: Démarrage automatique de la transmission

**User Story:** En tant qu'utilisateur, je veux que la transmission reprenne automatiquement au lancement si elle était active avant fermeture, afin de ne pas avoir à la redémarrer manuellement.

#### Acceptance Criteria

1. THE Mobile_App SHALL provide A settings toggle for automatic Transmission restart
2. WHEN automatic restart is enabled, THE Mobile_App SHALL save THE Transmission state on stop
3. WHEN THE User launches THE Mobile_App with automatic restart enabled, THE Mobile_App SHALL check THE last Transmission state
4. IF THE Transmission was active before THE last app closure, THEN THE Mobile_App SHALL start THE Transmission automatically
5. THE Mobile_App SHALL verify Network_Status before automatic restart
6. IF THE Network_Status is disconnected, THEN THE Mobile_App SHALL defer automatic restart until connection is available
7. THE Mobile_App SHALL verify that at least one Sensor is active before automatic restart
8. IF no Sensor is active, THEN THE Mobile_App SHALL not perform automatic restart
9. WHEN automatic restart succeeds, THE Mobile_App SHALL display A notification
10. THE Mobile_App SHALL default THE automatic restart toggle to disabled for new installations
11. WHEN THE User disables automatic restart, THE Mobile_App SHALL stop saving THE Transmission state
12. THE Mobile_App SHALL display THE automatic restart setting status on THE dashboard


### Requirement 17: Capteurs GPS supportés

**User Story:** En tant qu'utilisateur, je veux collecter les données GPS incluant position, vitesse, altitude et cap, afin de fournir des informations géospatiales complètes à Geofence.

#### Acceptance Criteria

1. THE Mobile_App SHALL support GPS position Sensor providing latitude and longitude
2. THE Mobile_App SHALL support GPS vitesse Sensor providing speed in km/h
3. THE Mobile_App SHALL support GPS altitude Sensor providing altitude in meters
4. THE Mobile_App SHALL support GPS cap Sensor providing heading in degrees
5. THE Mobile_App SHALL convert speed from m/s to km/h before sending
6. THE Mobile_App SHALL format GPS position as GeoJSON Point with coordinates array
7. WHEN THE device is immobile, THE Mobile_App SHALL return 0 for vitesse
8. WHEN THE device is immobile, THE Mobile_App SHALL return -1 for cap
9. THE Mobile_App SHALL use best accuracy mode for GPS location
10. THE Mobile_App SHALL handle GPS unavailability gracefully without crashing


### Requirement 18: Capteurs de mouvement supportés

**User Story:** En tant qu'utilisateur, je veux collecter les données d'accélération, afin de détecter les mouvements et vibrations du téléphone.

#### Acceptance Criteria

1. THE Mobile_App SHALL support accelerometer Sensor
2. THE Mobile_App SHALL collect x, y, and z acceleration values
3. THE Mobile_App SHALL calculate THE acceleration magnitude as square root of sum of squares
4. THE Mobile_App SHALL express acceleration magnitude in m/s²
5. THE Mobile_App SHALL include earth gravity in THE acceleration measurement
6. THE Mobile_App SHALL handle accelerometer unavailability gracefully
7. THE Mobile_App SHALL support gyroscope Sensor for rotation data
8. THE Mobile_App SHALL support magnetometer Sensor for magnetic field data
9. THE Mobile_App SHALL support barometer Sensor for atmospheric pressure in hPa
10. WHEN A movement Sensor is unavailable, THE Mobile_App SHALL display it as unavailable in THE Sensors list


### Requirement 19: Capteurs système supportés

**User Story:** En tant qu'utilisateur, je veux collecter les données système du téléphone incluant batterie et réseau, afin de surveiller l'état du dispositif.

#### Acceptance Criteria

1. THE Mobile_App SHALL support battery level Sensor providing percentage between 0 and 100
2. THE Mobile_App SHALL support battery state Sensor providing charging status
3. THE Mobile_App SHALL map battery state to EN_CHARGE, DECHARGE, PLEINE, or INCONNUE
4. THE Mobile_App SHALL support network type Sensor detecting connection type
5. THE Mobile_App SHALL map network type to WIFI, 4G, 3G, 2G, 5G, ETHERNET, AUCUNE, or INCONNUE
6. THE Mobile_App SHALL support brightness Sensor as proxy for ambient light
7. THE Mobile_App SHALL support pedometer Sensor for step count
8. WHERE THE device runs iOS, THE Mobile_App SHALL enable pedometer Sensor
9. WHERE THE device runs Android, THE Mobile_App SHALL check pedometer availability before enabling
10. THE Mobile_App SHALL count steps since THE last send for pedometer Measures


### Requirement 20: Compatibilité plateforme et performance

**User Story:** En tant qu'utilisateur, je veux que l'application fonctionne de manière performante sur iOS et Android, afin d'avoir une expérience fluide sans drain excessif de batterie.

#### Acceptance Criteria

1. THE Mobile_App SHALL support iOS version 15.0 and above
2. THE Mobile_App SHALL support Android API level 26 and above
3. THE Mobile_App SHALL operate in portrait orientation only
4. THE Mobile_App SHALL lock screen orientation to portrait
5. THE Mobile_App SHALL consume less than 5% battery per hour during normal operation with standard frequencies
6. THE Mobile_App SHALL have A bundle size smaller than 50 MB
7. THE Mobile_App SHALL store all data in memory without local database
8. THE Mobile_App SHALL keep sparkline charts data in session memory only
9. WHEN THE application closes, THE Mobile_App SHALL discard all in-memory data except configuration
10. THE Mobile_App SHALL optimize for phone screens and not tablets
11. THE Mobile_App SHALL use React Native 0.74 or higher
12. THE Mobile_App SHALL use Expo SDK 51 or higher

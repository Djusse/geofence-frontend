# Implementation Plan: Geofence Mobile App

## Overview

Implémentation d'une application React Native + Expo SDK 51+ transformant un smartphone en dispositif IoT Geofence. Le développement suit un ordre logique : fondations (config, types, services) → état global → capteurs → UI → écrans → navigation → fonctionnalités avancées → tests.

**Langage :** TypeScript strict  
**Framework :** React Native 0.74+ / Expo SDK 51+  
**Navigation :** Expo Router 3.5+ (file-based)  
**State :** Zustand 4.5+

## Tasks

- [ ] 1. Initialisation et configuration du projet Expo
  - [ ] 1.1 Créer la structure du projet Expo avec TypeScript strict
    - Initialiser le projet avec `npx create-expo-app geofence-mobile --template expo-router`
    - Configurer `tsconfig.json` en mode strict (`"strict": true`)
    - Configurer `app.json` / `app.config.ts` : nom, slug, orientation portrait, permissions Android/iOS
    - Configurer `babel.config.js` et `metro.config.js` pour Expo Router
    - Créer la structure de dossiers : `app/`, `components/`, `services/`, `store/`, `types/`, `constants/`, `utils/`, `hooks/`
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.11, 20.12_
    - _Design: Architecture → Technology Stack, Project Structure_
  - [ ] 1.2 Installer et configurer les dépendances natives Expo
    - Installer `expo-location`, `expo-sensors`, `expo-battery`, `expo-network`, `expo-brightness`, `expo-pedometer`
    - Installer `expo-task-manager`, `expo-background-fetch`, `expo-notifications`
    - Installer `expo-secure-store`, `expo-linking`
    - Installer `axios`, `zustand`, `react-native-reanimated`, `@expo/vector-icons`
    - Installer les dépendances de test : `jest`, `@testing-library/react-native`, `fast-check`, `msw`
    - Configurer `jest.config.js` avec preset `jest-expo` et les mocks natifs
    - _Requirements: 20.11, 20.12_
    - _Design: Architecture → Technology Stack, Native Modules_

- [ ] 2. Design system — tokens, thème et constantes
  - [ ] 2.1 Créer les tokens de design (couleurs, typographie, espacements)
    - Créer `constants/theme.ts` : exporter `colors`, `typography`, `spacing`, `borderRadius`, `shadows` selon les specs du design
    - **Thème lumineux (light mode)** : fond blanc/blanc cassé, textes noirs, bleus vifs pour l'interactivité
    - Palette principale : `surface: '#F8FAFC'` (background page), `white: '#FFFFFF'` (cards), `ink: '#0F172A'` (texte), `primary: '#2563EB'` (CTA), `primaryDark: '#1E3A8A'` (gradients)
    - Couleurs de statut avec fonds clairs : `success/#059669`+`successLight/#D1FAE5`, `error/#DC2626`+`errorLight/#FEE2E2`, `warning/#D97706`+`warningLight/#FEF3C7`, `pause/#7C3AED`+`pauseLight/#EDE9FE`
    - Système typographique complet : `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`
    - _Requirements: 20.3_
    - _Design: Components → Design System → Color Palette, Typography System, Spacing and Layout_
  - [ ] 2.2 Créer les constantes de configuration de l'application
    - Créer `constants/config.ts` : `APP_VERSION`, `MAX_LOGS`, `CONSECUTIVE_ERROR_THRESHOLD`, `REQUEST_TIMEOUT_MS`, `LINK_REVEAL_DURATION_MS`, `BACKGROUND_TASK_NAME`
    - Créer `constants/frequencies.ts` : tableau `DEFAULT_FREQUENCIES` avec label, value (secondes), usage
    - Créer `constants/sensors.ts` : catalogue complet `SENSOR_CATALOG` avec les 10 capteurs (gps_position, gps_vitesse, gps_altitude, gps_cap, accelerometre, batterie, batterie_etat, reseau_type, barometre, podometre)
    - _Requirements: 2.7, 5.1, 9.1, 17.1–17.4, 18.1, 18.7–18.9, 19.1–19.7_
    - _Design: Data Models → Sensor Definitions Catalog_

- [ ] 3. Définitions TypeScript
  - [ ] 3.1 Créer les types capteurs et état global
    - Créer `types/sensor.types.ts` : `SensorConfig`, `SensorValue`, `SensorType` (`'NUMERIQUE' | 'GEOSPATIAL' | 'CHAINE'`), `SensorCategory`, `SimulationConfig`
    - Créer `types/common.types.ts` : `NetworkStatus`, `TransmissionStatus` (`'ACTIF' | 'ERREUR' | 'PAUSE' | 'INACTIF'`), `SendResult`, `AppStatus`
    - _Requirements: 4.1–4.10, 11.1–11.10, 12.1–12.10, 19.3–19.5_
    - _Design: Architecture → State Management → sensorStore_
  - [ ] 3.2 Créer les types API et logs
    - Créer `types/api.types.ts` : `GeofenceBatchRequest`, `MeasurePayload`, `GeoJSONPoint`, `AppareilInfo`
    - Créer `types/log.types.ts` : `LogEntry`, `LogFilter` (`'all' | 'success' | 'error'`), `LogState`
    - _Requirements: 5.4–5.8, 9.1–9.12_
    - _Design: Data Models → API Request/Response Types, Architecture → State Management → logStore_

- [ ] 4. Services de base — stockage et client API
  - [ ] 4.1 Implémenter le service de stockage sécurisé
    - Créer `services/storage/storageService.ts` : wrapper autour d'`expo-secure-store`
    - Méthodes : `saveSendingLink`, `getSendingLink`, `deleteSendingLink`, `saveParameterMappings`, `getParameterMappings`, `saveSensorConfigs`, `getSensorConfigs`, `saveAppPreferences`, `getAppPreferences`, `clearAll`
    - Toutes les méthodes sont async et gèrent les erreurs silencieusement (retour `null` si absent)
    - _Requirements: 1.9, 3.5, 11.10, 13.5–13.9, 14.9_
    - _Design: Architecture → Project Structure → services/storage_
  - [ ] 4.2 Implémenter le client API Geofence avec Axios
    - Créer `services/api/client.ts` : instance Axios avec timeout 10s, header `Content-Type: application/json`
    - Créer `services/api/geofence.ts` : `sendBatch(link, payload)`, `testConnectivity(link)`
    - Gérer les erreurs Axios : timeout (`ECONNABORTED`), erreur serveur (4xx/5xx), erreur réseau (pas de réponse)
    - Retourner `SendResult` avec `success`, `httpCode`, `duration`, `error?`, `category?`
    - _Requirements: 1.5, 1.6, 1.7, 5.9, 5.10, 5.11, 5.12_
    - _Design: Error Handling → Network Request Error Handling_
  - [ ] 4.3 Implémenter les utilitaires de validation et formatage
    - Créer `utils/validators.ts` : `validateSendingLink(url)` (HTTPS, domaine valide), `validateParameterId(id)` (non vide, sans espaces)
    - Créer `utils/formatters.ts` : `formatTimestamp(date)` ISO 8601, `formatDuration(ms)`, `formatSensorValue(value, type, unit)`, `formatRelativeTime(date)`, `generateRandomWord(length)`
    - Créer `utils/permissions.ts` : mappage capteur → permissions requises, `getSensorPermissions(sensorId)`
    - _Requirements: 1.3, 3.4, 13.3, 13.4, 15.1_
    - _Design: Architecture → Project Structure → utils/_

- [ ] 5. State management — stores Zustand
  - [ ] 5.1 Implémenter `appStore` (état global de l'application)
    - Créer `store/appStore.ts` avec Zustand
    - State : `sendingLink`, `isConfigured`, `isTransmitting`, `autoRestart`, `notificationsEnabled`, `lastSuccessAt`, `lastErrorAt`, `totalSent`, `totalErrors`, `consecutiveErrors`, `networkStatus`
    - Actions : `setSendingLink`, `startTransmission`, `stopTransmission`, `recordSuccess`, `recordError(msg)`, `setNetworkStatus`, `setAutoRestart`, `setNotificationsEnabled`, `resetApp`
    - Persister `sendingLink`, `isConfigured`, `autoRestart`, `notificationsEnabled` via `storageService` au changement
    - _Requirements: 7.1–7.10, 10.1–10.7, 12.3, 16.1–16.12_
    - _Design: Architecture → State Management → appStore_
  - [ ] 5.2 Implémenter `sensorStore` (configurations et valeurs capteurs)
    - Créer `store/sensorStore.ts` avec Zustand
    - State : `sensors: SensorConfig[]` (initialisé depuis `SENSOR_CATALOG`), `activeSensorIds: string[]`, `values: Map<string, SensorValue>`, `parameterMappings: Map<string, string>`, `sparklineData: Map<string, number[]>`
    - Actions : `toggleSensor(id)`, `setFrequency(id, seconds)`, `setParameterId(sensorId, parametreId)`, `updateValue(id, value)`, `updateSparkline(id, value)`, `setAvailability(id, available)`, `loadFromStorage()`, `persistToStorage()`
    - _Requirements: 2.1–2.10, 3.1–3.10, 4.3, 8.6–8.9_
    - _Design: Architecture → State Management → sensorStore_
  - [ ] 5.3 Implémenter `logStore` (historique en mémoire)
    - Créer `store/logStore.ts` avec Zustand
    - State : `logs: LogEntry[]`, `maxLogs: 100`
    - Actions : `addLog(entry)` avec comportement buffer circulaire (supprimer l'entrée la plus ancienne si > 100), `clearLogs()`, `filterLogs(filter: LogFilter): LogEntry[]`
    - _Requirements: 9.1–9.12_
    - _Design: Architecture → State Management → logStore_

- [ ] 6. Checkpoint — fondations
  - Vérifier que TypeScript compile sans erreur (`npx tsc --noEmit`)
  - Vérifier que les tests de stores passent, poser des questions si nécessaire

- [ ] 7. Services capteurs
  - [ ] 7.1 Implémenter le service GPS (`gpsService.ts`)
    - Créer `services/sensors/gpsService.ts`
    - `readPosition()` : `expo-location` en `Accuracy.BestForNavigation`, retourne `GeoJSONPoint` `{type:'Point', coordinates:[lng,lat]}`
    - `readSpeed(location)` : convertir `m/s → km/h` (`* 3.6`), retourner `0` si `null` ou immobile
    - `readAltitude(location)` : lire `altitude` en mètres
    - `readHeading(location)` : lire `heading` en degrés, retourner `-1` si immobile (`speed === 0`)
    - Détecter disponibilité GPS via `Location.hasServicesEnabledAsync()`
    - _Requirements: 17.1–17.10, 4.7_
    - _Design: Architecture → Sensor Data Collection Flow_
  - [ ] 7.2 Implémenter le service mouvement (`motionService.ts`)
    - Créer `services/sensors/motionService.ts`
    - `readAccelerometer()` : lire `{x,y,z}`, calculer magnitude `√(x²+y²+z²)` en m/s²
    - `readGyroscope()` : lire `{x,y,z}` rotation depuis `expo-sensors`
    - `readMagnetometer()` : lire `{x,y,z}` depuis `expo-sensors`
    - `readBarometer()` : lire `pressure` en hPa depuis `expo-sensors`
    - Chaque lecture gère l'indisponibilité (`isAvailableAsync()`) sans crash
    - _Requirements: 18.1–18.10, 4.8_
    - _Design: Architecture → Native Modules_
  - [ ] 7.3 Implémenter le service système (`systemService.ts`)
    - Créer `services/sensors/systemService.ts`
    - `readBatteryLevel()` : `expo-battery` → pourcentage `0–100`
    - `readBatteryState()` : mapper `BatteryState` → `'EN_CHARGE' | 'DECHARGE' | 'PLEINE' | 'INCONNUE'`
    - `readNetworkType()` : `expo-network` → mapper `NetworkStateType` → `'WIFI' | '4G' | '3G' | '2G' | '5G' | 'ETHERNET' | 'AUCUNE' | 'INCONNUE'`
    - `readBrightness()` : `expo-brightness` → valeur `0–1`
    - `readPedometer(since)` : `expo-pedometer` → pas depuis `since` (iOS natif, Android conditionnel)
    - _Requirements: 19.1–19.10, 4.9, 4.10_
    - _Design: Architecture → Native Modules_
  - [ ] 7.4 Implémenter l'orchestrateur de capteurs (`sensorService.ts`)
    - Créer `services/sensors/sensorService.ts`
    - `readSensor(sensor: SensorConfig): Promise<SensorValue | null>` : dispatcher vers le bon service selon `sensor.category`
    - `collectAllActiveSensors()` : `Promise.allSettled` sur tous les capteurs actifs, ignorer les échecs
    - `buildBatchPayload(measures, sendingLink): GeofenceBatchRequest` : construire le payload complet avec `timestamp`, `appareil`, `mesures[]`
    - `shouldIncludeSensor(sensor, now)` : vérifier si `elapsedTime >= frequencySeconds`
    - Support du mode simulation : si `sensor.simulationConfig`, générer valeur aléatoire dans les bornes
    - _Requirements: 5.1–5.8, 11.5–11.7, 4.5_
    - _Design: Architecture → Sensor Data Collection Flow, Background Task Flow_

- [ ] 8. Service tâche de fond (`backgroundService.ts`)
  - [ ] 8.1 Implémenter la définition et l'enregistrement de la tâche de fond
    - Créer `services/background/backgroundService.ts`
    - Définir la tâche `TaskManager.defineTask(BACKGROUND_TASK_NAME, handler)` : collecter les capteurs actifs, construire le batch, envoyer à l'API, mettre à jour `appStore` et `logStore`
    - `registerBackgroundTask(minimumInterval)` : `BackgroundFetch.registerTaskAsync` avec `stopOnTerminate: false`, `startOnBoot: true`
    - `unregisterBackgroundTask()` : `BackgroundFetch.unregisterTaskAsync`
    - Gérer l'échec d'enregistrement : afficher alerte, désactiver le bouton démarrer
    - Avertir iOS si fréquence < 15 minutes
    - _Requirements: 6.1–6.10_
    - _Design: Architecture → Background Task Flow, Error Handling → Background Task Error Handling_
  - [ ] 8.2 Implémenter le hook `useBackgroundTask`
    - Créer `hooks/useBackgroundTask.ts`
    - `start()` : vérifier réseau + capteurs actifs → `registerBackgroundTask` → `appStore.startTransmission()`
    - `stop()` : `unregisterBackgroundTask()` → `appStore.stopTransmission()`
    - Exposer `isRegistered`, `isAvailable` (support OS), `lastError`
    - _Requirements: 6.1–6.10, 7.4, 7.7_
    - _Design: Architecture → Project Structure → hooks/_

- [ ] 9. Hooks de collecte et permissions
  - [ ] 9.1 Implémenter `usePermissions`
    - Créer `hooks/usePermissions.ts`
    - `requestPermissionForSensor(sensorId)` : demander la permission appropriée avec message explicatif avant la demande
    - Gérer le cas "refus" : afficher alerte avec lien vers les paramètres système (`Linking.openSettings()`)
    - `checkPermissionStatus(sensorId)` : retourner le statut actuel
    - Pour la localisation : demander `'always'` avec explication background, avertir si seulement `'while-using'`
    - _Requirements: 15.1–15.12, 2.4, 2.5_
    - _Design: Error Handling → Permission Error Handling_
  - [ ] 9.2 Implémenter `useSensors` et `useLocation`
    - Créer `hooks/useLocation.ts` : s'abonner aux mises à jour de localisation en temps réel, mettre à jour `sensorStore`
    - Créer `hooks/useSensors.ts` : orchestrer la collecte périodique de tous les capteurs actifs via `setInterval`, mettre à jour `sensorStore.updateValue` et `sensorStore.updateSparkline`
    - _Requirements: 4.1–4.6, 8.11_
    - _Design: Architecture → Sensor Data Collection Flow_
  - [ ] 9.3 Implémenter `useSendData`
    - Créer `hooks/useSendData.ts`
    - Déclencher l'envoi batch selon la fréquence globale (minimum des fréquences actives)
    - Appeler `geofenceApi.sendBatch`, mettre à jour `appStore` (recordSuccess/recordError), ajouter au `logStore`
    - Vérifier le statut réseau avant envoi ; si déconnecté, collecter mais ne pas envoyer
    - _Requirements: 5.1–5.12, 12.8_
    - _Design: Architecture → Background Task Flow_

- [ ] 10. Composants UI de base
  - [ ] 10.1 Créer `Button`, `Card`, `Badge`, `Input`
    - Créer `components/ui/Button.tsx` : variants `primary`, `secondary`, `danger`, `ghost` ; props `loading`, `disabled`, `leftIcon` ; styles depuis `theme`
    - Créer `components/ui/Card.tsx` : composant conteneur avec shadow et border-radius selon `theme.shadows` et `theme.borderRadius`
    - Créer `components/ui/Badge.tsx` : affichage texte coloré avec fond, variants par couleur de statut
    - Créer `components/ui/Input.tsx` : champ texte avec label, message d'erreur inline, état `secureTextEntry` optionnel, validation `onBlur`
    - _Requirements: 1.2, 1.4_
    - _Design: Components → Reusable Components Specifications_
  - [ ] 10.2 Créer `ConnectionStatus` et `ConfirmDialog`
    - Créer `components/common/ConnectionStatus.tsx` : indicateur réseau coloré (vert/rouge/gris) + libellé type de connexion
    - Créer `components/common/ConfirmDialog.tsx` : modal avec titre, message, variante `'default' | 'danger'`, mode `requireWordConfirmation` avec génération de mot aléatoire, bouton confirmer désactivé tant que le mot n'est pas saisi correctement (sensible à la casse)
    - _Requirements: 12.5, 12.6, 13.2–13.4_
    - _Design: Components → ConfirmDialog Component, ConnectionStatus Component_

- [ ] 11. Composants spécialisés dashboard
  - [ ] 11.1 Créer `StatusBadge` et `SparklineChart`
    - Créer `components/dashboard/StatusBadge.tsx` : 4 états (`ACTIF`, `ERREUR`, `PAUSE`, `INACTIF`), animation pulse avec `react-native-reanimated` sur état ACTIF, prop `size`
    - Créer `components/dashboard/SparklineChart.tsx` : SVG inline, auto-scale, animation de dessin sur changement de données, minimum 2 points, prop `data: number[]`, `width`, `height`, `color`
    - _Requirements: 8.1, 8.9_
    - _Design: Components → StatusBadge Component, SparklineChart Component_
  - [ ] 11.2 Créer `ValueDisplay` et `MetricCard`
    - Créer `components/dashboard/ValueDisplay.tsx` : variants `numeric` (valeur + unité + sparkline), `geospatial` (coordonnées), `string` (texte) ; indicateur de fraîcheur (vert < 2×fréquence, orange sinon, gris si aucune valeur)
    - Créer `components/dashboard/MetricCard.tsx` : carte statistique avec titre, valeur numérique, sous-titre optionnel ; utilisée pour les 4 métriques du dashboard (dernier envoi, envois réussis, erreurs, capteurs actifs)
    - _Requirements: 8.2–8.9_
    - _Design: Components → ValueDisplay Component_
  - [ ] 11.3 Créer les composants capteurs (`SensorCard`, `FrequencyPicker`, `SensorCategoryHeader`)
    - Créer `components/sensors/SensorCategoryHeader.tsx` : en-tête de section avec icône, titre de catégorie
    - Créer `components/sensors/FrequencyPicker.tsx` : sélecteur de fréquence, iOS natif Picker, Android modal dropdown, options depuis `DEFAULT_FREQUENCIES`
    - Créer `components/sensors/SensorCard.tsx` : en-tête (icône, nom, toggle), description, badge de type, section extensible animée (FrequencyPicker + Input parametreId + affichage dernière valeur + horodatage) ; désactivé si non disponible
    - _Requirements: 2.2–2.9, 3.3, 3.8, 11.1, 11.8_
    - _Design: Components → SensorCard Component, FrequencyPicker Component_
  - [ ] 11.4 Créer les composants logs (`LogItem`, `LogFilter`)
    - Créer `components/logs/LogItem.tsx` : icône statut, horodatage formaté, nombre de mesures, code HTTP coloré (200→vert, 4xx→orange, 5xx→rouge, timeout→violet), durée ms, message d'erreur si échec, section extensible avec viewer JSON (police monospace)
    - Créer `components/logs/LogFilter.tsx` : contrôle segmenté 3 onglets (Tous / Succès / Erreurs)
    - _Requirements: 9.3–9.10_
    - _Design: Components → LogItem Component_

- [ ] 12. Checkpoint — services et composants
  - Vérifier que TypeScript compile sans erreur
  - Vérifier que les tests unitaires des services passent, poser des questions si nécessaire

- [ ] 13. Écran Onboarding
  - [ ] 13.1 Implémenter `app/onboarding.tsx`
    - Layout : logo avec dégradé bleu (`LinearGradient`), texte explicatif, champ `Input` lien d'envoi avec validation temps réel (`validateSendingLink`), bouton coller depuis le presse-papiers, bouton "Tester la connexion" avec état de chargement
    - Appeler `geofenceApi.testConnectivity(link)` sur clic test ; afficher badge succès/erreur selon réponse HTTP
    - Bouton "Commencer" activé seulement si format valide ET test réussi
    - Au clic "Commencer" : `storageService.saveSendingLink`, `appStore.setSendingLink`, `appStore.setConfigured`, rediriger vers `/(tabs)/dashboard`
    - _Requirements: 1.1–1.10_
    - _Design: Screens → Onboarding Screen_
  - [ ] 13.2 Ajouter l'étape de mapping `parametreId` dans l'onboarding
    - Deuxième étape après la validation du lien : liste de tous les capteurs disponibles avec un `Input` par capteur pour saisir le `parametreId`
    - Bouton "Ignorer" pour passer cette étape
    - Sauvegarder les mappings via `sensorStore.setParameterId` et `storageService.saveParameterMappings`
    - Notification permission request via `expo-notifications` (avec explication), continuer si refus
    - _Requirements: 3.1–3.5, 10.9, 10.10_
    - _Design: Screens → Onboarding Screen_

- [ ] 14. Écran Dashboard
  - [ ] 14.1 Implémenter `app/(tabs)/dashboard.tsx`
    - En-tête : titre "Geofence Mobile" + `StatusBadge` global
    - Bouton principal de transmission (pleine largeur) : "DÉMARRER LA TRANSMISSION" / "ARRÊTER LA TRANSMISSION" ; animation pulse via `react-native-reanimated` lorsqu'actif ; désactivé si réseau déconnecté ou aucun capteur actif
    - Grille 2×2 de `MetricCard` : dernier envoi (temps relatif), envois réussis (total), erreurs (total + compteur consécutif si > 0), capteurs actifs (N/total)
    - `ConnectionStatus` en temps réel depuis `appStore.networkStatus`
    - Section "Valeurs temps réel" : liste `ValueDisplay` pour chaque capteur actif avec sparkline et indicateur de fraîcheur
    - Section "Derniers envois" : 5 derniers `LogItem` (non extensibles), lien "Voir tous les logs"
    - Affichage statut redémarrage automatique
    - _Requirements: 7.1–7.10, 8.1–8.12, 12.4, 16.12_
    - _Design: Screens → Dashboard Screen_
  - [ ] 14.2 Brancher le démarrage/arrêt de transmission au dashboard
    - Sur clic démarrer : vérifier `networkStatus`, vérifier capteurs actifs, appeler `useBackgroundTask.start()`, enregistrer la tâche de fond, mettre à jour `appStore`
    - Sur clic arrêter : appeler `useBackgroundTask.stop()`, annuler la tâche de fond, mettre à jour `appStore`
    - Abonnement réseau via `expo-network` pour mettre à jour `appStore.networkStatus` en temps réel
    - Auto-restart au montage si `autoRestart === true` et `isConfigured` et réseau disponible et capteur actif
    - _Requirements: 7.2–7.7, 12.7–12.9, 16.3–16.9_
    - _Design: Screens → Dashboard Screen → States_

- [ ] 15. Écran Capteurs
  - [ ] 15.1 Implémenter `app/(tabs)/sensors.tsx`
    - En-tête : "Capteurs" + compteur "N actifs sur M"
    - `ScrollView` avec groupes par catégorie : LOCALISATION (📍), MOUVEMENT (📊), SYSTÈME (🔋), ENVIRONNEMENT (🌡)
    - `SensorCategoryHeader` + liste de `SensorCard` par catégorie
    - Au toggle ON : appeler `usePermissions.requestPermissionForSensor`, si accordé → `sensorStore.toggleSensor`, si refus → message + lien paramètres, arrêter la transmission si `parametreId` est modifié
    - Modifier `parametreId` déclenche `appStore.stopTransmission()` + confirmation visuelle
    - _Requirements: 2.1–2.10, 3.3, 3.6–3.9, 15.1–15.12_
    - _Design: Screens → Sensors Screen_
  - [ ] 15.2 Ajouter le mode simulation dans `SensorCard`
    - Pour les capteurs `available: false` : afficher toggle "Mode simulation"
    - Lorsqu'activé : inputs min/max pour les capteurs `NUMERIQUE`, liste de valeurs possibles pour `CHAINE`
    - Sauvegarder la config simulation dans `sensorStore` et `storageService`
    - `sensorService.readSensor` génère une valeur aléatoire dans les bornes si simulation active
    - Afficher badge visuel "SIM" sur le `SensorCard` en mode simulation
    - _Requirements: 11.1–11.10_
    - _Design: Screens → Sensors Screen_

- [ ] 16. Écran Logs
  - [ ] 16.1 Implémenter `app/(tabs)/logs.tsx`
    - En-tête : "Historique" + bouton "Effacer" (déclenche `ConfirmDialog` de confirmation)
    - `LogFilter` en haut (Tous / Succès / Erreurs) avec compteur par catégorie
    - `FlatList` de `LogItem` depuis `logStore.filterLogs(activeFilter)`
    - Chaque `LogItem` extensible pour voir le payload JSON complet (police monospace, syntaxe colorée basique)
    - États vides : "Aucun envoi effectué" / "Aucun envoi réussi pour le moment" / "Aucune erreur enregistrée 🎉"
    - Résumé en bas : "N envois réussis, M erreurs" + note "Les logs sont en mémoire uniquement"
    - _Requirements: 9.1–9.12_
    - _Design: Screens → Logs Screen_

- [ ] 17. Écran Paramètres
  - [ ] 17.1 Implémenter `app/settings.tsx` (modal)
    - Section "Connexion Geofence" : lien masqué par défaut, bouton "Révéler" (affiche 30s puis masque automatiquement via `setTimeout`), boutons "Modifier le lien" et "Tester la connexion"
    - "Modifier le lien" : écran similaire à l'onboarding (valider + tester + sauvegarder), arrêter la transmission au save, réinitialiser le test si le lien change
    - Section "Comportement" : toggle "Notifications d'erreurs" et toggle "Démarrage automatique"
    - Section "À propos" : version de l'app, lien documentation externe
    - Bouton danger "Réinitialiser l'app" → `ConfirmDialog` mode `requireWordConfirmation` → si confirmé : `storageService.clearAll()`, `appStore.resetApp()`, `sensorStore` reset, `logStore.clearLogs()`, rediriger vers `/onboarding`
    - _Requirements: 13.1–13.12, 14.1–14.12, 10.5, 16.1_
    - _Design: Screens → Settings Screen_

- [ ] 18. Navigation Expo Router et root layout
  - [ ] 18.1 Configurer la navigation file-based (Expo Router)
    - Créer `app/_layout.tsx` : providers globaux (Zustand stores), configuration StatusBar **light** (icônes sombres sur fond blanc), orientation portrait `expo-screen-orientation`, chargement de la config depuis `storageService` au démarrage, logique de redirection (`isConfigured ? '/(tabs)/dashboard' : '/onboarding'`)
    - Créer `app/index.tsx` : logique de routing initiale (splash → check config → redirect)
    - Créer `app/(tabs)/_layout.tsx` : configuration de la tab bar avec icônes Ionicons pour Dashboard, Capteurs, Logs ; badge d'erreur sur l'onglet Logs si `consecutiveErrors > 0`
    - Créer `app/settings.tsx` comme écran modal (`presentation: 'modal'`)
    - _Requirements: 1.1, 1.10, 7.8, 9.2, 20.3, 20.4_
    - _Design: Architecture → Project Structure → app/_

- [ ] 19. Gestion des permissions et notifications locales
  - [ ] 19.1 Implémenter la gestion des permissions système
    - Créer le flux complet : avant chaque demande de permission, afficher une `Alert` avec explication (pourquoi + quelles données)
    - Gérer le refus permanent : `Alert` avec bouton "Ouvrir paramètres" → `Linking.openSettings()`
    - Au retour des paramètres système : re-vérifier le statut (`AppState` listener)
    - Permission localisation avec `'always'` : avertir si seulement `'while-using'` accordé (GPS ne fonctionnera pas en background)
    - Lister toutes les permissions dans l'écran paramètres avec statut actuel
    - _Requirements: 15.1–15.12, 6.4, 6.6_
    - _Design: Error Handling → Permission Error Handling_
  - [ ] 19.2 Implémenter les notifications locales d'erreur
    - Configurer `expo-notifications` : canal Android `'geofence-errors'`, son par défaut
    - `sendErrorNotification(errorType, timestamp)` : titre "Geofence - Erreur d'envoi", corps avec type d'erreur et horodatage
    - Déclencher dans `appStore.recordError` quand `consecutiveErrors === 3` ET `notificationsEnabled === true`
    - Handler de tap sur notification → ouvrir l'écran logs via `expo-router`
    - _Requirements: 10.1–10.8_
    - _Design: Error Handling → User Notifications for Critical Errors_

- [ ] 20. Checkpoint — écrans complets
  - Vérifier que toutes les navigations fonctionnent (onboarding → dashboard → onglets → settings)
  - Vérifier que TypeScript compile sans erreur, poser des questions si nécessaire

- [ ] 21. Tests unitaires — services, stores et validateurs
  - [ ] 21.1 Tests unitaires du service GPS et des transformations
    - Tester `transformGPSValue` : GeoJSON Point avec `[longitude, latitude]`
    - Tester `convertSpeedToKmh` : 10 m/s → 36 km/h, 0 → 0, null → 0
    - Tester `calculateAccelMagnitude` : `{x:0, y:0, z:9.81}` → ~9.81, propriété non-négativité
    - Tester `mapBatteryState` : tous les états `BatteryState` → chaînes attendues
    - Tester `mapNetworkType` : tous les types `NetworkStateType` → chaînes attendues
    - _Requirements: 17.5, 17.6, 18.3, 18.4, 19.3, 4.7, 4.8, 4.9_
    - _Design: Testing Strategy → Unit Tests → Services_
  - [ ] 21.2 Tests unitaires des validateurs et du storageService
    - Tester `validateSendingLink` : accepte HTTPS valide, rejette HTTP/FTP, rejette chaîne vide, rejette URL malformée
    - Tester `validateParameterId` : accepte `'param_position'`, rejette vide, rejette espaces seuls
    - Tester `storageService` avec mock `expo-secure-store` : save+retrieve lien, retourne null si absent, save+retrieve mappings
    - _Requirements: 1.3, 3.4_
    - _Design: Testing Strategy → Unit Tests → Validators, storageService_
  - [ ] 21.3 Tests unitaires des stores Zustand
    - Tester `logStore` : ajouter une entrée, ne pas dépasser 100 entrées, supprimer les plus anciennes en premier, filtrer par succès/erreur
    - Tester `appStore` : incrémenter erreurs consécutives, réinitialiser à 0 sur succès, incrémenter erreurs totales indépendamment
    - Tester `sensorStore` : toggle capteur, modifier fréquence, définir parametreId, mettre à jour valeur
    - _Requirements: 9.1, 10.1, 10.2, 10.4_
    - _Design: Testing Strategy → Unit Tests → Stores_

- [ ] 22. Tests property-based (fast-check)
  - [ ] 22.1 Property 1 — Correction de la validation URL
    - **Propriété 1 : URL Validation Correctness**
    - Tout string ne commençant pas par `https://` doit être rejeté
    - Toute URL HTTPS bien formée avec hôte + chemin + query doit être acceptée
    - **Valide : Requirements 1.3**
    - _Design: Correctness Properties → Property 1_
  - [ ] 22.2 Property 2 — Transformation des valeurs capteurs préserve le type
    - **Propriété 2 : Sensor Value Transformation Preserves Type**
    - GPS `{latitude, longitude}` → GeoJSON Point `{type:'Point', coordinates:[lng,lat]}` pour toutes les coordonnées valides
    - Vitesse en m/s → km/h : toujours ≥ 0 pour des entrées ≥ 0
    - Magnitude accélération `√(x²+y²+z²)` : toujours ≥ 0 pour tout triplet réel
    - **Valide : Requirements 4.7, 4.8, 4.9, 4.10**
    - _Design: Correctness Properties → Property 2_
  - [ ] 22.3 Property 3 — Inclusion batch suit les règles de fréquence
    - **Propriété 3 : Batch Inclusion Follows Frequency Rules**
    - Un capteur est inclus si et seulement si `elapsedTime >= frequencySeconds`
    - Générer des configurations aléatoires de capteurs avec fréquences et `lastSentAt` variés
    - **Valide : Requirements 5.1, 5.2, 5.3**
    - _Design: Correctness Properties → Property 3_
  - [ ] 22.4 Property 4 — Payload batch conforme au schéma API
    - **Propriété 4 : Batch Payload Matches API Schema**
    - Tout payload construit doit avoir `timestamp` ISO 8601, objet `appareil`, tableau `mesures`
    - Chaque mesure doit avoir `parametreId` (string), `capteurId` (string), `valeur` (type correct selon capteur), `timestampCapture` ISO 8601
    - **Valide : Requirements 5.4, 5.5, 5.6, 5.7, 5.8**
    - _Design: Correctness Properties → Property 4_
  - [ ] 22.5 Property 5 — Buffer circulaire des logs maintient la taille maximum
    - **Propriété 5 : Log Buffer Maintains Maximum Size**
    - Pour toute séquence de 0 à 300 entrées, le store ne dépasse jamais 100 entrées
    - Si plus de 100 ajoutées, les 100 plus récentes sont conservées (vérifier les IDs)
    - **Valide : Requirements 9.1**
    - _Design: Correctness Properties → Property 5_
  - [ ] 22.6 Property 6 — Compteur d'erreurs consécutives se réinitialise sur succès
    - **Propriété 6 : Consecutive Error Counter Resets on Success**
    - Pour toute séquence d'envois, si le dernier est un succès, le compteur consécutif est 0
    - Le compteur s'incrémente sur chaque erreur consécutive, se réinitialise à 0 sur succès
    - **Valide : Requirements 10.1, 10.2, 10.4**
    - _Design: Correctness Properties → Property 6_
  - [ ] 22.7 Property 7 — Valeurs simulées respectent les bornes configurées
    - **Propriété 7 : Simulation Values Respect Configured Bounds**
    - Pour des capteurs numériques simulés : `min <= valeur <= max` pour toutes les valeurs générées
    - Pour des capteurs string simulés : la valeur générée est toujours dans la liste des valeurs possibles
    - **Valide : Requirements 11.3, 11.4, 11.5, 11.6**
    - _Design: Correctness Properties → Property 7_

- [ ] 23. Tests composants
  - [ ] 23.1 Tests composants `StatusBadge` et `ConfirmDialog`
    - Tester `StatusBadge` : rendu de l'état ACTIF avec texte correct ; rendu de l'état ERREUR avec style de couleur rouge
    - Tester `ConfirmDialog` mode `requireWordConfirmation` : bouton confirmer désactivé tant que le mot n'est pas saisi ; sensible à la casse (minuscules rejetées) ; activé avec le bon mot en majuscules
    - _Requirements: 13.3, 13.4_
    - _Design: Testing Strategy → Component Tests_
  - [ ] 23.2 Tests composants `SensorCard` et `LogItem`
    - Tester `SensorCard` : appelle `onToggle` au clic sur le toggle ; affiche la section extensible si capteur activé ; affiche "Non disponible sur cet appareil" si `available: false` ; toggle désactivé si non disponible et sans simulation
    - Tester `LogItem` : affiche le code HTTP avec la couleur correcte ; développe le payload JSON au clic ; affiche l'icône succès/erreur correcte
    - _Requirements: 2.3, 2.4, 9.9_
    - _Design: Testing Strategy → Component Tests_

- [ ] 24. Checkpoint final — Vérification complète
  - Vérifier que TypeScript compile sans erreur (`npx tsc --noEmit`)
  - Exécuter la suite de tests complète (`npx jest --run`)
  - Vérifier que toutes les propriétés fast-check passent
  - Poser des questions si des problèmes surviennent

## Notes

- Les sous-tâches marquées `*` sont optionnelles et peuvent être ignorées pour un MVP rapide
- Chaque tâche référence les requirements et sections du design pour la traçabilité
- Les checkpoints assurent une validation incrémentale tout au long du développement
- Les tests property-based valident les invariants de correction algorithmique
- Les tests unitaires valident les exemples spécifiques et les cas limites
- Toutes les données temporaires (logs, valeurs capteurs) sont en mémoire uniquement — seule la configuration est persistée via `expo-secure-store`
- Pour iOS : avertir l'utilisateur que les fréquences < 15 minutes ne sont fiables qu'au premier plan

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "3.1", "3.2"] },
    { "id": 2, "tasks": ["4.1", "4.2", "4.3"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 4, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 5, "tasks": ["7.4", "8.1"] },
    { "id": 6, "tasks": ["8.2", "9.1", "9.2", "9.3"] },
    { "id": 7, "tasks": ["10.1", "10.2"] },
    { "id": 8, "tasks": ["11.1", "11.2", "11.3", "11.4"] },
    { "id": 9, "tasks": ["13.1", "13.2"] },
    { "id": 10, "tasks": ["14.1", "15.1", "16.1", "17.1"] },
    { "id": 11, "tasks": ["14.2", "15.2"] },
    { "id": 12, "tasks": ["18.1"] },
    { "id": 13, "tasks": ["19.1", "19.2"] },
    { "id": 14, "tasks": ["21.1", "21.2", "21.3"] },
    { "id": 15, "tasks": ["22.1", "22.2", "22.3", "22.4", "22.5", "22.6", "22.7"] },
    { "id": 16, "tasks": ["23.1", "23.2"] }
  ]
}
```

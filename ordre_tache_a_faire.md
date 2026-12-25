# Ordre d'exécution des tâches — Yeofencer Frontend

> Les tâches marquées `[x]` sont **complétées**. Les tâches marquées `[*]` sont **optionnelles** (tests).
> Les tâches sont exécutées séquentiellement, une par une.

---

## Phase 1 — Infrastructure de base ✅

| # | Tâche | Statut |
|---|-------|--------|
| 1 | **1.1** Initialiser le projet Next.js 14+ avec TypeScript et App Router | ✅ Fait |
| 2 | **1.2** Installer et configurer Shadcn/ui | ✅ Fait |
| 3 | **1.3** Configurer Redux Toolkit + TanStack Query + Axios | ✅ Fait |
| 4 | **4.1** Définir les interfaces TypeScript (types PostGIS inclus) | ✅ Fait |
| 5 | **2.1** Créer le service d'authentification + thunks Redux + `useAuth` | ✅ Fait |
| 6 | **5.1** Créer le layout principal (Sidebar, Header, Breadcrumbs, UserMenu) | ✅ Fait |

---

## Phase 2 — Authentification et UI de base ✅

| # | Tâche | Statut |
|---|-------|--------|
| 7 | **2.2** Implémenter les composants UI d'authentification (LoginForm, RegisterForm, PasswordReset) | ✅ Fait |
| 8 | **2.3** Créer le système d'autorisation par rôle (route guards, middleware) | ✅ Fait |
| 9 | **4.2** Implémenter les utilitaires de validation et transformateurs | ✅ Fait |
| 10 | **5.2** Implémenter les composants statistiques du dashboard (StatsCard, ActivityTimeline, UsageWidget) | ✅ Fait |
| 11 | **5.3** Créer le système de design responsive (grilles, thème clair/sombre) | ✅ Fait |
| 12 | **3** ✅ Checkpoint — Infrastructure de base complète | ✅ Validé |

---

## Phase 3 — Gestion des objets et paramètres ✅

| # | Tâche | Statut |
|---|-------|--------|
| 13 | **7.1** Créer les composants liste et carte d'objets (ObjectList, ObjectCard) | ✅ Fait |
| 14 | **7.2** Implémenter les formulaires de création/édition d'objets | ✅ Fait |
| 15 | **8.1** Créer les formulaires de configuration de paramètres (Numérique, Géospatial, Chaîne) | ✅ Fait |
| 16 | **10.1** Configurer le service de polling HTTP temps réel | ✅ Fait |
| 17 | **7.3** Créer la vue détail d'un objet avec onglets (Détails, Paramètres, Dispositif, Historique, Alertes) | ✅ Fait |
| 18 | **8.2** Implémenter les éditeurs de seuils et zones (ThresholdEditor, ZoneEditor PostGIS, RouteEditor) | ✅ Fait |
| 19 | **8.3** Ajouter la validation des paramètres et vérification des règles | ✅ Fait |
| 20 | **9** ✅ Checkpoint — Gestion des données complète | ✅ Validé |

---

## Phase 4 — Monitoring temps réel et alertes ✅

| # | Tâche | Statut |
|---|-------|--------|
| 21 | **10.2** Implémenter les graphiques time-series (Recharts, zones de seuils) | ✅ Fait |
| 22 | **10.3** Créer les composants de carte géospatiale (Mapbox/Leaflet, zones, trajets, ETA) | ✅ Fait |
| 23 | **10.4** Implémenter le dashboard multi-paramètres | ✅ Fait |
| 24 | **11.1** Créer le système de liste et filtrage des alertes | ✅ Fait |
| 25 | **11.2** Implémenter le système de notifications d'alertes (email, webhook) | ✅ Fait |
| 26 | **11.3** Créer la vue détail et visualisation des alertes | ✅ Fait |
| 27 | **12** ✅ Checkpoint — Monitoring et alertes complets | ✅ Validé |

---

## Phase 5 — Dispositifs, abonnements et profil ✅

| # | Tâche | Statut |
|---|-------|--------|
| 28 | **13.1** Créer les composants de gestion des dispositifs (statut, clé API, endpoint) | ✅ Fait |
| 29 | **13.2** Implémenter la gestion des clés API (génération, copie, révocation, exemples de code) | ✅ Fait |
| 30 | **13.3** Ajouter les notifications de dispositif inactif | ✅ Fait |
| 31 | **14.1** Créer l'interface de gestion des abonnements | ✅ Fait |
| 32 | **14.2** Implémenter le système d'enforcement des limites | ✅ Fait |
| 33 | **14.3** Ajouter l'historique des abonnements et facturation | ✅ Fait |
| 34 | **15.1** Créer l'interface d'édition du profil utilisateur | ✅ Fait |
| 35 | **15.2** Implémenter les paramètres de sécurité (historique connexions, sessions) | ✅ Fait |
| 36 | **15.3** Ajouter la gestion du compte (suppression, rétention des données) | ✅ Fait |
| 37 | **16** ✅ Checkpoint — Fonctionnalités utilisateur complètes | ⬜ À valider |

---

## Phase 6 — Administration Plateforme et SuperAdmin ✅

| # | Tâche | Statut |
|---|-------|--------|
| 38 | **17.1** Créer l'interface de gestion de l'plateforme (templates, webhook avec retry) | ✅ Fait |
| 39 | **17.2** Implémenter la création et gestion des templates | ✅ Fait |
| 40 | **17.3** Ajouter la gestion des clés API plateforme + notifications d'échec webhook | ✅ Fait |
| 41 | **18.1** Créer le dashboard de gestion de plateforme SuperAdmin | ✅ Fait |
| 42 | **18.2** Implémenter les outils de gestion des comptes (suspension, réactivation) | ✅ Fait |
| 43 | **18.3** Ajouter les statistiques globales et rapports | ✅ Fait |

---

## Phase 7 — Export, rapports et fonctionnalités avancées ✅

| # | Tâche | Statut |
|---|-------|--------|
| 44 | **19.1** Créer la fonctionnalité d'export de données (CSV, JSON) | ✅ Fait |
| 45 | **19.2** Implémenter le système de génération de rapports | ✅ Fait |
| 46 | **19.3** Ajouter les rapports plateforme et plateforme | ✅ Fait |
| 47 | **20** ✅ Checkpoint — Toutes les fonctionnalités core complètes | ⬜ À valider |

---

## Phase 8 — Interfaces détaillées (description_frontend.md)

| # | Tâche | Statut |
|---|-------|--------|
| 48 | **30.1** Créer le dashboard utilisateur amélioré (KPIs, vue rapide objets, graphique alertes) | ✅ Fait |
| 49 | **30.2** Implémenter la liste d'objets avec bascule grille/tableau | ✅ Fait (phase 4) |
| 50 | **30.3** Améliorer le workflow de configuration des paramètres | ✅ Fait |
| 51 | **30.4** Créer les visualisations complètes de l'historique des mesures | ✅ Fait |
| 52 | **30.5** Améliorer le centre d'alertes (filtres avancés, opérations en masse) | ✅ Fait |
| 53 | **29.1** Créer le dashboard Admin Plateforme (KPIs, graphiques, alertes récentes) | ✅ Fait |
| 54 | **29.2** Implémenter le monitoring des dispositifs inactifs | ✅ Fait |
| 55 | **29.3** Créer le système de gestion des templates | ✅ Fait (phase 6) |
| 56 | **29.4** Implémenter la gestion des clés API plateforme | ✅ Fait (phase 6) |
| 57 | **29.5** Créer l'interface de configuration du webhook | ✅ Fait (phase 6) |
| 58 | **29.6** Implémenter la page de statistiques plateforme | ✅ Fait (phase 6) |
| 59 | **28.1** Créer le dashboard SuperAdmin avec KPIs plateforme | ✅ Fait |
| 60 | **28.2** Implémenter les tableaux d'activité récente | ✅ Fait |
| 61 | **28.3** Créer l'interface de gestion des plateformes | ✅ Fait (phase 6) |
| 62 | **28.4** Implémenter l'interface de gestion des particuliers | ✅ Fait (phase 6) |
| 63 | **28.5** Créer la gestion des plans d'abonnement | ✅ Fait (phase 6) |
| 64 | **28.6** Implémenter la page de statistiques globales | ✅ Fait (phase 6) |

---

## Phase 9 — Inscription, onboarding et mobile ✅

| # | Tâche | Statut |
|---|-------|--------|
| 65 | **31.1** Créer l'interface de sélection du type de compte | ✅ Fait |
| 66 | **31.2** Implémenter les formulaires d'inscription (particulier + plateforme) | ✅ Fait |
| 67 | **31.3** Créer le système de vérification email | ✅ Fait |
| 68 | **31.4** Implémenter le tour d'onboarding et tutoriels | ✅ Fait |
| 69 | **32.1** Créer le système de navigation mobile (hamburger, slide-out) | ✅ Fait |
| 70 | **32.2** Optimiser les layouts dashboard pour mobile | ✅ Fait |
| 71 | **32.3** Optimiser les formulaires pour les appareils tactiles | ✅ Fait |
| 72 | **32.4** Optimiser les visualisations pour mobile | ✅ Fait |
| 73 | **32.5** Implémenter les capacités hors ligne (service worker) | ✅ Fait |

---

## Phase 10 — Site vitrine et SEO ✅

| # | Tâche | Statut |
|---|-------|--------|
| 74 | **27.1** Créer la section Hero de la landing page | ✅ Fait |
| 75 | **27.2** Implémenter la section "Comment ça fonctionne" | ✅ Fait |
| 76 | **27.3** Créer la section des fonctionnalités (6 cartes) | ✅ Fait |
| 77 | **27.4** Implémenter les onglets des types de paramètres | ✅ Fait |
| 78 | **27.5** Créer les cas d'usage par secteur | ✅ Fait |
| 79 | **27.6** Implémenter les colonnes de comparaison (particuliers vs entreprises) | ✅ Fait |
| 80 | **27.7** Créer la page de tarifs | ✅ Fait |
| 81 | **27.8** Implémenter la page de documentation API | ✅ Fait |
| 82 | **27.9** Créer la section FAQ avec accordéon | ✅ Fait |
| 83 | **27.10** Implémenter le carousel de témoignages | ✅ Fait |
| 84 | **21.1** Créer les pages marketing (homepage, pricing, features) | ✅ Fait |
| 85 | **21.2** Implémenter l'optimisation SEO (meta tags, Open Graph, sitemap) | ✅ Fait |

---

## Phase 11 — Performance, i18n et finalisation ✅

| # | Tâche | Statut |
|---|-------|--------|
| 86 | **21.3** Ajouter l'onboarding et l'éducation utilisateur | ✅ Fait |
| 87 | **22.1** Ajouter le code splitting et lazy loading | ✅ Fait |
| 88 | **22.2** Implémenter le cache et les capacités hors ligne | ✅ Fait |
| 89 | **22.3** Optimiser les performances temps réel | ✅ Fait |
| 90 | **23.1** Configurer le framework i18n | ✅ Fait |
| 91 | **23.2** Ajouter le formatage spécifique aux locales | ✅ Fait |
| 92 | **23.3** Implémenter le support RTL | ✅ Fait |
| 93 | **24.1** Créer le système de gestion des erreurs | ✅ Fait |
| 94 | **24.2** Implémenter le système de validation et feedback | ✅ Fait |
| 95 | **24.3** Ajouter les systèmes de confirmation et annulation | ✅ Fait |
| 96 | **25.1** Connecter tous les composants ensemble | ✅ Fait |
| 97 | **25.2** Implémenter la compatibilité cross-browser | ✅ Fait |
| 98 | **25.3** Ajouter le durcissement de sécurité final | ✅ Fait |
| 99 | **26** ✅ Checkpoint final — Prêt pour le déploiement | ⬜ À valider |

---

## Tâches optionnelles (tests) — À faire après chaque phase

| Tâche | Description |
|-------|-------------|
| 1.4 | Configurer l'environnement de tests (Jest, RTL, Cypress, axe-core) |
| 2.4 | Tests de propriété pour la logique d'authentification |
| 2.5 | Tests unitaires pour les composants d'authentification |
| 4.3 | Tests de propriété pour la validation des données |
| 4.4 | Tests unitaires pour les utilitaires de validation |
| 5.4 | Tests de composants pour le dashboard |
| 7.4 | Tests de propriété pour la validation des objets |
| 7.5 | Tests d'intégration pour la gestion des objets |
| 8.4 | Tests de propriété pour la validation des paramètres |
| 8.5 | Tests unitaires pour les formulaires de paramètres |
| 10.5 | Tests de propriété pour la transformation des données |
| 10.6 | Tests d'intégration pour les fonctionnalités temps réel |
| 11.4 | Tests de propriété pour le filtrage des alertes |
| 11.5 | Tests d'intégration pour le système d'alertes |
| 13.4 | Tests de propriété pour la validation des dispositifs |
| 13.5 | Tests unitaires pour la gestion des dispositifs |
| 14.4 | Tests de propriété pour la validation des limites |
| 14.5 | Tests d'intégration pour les abonnements |
| 15.4 | Tests de propriété pour la validation de sécurité |
| 15.5 | Tests d'intégration pour les fonctionnalités de profil |
| 17.4 | Tests de propriété pour la validation des templates |
| 17.5 | Tests d'intégration pour les fonctionnalités plateforme |
| 18.4 | Tests de propriété pour les opérations admin |
| 18.5 | Tests d'intégration pour la gestion de plateforme |
| 19.4 | Tests de propriété pour l'export de données |
| 19.5 | Tests d'intégration pour les rapports |
| 21.4 | Tests d'accessibilité pour les pages marketing |
| 22.4 | Tests de performance |
| 23.4 | Tests d'intégration i18n |
| 24.4 | Tests d'intégration pour la gestion des erreurs |
| 25.4 | Tests end-to-end |
| 27.11 | Tests d'accessibilité pour les pages marketing |
| 28.7 | Tests d'intégration pour les fonctionnalités SuperAdmin |
| 29.7 | Tests d'intégration pour les fonctionnalités Admin Plateforme |
| 30.6 | Tests d'expérience utilisateur pour l'interface particulier |
| 31.5 | Tests du flux d'inscription |
| 32.6 | Tests de compatibilité cross-device |

---

## Résumé

- **Total tâches obligatoires** : 99
- **Total tâches optionnelles** : 36
- **Complétées** : Phase 5 (tâches 28–36) + infrastructure antérieure
- **Restantes** : selon phases 2–4 et 6+
- **Prochaine tâche** : Validation finale / déploiement (checkpoint 26)

Phase 1 — Aligner le socle du parcours (priorité haute)
Objectif : faire correspondre le squelette du workflow à la spec, sans encore tout implémenter.

Livrables

Wizard unifié « Créer et configurer un objet » remplaçant le flux actuel (modal liste + navigation libre).

Étapes : Objet → Paramètre(s) → Dispositif → Récap
Blocage : impossible d’avancer sans validation de l’étape courante
Retour arrière sans perte de données
Création objet conforme (particulier)

Champs : nom (3–100) + description (0–500) uniquement
Suppression du champ « Type secteur » du flux particulier (ou déplacé en métadonnée optionnelle hors spec)
Bouton « Créer un objet » harmonisé (liste + dashboard)
Redirection post-création

Après succès : /objects/[id]?tab=parameters (ou ouverture directe étape 2 du wizard)
Limites d’abonnement

Objet : message spec + bouton désactivé (déjà partiellement fait)
Paramètre : vérification maxParametresParObjet avant « Ajouter un paramètre »
Création dispositif à la création objet

À la création : générer Appareil + clé API (mock ou service)
Ne plus afficher « dispositif créé à la première mesure »
Connexion au service

Remplacer les setTimeout mock par objectsService.creerObjet / creerParametre avec fallback mock
Fichiers touchés (estimation)

ObjectForm.tsx, ObjectList.tsx, ObjectDetailTabs.tsx
Nouveau : ObjectSetupWizard.tsx
objects-service.ts, objectsSlice.ts
QuickObjectGrid.tsx, dashboard
Critère de fin de phase

Un particulier peut créer un objet, être guidé vers l’ajout de paramètre, voir un dispositif déjà associé, sans quitter un parcours cohérent.

Phase 2 — Étape paramètre : conformité fonctionnelle de base
Objectif : aligner l’étape 2/3 de la spec pour les 3 types, avec validations essentielles.

Livrables

Structure formulaire paramètre
Une seule étape « Infos générales » : nom (2–100) + type (cards) + unité (obligatoire si numérique)
Puis sous-étape de configuration selon le type
Numérique — Seuil simple (MVP spec)
Cards exclusives préparées pour 3 règles, mais seule Seuil simple implémentée en phase 2
Toggles min/max + aperçu temps réel
Au moins un toggle actif obligatoire
Unité obligatoire
Chaîne — MVP spec
Minimum 1 valeur
Doublons insensibles à la casse
Validation caractères autorisés
Toggle alerte par valeur
Aperçu « valeurs normales / alerte »
Géospatial — MVP spec
Sections Zone / Trajet avec toggle
Au moins une section active obligatoire
Intégration GeospatialMap dans le wizard (pas seulement historique)
Cercle : centre + rayon + restriction entrée/sortie
Trajet : min 2 points + tolérance + nom
Validations globales
Nom paramètre unique par objet
Au moins une règle d’alerte avant sauvegarde
Erreurs en haut de formulaire + bouton « Réessayer »
Fichiers touchés

ParameterForm.tsx (refonte majeure)
ParameterWizardProgress.tsx
GeospatialMap.tsx / wrapper
validators.ts
Critère de fin de phase

Chaque type de paramètre peut être créé avec une config minimale valide conforme à la spec, sans configuration vide.

Phase 3 — Règles numériques avancées + brouillon
Objectif : compléter la richesse métier de l’étape 3A et la robustesse UX.

Livrables

Seuil dynamique

Plages horaires (time picker)
Frise 24 h
Non-chevauchement
Min 1 plage
Tendance

BAISSE / HAUSSE / VARIATION
% (0.1–100) + durée (min ≥ 1)
Aperçu textuel
Sélection exclusive des 3 types de règles numériques (cards)

Brouillon localStorage

Sauvegarde auto toutes les 30 s
Reprise à la réouverture : « Reprendre / Ignorer »
Multi-paramètres

Après sauvegarde : « Ajouter un autre paramètre » ou « Continuer vers le dispositif »
Critère de fin de phase

Toutes les options numériques de la spec sont configurables ; une config interrompue peut être reprise.

Phase 4 — Dispositif et intégration API (étape 4 spec)
Objectif : aligner l’onglet/étape dispositif sur la spec d’intégration.

Livrables

UI dispositif

Statut « En attente (aucune mesure reçue) »
Clé masquée + révélation 30 s puis remasquage auto
Copier clé / copier lien
URL et exemples alignés spec

URL : POST .../measures/{objetId}?apiKey=... (ou format définitif backend)
Exemples curl / JS / Python / Java avec parametreId dans le body
Harmoniser header vs query param selon contrat API final
Régénération clé

Conserver dialog de confirmation
Affichage unique en clair + alerte rouge post-régénération
Étape dispositif dans le wizard

Accessible après au moins 1 paramètre (ou dès création si spec stricte : dispositif dès création, config params ensuite — à trancher : la spec dit dispositif dispo dès création, params avant récap)
Critère de fin de phase

Un développeur peut copier un exemple fonctionnel conforme à la doc spec depuis l’UI.

Phase 5 — Récapitulatif, statuts et comptes organisation
Objectif : boucler le workflow et gérer les différences de rôle.

Livrables

Étape 5 — Récap
Vue synthèse : objet, paramètres (règles résumées), dispositif
Bouton « Terminer la configuration »
Message succès + redirection dashboard/liste
Statuts objet
Mapper vers : En attente / Normal / Alerte / Inactif (24 h)
Cohérence badges liste + fiche + dashboard
Compte organisation
Formulaire création : identifiant utilisateur + template + nom
Types paramètres filtrés par template
Brancher modeleId / templates depuis plateforme-service
Chaîne — finitions
Couleur d’affichage par valeur
Édition paramètre existant (type immuable après sauvegarde)
Critère de fin de phase

Parcours complet spec pour particulier et organisation, avec récap final.

Phase 6 — Qualité, tests et polish (optionnelle mais recommandée)
Livrables

Tests unitaires validateurs (validators.ts)
Tests composants wizard (étapes bloquées/débloquées)
Messages i18n centralisés
Revue accessibilité (focus, aria, mobile)
Documentation dev : « Écart spec vs implémentation »
Ordre recommandé et dépendances
Phase 1 Socle
Phase 2 Paramètres MVP
Phase 3 Numérique avancé + brouillon
Phase 4 Dispositif/API
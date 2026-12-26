# Yowfencer — Description Frontend Complète

## Table des matières

1. [Site Vitrine](#1-site-vitrine)
2. [Espace SuperAdmin](#2-espace-superadmin)
3. [Espace Admin Plateforme](#3-espace-admin-plateforme)
4. [Espace Particulier](#4-espace-particulier)

---

# 1. Site Vitrine

Le site vitrine est la première interface que tout visiteur voit. Il doit inspirer confiance, expliquer clairement la valeur de Yowfencer et convertir les visiteurs en clients. Il est entièrement public, sans authentification requise.

---

## 1.1 Navigation principale (Header)

Le header est fixe en haut de page et reste visible lors du défilement.

**Contenu du header :**
- **Logo Yowfencer** à gauche, cliquable, redirige vers la page d'accueil
- **Menu de navigation** au centre :
  - Fonctionnalités
  - Cas d'usage
  - Tarifs
  - Documentation API
  - Blog
- **Boutons d'action** à droite :
  - "Se connecter" (lien vers la page de login)
  - "Commencer gratuitement" (bouton principal coloré, lien vers la page d'inscription)

**Comportement :**
- Sur mobile : le menu se transforme en menu hamburger
- Lors du défilement : le header prend un fond légèrement opaque avec une ombre

---

## 1.2 Page d'accueil (Landing Page)

### Section Hero

C'est la première chose que voit le visiteur. Elle doit accrocher immédiatement.

**Contenu :**
- **Titre principal** (grand, impactant) :
  > "Surveillez tout. Soyez alerté à temps."
- **Sous-titre** (descriptif, clair) :
  > "Yowfencer est une API de monitoring en temps réel qui vous permet de suivre n'importe quel paramètre lié à vos objets connectés et de recevoir des alertes instantanées en cas d'anomalie."
- **Deux boutons d'appel à l'action :**
  - "Commencer gratuitement" (bouton principal)
  - "Voir la documentation" (bouton secondaire)
- **Illustration ou animation** : une carte interactive stylisée montrant des objets (véhicule, plante, machine) avec des indicateurs de statut (vert = normal, rouge = alerte). Des notifications animées apparaissent et disparaissent pour illustrer le système d'alertes en temps réel.
- **Bande de logos** en dessous du hero : logos de technologies compatibles ou de clients de référence avec la mention "Ils nous font confiance"

---

### Section "Comment ça fonctionne"

Explication simple du fonctionnement en 3 ou 4 étapes illustrées avec des icônes.

**Étape 1 — Créez vos objets**
> Définissez les objets que vous souhaitez surveiller : un véhicule, une machine, une plante, un conteneur... Yowfencer s'adapte à tout type d'objet physique.

**Étape 2 — Configurez vos paramètres**
> Associez des paramètres à vos objets : température, position GPS, niveau de carburant, état de fonctionnement... et définissez les valeurs normales et les seuils d'alerte.

**Étape 3 — Connectez vos capteurs**
> Yowfencer vous fournit un protocole simple. Votre dispositif envoie ses données périodiquement à notre API via une requête HTTP.

**Étape 4 — Recevez vos alertes**
> Dès qu'une valeur sort des limites que vous avez définies, Yowfencer vous notifie instantanément par email ou via webhook.

---

### Section "Fonctionnalités principales"

Présentation des grandes fonctionnalités sous forme de cartes (grid 3 colonnes sur desktop, 1 colonne sur mobile).

**Carte 1 — Monitoring en temps réel**
- Icône : œil ou radar
- Titre : "Visibilité totale en temps réel"
- Description : Accédez à la dernière valeur connue de chaque paramètre de vos objets à tout moment. Position GPS actualisée toutes les secondes, valeurs numériques mises à jour en continu.

**Carte 2 — Alertes intelligentes**
- Icône : cloche
- Titre : "Alertes configurables et intelligentes"
- Description : Définissez des seuils simples, des règles dynamiques par plage horaire ou des détections de tendance (chute anormale, hausse brutale, variation). Yowfencer analyse chaque mesure reçue.

**Carte 3 — Géofencing avancé**
- Icône : carte avec épingle
- Titre : "Géofencing avancé"
- Description : Dessinez des zones géographiques sur une carte (cercle ou polygone), définissez des trajets prédéfinis et recevez une alerte dès qu'un objet sort d'une zone ou rate un point de passage.

**Carte 4 — Historique et analyses**
- Icône : graphique
- Titre : "Historique complet et analyses"
- Description : Toutes les mesures sont conservées indéfiniment. Visualisez l'évolution de vos paramètres dans le temps, identifiez des tendances et exportez vos données pour vos propres analyses.

**Carte 5 — API puissante**
- Icône : code / terminal
- Titre : "Une API pensée pour les développeurs"
- Description : Intégrez Yowfencer dans votre plateforme en quelques lignes de code. Documentation complète, authentification par clé API, webhooks configurables et réponses en JSON.

**Carte 6 — Multi-utilisateurs**
- Icône : groupe de personnes
- Titre : "Gestion multi-utilisateurs et multi-objets"
- Description : Gérez des plateformes entières avec leurs utilisateurs, leurs objets et leurs paramètres. Définissez des templates d'objets pour standardiser l'usage au sein de votre plateforme.

---

### Section "Types de paramètres"

Présentation des 3 types de paramètres supportés avec des exemples concrets sous forme de tabs ou d'accordion.

**Tab 1 — Paramètres Numériques**
- Illustration : graphique de courbe avec zones rouge (alerte) et verte (normal)
- Exemples : Température, Niveau de carburant, Pression, Humidité, Vitesse, Altitude
- Fonctionnalités listées :
  - Seuil simple (min/max)
  - Seuil dynamique par plage horaire
  - Détection de tendance (baisse, hausse, variation)

**Tab 2 — Paramètres Géospatiaux**
- Illustration : carte interactive avec un véhicule en mouvement, une zone délimitée et un trajet tracé
- Exemples : Position d'un véhicule, Localisation d'un colis, Déplacement d'une personne
- Fonctionnalités listées :
  - Position en temps réel
  - Historique de trajet
  - Zone interdite d'entrée ou de sortie (cercle ou polygone)
  - Trajet prédéfini avec tolérance de proximité
  - Estimation du temps d'arrivée (ETA) à la demande

**Tab 3 — Paramètres Chaîne de caractères**
- Illustration : liste de statuts avec des badges colorés (vert = OK, rouge = alerte)
- Exemples : État d'une machine, Statut d'une porte, Code de fonctionnement
- Fonctionnalités listées :
  - Définition d'une liste de valeurs possibles
  - Association d'alertes à des valeurs spécifiques

---

### Section "Cas d'usage"

Présentation de cas d'usage concrets pour différents secteurs, sous forme de cards horizontales alternées (image à gauche / texte à droite, puis inversé).

**Cas 1 — Transport & Logistique**
- Image : vue aérienne d'une flotte de camions sur une carte
- Titre : "Gérez votre flotte de véhicules intelligemment"
- Description : Suivez en temps réel la position de chaque véhicule, soyez alerté si un camion sort de sa zone de livraison, surveillez le niveau de carburant et imposez des trajets prédéfinis à vos chauffeurs.
- Paramètres utilisés : Position GPS, Niveau de carburant, État moteur

**Cas 2 — Agriculture**
- Image : serre agricole avec capteurs
- Titre : "Optimisez vos conditions de culture"
- Description : Surveillez en permanence la température, l'humidité et l'ensoleillement de vos serres. Recevez une alerte immédiate si les conditions sortent des valeurs optimales pour vos cultures.
- Paramètres utilisés : Température, Humidité, Luminosité

**Cas 3 — Industrie**
- Image : usine avec machines
- Titre : "Prévenez les pannes de vos machines"
- Description : Surveillez l'état de fonctionnement, la pression et la température de vos équipements industriels. Détectez les anomalies avant qu'elles ne causent des arrêts de production.
- Paramètres utilisés : État machine (chaîne), Pression, Température

**Cas 4 — Sécurité**
- Image : bâtiment avec zones sécurisées
- Titre : "Sécurisez vos espaces et vos accès"
- Description : Définissez des zones géographiques interdites, surveillez l'état de vos accès (portes, portails) et recevez des alertes en temps réel en cas d'intrusion ou de sortie non autorisée.
- Paramètres utilisés : Position, État des accès (chaîne)

---

### Section "Pour qui ?"

Deux colonnes côte à côte présentant les deux profils cibles.

**Colonne 1 — Particuliers**
- Icône : personne individuelle
- Titre : "Vous êtes un particulier ?"
- Description : Créez un compte gratuitement et commencez à surveiller vos objets en quelques minutes. Interface intuitive, pas de code requis, notifications par email.
- Liste des avantages :
  - Compte gratuit disponible
  - Interface web intuitive
  - Notifications par email
  - Historique complet de vos mesures
- Bouton : "Créer un compte gratuit"

**Colonne 2 — Développeurs & Entreprises**
- Icône : terminal / code
- Titre : "Vous développez une plateforme ?"
- Description : Intégrez les capacités de monitoring de Yowfencer dans votre propre application via notre API. Gérez vos utilisateurs, créez des templates personnalisés et recevez les alertes sur votre webhook.
- Liste des avantages :
  - API RESTful complète
  - Authentification par clé API
  - Webhooks configurables
  - Templates d'objets personnalisables
  - Gestion multi-utilisateurs
- Bouton : "Voir la documentation API"

---

### Section Tarifs

Présentation des offres sous forme de cards tarifaires côte à côte.

#### Offres Particuliers

**Card Gratuit**
- Badge : "Gratuit"
- Prix : 0€ / mois
- Limites :
  - 2 objets maximum
  - 2 paramètres par objet
  - Historique : 30 jours
  - Notifications par email
- Bouton : "Commencer gratuitement"

**Card Standard** (mise en avant légère)
- Badge : "Standard"
- Prix : X€ / mois
- Limites :
  - 10 objets maximum
  - 5 paramètres par objet
  - Historique illimité
  - Notifications par email
  - Support par email
- Bouton : "Choisir Standard"

**Card Premium** (mise en avant forte, badge "Populaire")
- Badge : "Premium"
- Prix : Y€ / mois
- Limites :
  - Objets illimités
  - Paramètres illimités
  - Historique illimité
  - Notifications par email
  - Support prioritaire
- Bouton : "Choisir Premium"

#### Offres Plateformes

Même structure que les particuliers avec en plus la colonne "Utilisateurs max".

**Card Gratuit Plateforme**
- 5 utilisateurs max
- 3 objets par utilisateur
- 2 paramètres par objet
- Webhook configuré
- Bouton : "Commencer gratuitement"

**Card Business**
- 50 utilisateurs max
- 20 objets par utilisateur
- 10 paramètres par objet
- Webhook configuré
- Support par email
- Bouton : "Choisir Business"

**Card Enterprise** (badge "Recommandé")
- Utilisateurs illimités
- Objets illimités
- Paramètres illimités
- Webhook configuré
- Support prioritaire dédié
- SLA garanti
- Bouton : "Contacter les ventes"

**Note tarifaire** sous les cards :
> "Tous les prix sont hors taxes. Facturation mensuelle ou annuelle (2 mois offerts). Les limites des offres sont configurables par notre équipe pour des besoins spécifiques."

---

### Section Témoignages

Carousel ou grid de 3 témoignages de clients avec :
- Photo ou avatar du client
- Nom et poste
- Entreprise
- Texte du témoignage
- Note (étoiles)

---

### Section FAQ

Accordion avec les questions les plus fréquentes :

- Qu'est-ce que Yowfencer exactement ?
- Ai-je besoin de compétences techniques pour utiliser Yowfencer ?
- Quel type de capteur puis-je utiliser ?
- Comment les données sont-elles stockées et sécurisées ?
- Puis-je changer d'offre à tout moment ?
- Comment fonctionne le webhook ?
- Que se passe-t-il si mon webhook ne répond pas ?
- Y a-t-il une limite sur le nombre de mesures envoyées par jour ?
- Puis-je exporter mes données ?
- Comment contacter le support ?

---

### Section CTA Final

Bandeau pleine largeur avec fond coloré.

- Titre : "Prêt à surveiller vos objets en temps réel ?"
- Sous-titre : "Créez votre compte gratuitement en moins de 2 minutes. Aucune carte bancaire requise."
- Bouton : "Commencer gratuitement"

---

## 1.3 Page Documentation API

Page dédiée aux développeurs, organisée comme une documentation technique classique.

**Structure :**
- Sidebar gauche fixe avec la navigation par sections
- Contenu principal au centre
- Exemples de code à droite (switcher de langage : curl, JavaScript, Python, Java)

**Sections de la documentation :**

### Authentification
- Explication des deux mécanismes (JWT et Clé API)
- Comment obtenir une clé API
- Comment inclure la clé dans les requêtes (header Authorization)
- Exemple de requête authentifiée

### Endpoints — Objets
- `POST /objects` — Créer un objet instance
- `GET /objects` — Lister les objets
- `GET /objects/{id}` — Détails d'un objet
- `DELETE /objects/{id}` — Supprimer un objet

### Endpoints — Paramètres
- `POST /objects/{id}/parameters` — Ajouter un paramètre
- `PUT /objects/{id}/parameters/{paramId}` — Modifier une règle
- `DELETE /objects/{id}/parameters/{paramId}` — Supprimer un paramètre

### Endpoints — Mesures
- `POST /measures/{objectId}` — Envoyer une mesure (dispositif)
- `GET /objects/{id}/measures` — Consulter l'historique

### Endpoints — Géospatial
- `GET /objects/{id}/position` — Dernière position connue
- `GET /objects/{id}/history` — Historique du trajet
- `GET /objects/{id}/eta` — Calculer l'ETA

### Endpoints — Alertes
- `GET /alerts` — Lister les alertes
- `GET /alerts/{id}` — Détails d'une alerte

### Webhooks
- Format du payload envoyé
- Gestion des signatures (secret)
- Politique de retry
- Exemple de réception en Node.js, Python, Java

### Codes d'erreur
- Tableau complet de tous les codes HTTP retournés avec leur signification

### Limites et quotas
- Limites par abonnement
- Rate limiting (nombre de requêtes par minute)

---

## 1.4 Page de Connexion

Formulaire centré sur la page avec :
- Logo Yowfencer en haut
- Titre : "Connexion à votre espace"
- Champ : Adresse email
- Champ : Mot de passe (avec bouton afficher/masquer)
- Lien : "Mot de passe oublié ?"
- Bouton : "Se connecter"
- Séparateur : "ou"
- Lien : "Créer un compte"
- Message d'erreur inline en cas d'identifiants incorrects

---

## 1.5 Page d'Inscription

**Étape 1 — Choix du type de compte**
Deux grandes cards cliquables :
- "Je suis un particulier" (avec icône personne)
- "Je représente une plateforme" (avec icône bâtiment)

**Étape 2 — Formulaire selon le type**

Pour un particulier :
- Prénom
- Nom
- Adresse email
- Mot de passe
- Confirmation du mot de passe
- Choix de l'offre (Gratuit / Standard / Premium)
- Case à cocher : Accepter les CGU

Pour une plateforme :
- Nom de l'plateforme
- Secteur d'activité
- Prénom de l'admin
- Nom de l'admin
- Email de l'admin
- Mot de passe
- Confirmation du mot de passe
- Choix de l'offre (Gratuit / Business / Enterprise)
- Case à cocher : Accepter les CGU

**Étape 3 — Confirmation**
- Message de succès
- Invitation à vérifier l'email pour activer le compte
- Bouton : "Aller à la connexion"

---

## 1.6 Footer

**Colonnes du footer :**

**Colonne 1 — Yowfencer**
- Logo
- Description courte de la plateforme
- Liens réseaux sociaux (LinkedIn, Twitter, GitHub)

**Colonne 2 — Produit**
- Fonctionnalités
- Tarifs
- Documentation API
- Changelog

**Colonne 3 — Ressources**
- Blog
- Cas d'usage
- FAQ
- Status de la plateforme

**Colonne 4 — Entreprise**
- À propos
- Contact
- Mentions légales
- Politique de confidentialité
- CGU

**Bas du footer :**
- Copyright : "© 2026 Yowfencer. Tous droits réservés."
- Sélecteur de langue (Français / English)

---

# 2. Espace SuperAdmin

L'espace SuperAdmin est une interface d'administration globale, accessible uniquement par le SuperAdmin après authentification JWT. C'est le tableau de bord de pilotage de toute la plateforme Yowfencer.

---

## 2.1 Layout général

**Sidebar gauche fixe** avec :
- Logo Yowfencer en haut
- Menu de navigation vertical
- Informations du SuperAdmin en bas (avatar, nom, bouton déconnexion)

**Zone principale** à droite qui affiche le contenu de la page sélectionnée.

**Header de la zone principale** avec :
- Titre de la page courante
- Barre de recherche globale (rechercher une plateforme, un particulier)
- Icône de notifications système
- Date et heure actuelles

---

## 2.2 Tableau de bord (Dashboard)

Page d'accueil de l'espace SuperAdmin. Elle donne une vue d'ensemble instantanée de toute la plateforme.

### KPIs principaux (cards en haut de page)

**Card 1 — Plateformes actives**
- Nombre total d'plateformes actives
- Variation par rapport au mois précédent (ex: +12%)
- Icône : bâtiment

**Card 2 — Particuliers actifs**
- Nombre total de particuliers actifs
- Variation par rapport au mois précédent
- Icône : personne

**Card 3 — Objets surveillés**
- Nombre total d'objets actifs sur toute la plateforme
- Icône : cube

**Card 4 — Mesures reçues aujourd'hui**
- Nombre de mesures reçues dans la journée en cours
- Icône : graphique en barres

**Card 5 — Alertes déclenchées aujourd'hui**
- Nombre d'alertes déclenchées dans la journée
- Icône : cloche

**Card 6 — Comptes suspendus**
- Nombre de comptes actuellement suspendus
- Icône : cadenas rouge

### Graphiques

**Graphique 1 — Évolution des inscriptions**
- Type : courbe
- Axes : date (X) / nombre de nouveaux comptes (Y)
- Filtres : 7 jours / 30 jours / 6 mois / 1 an
- Deux courbes distinctes : plateformes et particuliers

**Graphique 2 — Volume de mesures reçues**
- Type : barres
- Axes : date (X) / nombre de mesures (Y)
- Filtres : 7 jours / 30 jours

**Graphique 3 — Répartition des abonnements**
- Type : camembert (donut)
- Légende : Gratuit / Standard / Premium / Business / Enterprise
- Séparation : Particuliers vs Plateformes

**Graphique 4 — Alertes déclenchées par type de paramètre**
- Type : barres horizontales
- Catégories : Numérique / Géospatial / Chaîne

### Tableau — Dernières inscriptions
- Colonnes : Type (particulier/plateforme), Nom, Email, Offre souscrite, Date d'inscription, Statut
- Limité aux 10 dernières inscriptions
- Lien "Voir tout" vers la liste complète

### Tableau — Dernières alertes système
- Colonnes : Type, Message, Date, Statut (résolue / en cours)
- Alertes techniques (ex: webhook en échec répété, dispositif inactif depuis X jours)

---

## 2.3 Gestion des Plateformes

### Liste des plateformes

**Barre d'outils :**
- Barre de recherche (par nom, email)
- Filtres : Statut (Actif / Suspendu / Tous), Abonnement (Gratuit / Business / Enterprise)
- Bouton : "Exporter en CSV"
- Bouton : "Créer une plateforme" (rare, mais possible)

**Tableau des plateformes :**
- Colonnes :
  - Nom de l'plateforme
  - Email de l'admin
  - Abonnement actuel
  - Nombre d'utilisateurs actifs / max autorisé
  - Nombre d'objets total
  - Date d'inscription
  - Statut (badge vert Actif / rouge Suspendu)
  - Actions (icônes : voir, suspendre/réactiver, modifier abonnement)
- Pagination
- Tri par colonne

### Fiche détail d'une plateforme

Accessible en cliquant sur une plateforme.

**En-tête de la fiche :**
- Nom de l'plateforme
- Email de l'admin
- Date d'inscription
- Statut avec bouton d'action rapide (Suspendre / Réactiver)
- Abonnement actuel avec bouton "Modifier l'abonnement"

**Onglet 1 — Vue d'ensemble**
- KPIs de l'plateforme :
  - Nombre d'utilisateurs (actifs / max)
  - Nombre d'objets total
  - Nombre de paramètres total
  - Nombre de mesures reçues ce mois
  - Nombre d'alertes ce mois
- Graphique : évolution des mesures reçues sur 30 jours
- Graphique : évolution des alertes sur 30 jours

**Onglet 2 — Types d'objets (Templates)**
- Liste des templates définis par l'plateforme
- Pour chaque template : nom, types de paramètres associés, nombre d'instances créées

**Onglet 3 — Abonnement & Facturation**
- Offre actuelle avec ses limites
- Historique des changements d'abonnement (date, ancienne offre, nouvelle offre)
- Formulaire de modification de l'abonnement (dropdown de sélection de l'offre)
- Historique de facturation (si applicable)

**Onglet 4 — Historique des suspensions**
- Tableau : Date de suspension, Motif, Date de réactivation, Action effectuée par

**Onglet 5 — Webhook**
- URL du webhook configuré
- Statut du webhook (actif / en échec)
- Historique des derniers envois (date, statut HTTP retourné, tentatives)

---

## 2.4 Gestion des Particuliers

Structure identique à la gestion des plateformes avec les adaptations suivantes :

**Tableau des particuliers :**
- Colonnes : Nom, Prénom, Email, Abonnement, Nombre d'objets, Date d'inscription, Statut, Actions

**Fiche détail d'un particulier :**

**Onglet 1 — Vue d'ensemble**
- Nombre d'objets (actifs / max)
- Nombre de paramètres total
- Nombre de mesures reçues ce mois
- Nombre d'alertes ce mois
- Graphiques identiques à ceux de l'plateforme

**Onglet 2 — Objets**
- Liste des objets du particulier
- Pour chaque objet : nom, paramètres associés, dernier envoi de mesure, statut du dispositif

**Onglet 3 — Abonnement & Facturation**
- Même structure que pour les plateformes

**Onglet 4 — Historique des suspensions**
- Même structure que pour les plateformes

---

## 2.5 Gestion des Abonnements

### Liste des offres

Deux sections : Particuliers et Plateformes.

Pour chaque section, tableau des offres :
- Colonnes : Nom de l'offre, Prix, Max objets, Max paramètres, Max utilisateurs (plateformes), Nombre de souscripteurs actuels, Statut (Actif / Inactif)
- Bouton "Modifier" par ligne
- Bouton "Créer une nouvelle offre"

### Formulaire de création / modification d'une offre

- Nom de l'offre
- Type de compte cible (Particulier / Plateforme)
- Prix mensuel (Decimal)
- Prix annuel (Decimal, avec indication du % de réduction)
- Est gratuit (toggle)
- Max objets par utilisateur (nombre ou "Illimité")
- Max paramètres par objet (nombre ou "Illimité")
- Max utilisateurs par plateforme (nombre ou "Illimité", uniquement pour les offres plateforme)
- Durée de rétention des mesures en jours (nombre ou "Illimité")
- Statut (Actif / Inactif)
- Bouton : "Enregistrer"

> **Note :** La modification d'une offre n'affecte pas rétroactivement les souscripteurs existants. Un message d'avertissement s'affiche si l'offre est déjà souscrite par des utilisateurs.

---

## 2.6 Statistiques Globales

Page dédiée aux analyses avancées de toute la plateforme.

### Filtres globaux de la page
- Période : date de début / date de fin
- Type de compte : Tous / Particuliers / Plateformes
- Abonnement : Tous / Gratuit / Payant

### Section 1 — Croissance de la plateforme
- Graphique courbe : évolution du nombre total de comptes dans le temps
- Graphique courbe : évolution du nombre total d'objets dans le temps
- Tableau : top 10 des plateformes par nombre d'objets

### Section 2 — Activité des mesures
- Graphique barres : volume de mesures reçues par jour sur la période
- Graphique barres : volume de mesures par type de paramètre (Numérique / Géospatial / Chaîne)
- KPI : moyenne de mesures reçues par objet par jour

### Section 3 — Alertes
- Graphique courbe : évolution du nombre d'alertes dans le temps
- Graphique camembert : répartition des alertes par type de paramètre
- Tableau : top 10 des plateformes ayant le plus d'alertes
- KPI : taux d'alertes (nombre d'alertes / nombre de mesures en %)

### Section 4 — Revenus (si applicable)
- KPI : revenu mensuel récurrent (MRR)
- Graphique courbe : évolution du MRR dans le temps
- Répartition par offre

### Bouton export
- Exporter toutes les statistiques en CSV ou PDF

---

## 2.7 Paramètres du SuperAdmin

- **Mon profil** : Modifier nom, email, mot de passe
- **Sécurité** : Historique des connexions, déconnexion de toutes les sessions
- **Notifications système** : Configurer les alertes email pour le SuperAdmin (ex: nouveau compte créé, webhook en échec répété, pic d'activité anormal)

---

# 3. Espace Admin Plateforme

L'espace Admin Plateforme est accessible après authentification JWT. C'est l'interface de configuration et de supervision de la plateforme de l'plateforme au sein de Yowfencer.

---

## 3.1 Layout général

**Sidebar gauche fixe** avec :
- Logo Yowfencer + nom de l'plateforme
- Menu de navigation vertical
- Informations de l'admin en bas (avatar, nom, bouton déconnexion)

**Header zone principale** avec :
- Titre de la page
- Badge statut de l'abonnement (ex : "Business — 34/50 utilisateurs")
- Icône notifications
- Lien vers la documentation API

---

## 3.2 Tableau de bord

### KPIs principaux

**Card 1 — Utilisateurs**
- Nombre d'utilisateurs actifs / max autorisé par l'abonnement
- Barre de progression visuelle (ex: 34/50)

**Card 2 — Objets surveillés**
- Nombre total d'objets instances actifs

**Card 3 — Mesures reçues aujourd'hui**
- Total des mesures reçues sur toute l'plateforme aujourd'hui

**Card 4 — Alertes aujourd'hui**
- Nombre d'alertes déclenchées aujourd'hui sur toute l'plateforme

**Card 5 — Dispositifs actifs**
- Nombre de dispositifs qui ont envoyé une mesure dans les dernières 24h

**Card 6 — Dispositifs inactifs**
- Nombre de dispositifs qui n'ont pas envoyé de mesure depuis plus de 24h (en rouge si > 0)

### Graphiques

**Graphique 1 — Volume de mesures par jour**
- Type : barres
- Filtre : 7 jours / 30 jours

**Graphique 2 — Alertes par jour**
- Type : courbe
- Filtre : 7 jours / 30 jours

**Graphique 3 — Répartition des objets par type**
- Type : camembert
- Basé sur les templates définis

### Tableau — Alertes récentes de l'plateforme
- Colonnes : Identifiant utilisateur, Objet, Paramètre, Message, Date
- Limité aux 10 dernières alertes
- Lien "Voir tout"

### Tableau — Dispositifs inactifs
- Colonnes : Objet, Identifiant utilisateur, Dernière mesure reçue, Durée d'inactivité
- Permet d'identifier rapidement les capteurs en panne

---

## 3.3 Gestion des Templates

C'est la section la plus importante pour l'admin plateforme. C'est ici qu'il définit ce que sa plateforme peut surveiller.

### Liste des types d'objets (Templates)

**En-tête :**
- Titre : "Types d'objets"
- Bouton : "Créer un type d'objet"

**Tableau :**
- Colonnes : Nom du type, Nombre de types de paramètres, Nombre d'instances créées, Date de création, Actions (modifier, supprimer)
- Note : La suppression est bloquée si des instances existent

### Formulaire de création / modification d'un type d'objet

**Champs :**
- Nom du type d'objet (ex : "Véhicule", "Machine", "Conteneur")
- Description

**Section — Types de paramètres associés :**

Liste des paramètres déjà ajoutés (modifiable).

Formulaire d'ajout d'un paramètre :
- Nom du paramètre (ex : "Température", "Position", "État moteur")
- Type : dropdown avec 3 options
  - Numérique
  - Géospatial
  - Chaîne de caractères
- Si Numérique : champ Unité (ex : °C, %, km/h)
- Description du paramètre
- Bouton : "Ajouter ce paramètre"

**Bouton final :** "Enregistrer le type d'objet"

### Vue détail d'un type d'objet

- En-tête : nom, description, date de création
- Liste des types de paramètres avec leur type
- Tableau des instances créées à partir de ce template :
  - Colonnes : Nom de l'objet, Identifiant utilisateur, Date de création, Statut dispositif, Dernière mesure
- Statistiques : nombre total de mesures reçues pour ce type, nombre d'alertes

---

## 3.4 Gestion des Clés API

Section pour gérer les clés API de la plateforme de l'plateforme.

**Liste des clés API :**
- Colonnes : Nom de la clé, Début de la clé (ex : plt_xxxx...), Date de création, Date d'expiration, Statut (Actif / Révoquée), Actions

**Formulaire de création d'une clé :**
- Nom de la clé (pour identifier son usage, ex : "Clé production", "Clé tests")
- Date d'expiration (optionnelle)
- Bouton : "Générer la clé"
- La clé complète n'est affichée qu'une seule fois à la création avec un bouton "Copier"
- Avertissement : "Conservez cette clé en lieu sûr, elle ne sera plus affichée."

**Révocation :**
- Bouton "Révoquer" par clé avec confirmation

---

## 3.5 Configuration du Webhook

**Formulaire de configuration :**
- URL du webhook (champ texte, validation de format URL)
- Secret de signature (généré automatiquement, modifiable)
- Bouton : "Enregistrer"
- Bouton : "Tester le webhook" → envoie un payload de test à l'URL et affiche le résultat (succès / échec + code HTTP retourné)

**Section — Historique des envois :**
- Tableau : Date, Alerte concernée, Statut HTTP, Tentatives, Résultat (Succès / Échec)
- Filtre : Succès / Échec / Tous
- Pagination

**Section — Statut actuel du webhook :**
- Badge : Opérationnel (vert) / En échec (rouge)
- Dernier envoi réussi : date et heure
- Dernier échec : date, heure et code d'erreur

---

## 3.6 Statistiques de l'Plateforme

Page d'analyses dédiée à l'plateforme.

### Filtres
- Période : date de début / date de fin

### Section 1 — Activité globale
- Graphique courbe : mesures reçues par jour
- Graphique courbe : alertes déclenchées par jour
- KPI : taux d'alertes

### Section 2 — Par type d'objet
- Tableau : type d'objet, nombre d'instances, nombre de mesures total, nombre d'alertes total
- Graphique barres : comparaison du volume de mesures par type d'objet

### Section 3 — Par utilisateur
- Tableau : identifiant utilisateur, nombre d'objets, nombre de mesures, nombre d'alertes
- Note : seuls les identifiants opaques sont affichés, pas les infos personnelles

### Section 4 — Dispositifs
- Tableau : objets avec leur statut de dispositif, fréquence d'envoi moyenne, dernière mesure reçue

### Export
- Bouton : "Exporter en CSV"

---

## 3.7 Mon Abonnement

- Offre actuelle avec toutes ses limites
- Barre de progression pour chaque limite (utilisateurs, objets par utilisateur, paramètres par objet)
- Bouton : "Changer d'offre" → redirige vers la page de tarifs avec les offres plateforme
- Historique des abonnements

---

## 3.8 Mon Profil

- Modifier nom, email, mot de passe de l'admin
- Historique des connexions
- Déconnexion de toutes les sessions actives

---

# 4. Espace Particulier

L'espace Particulier est accessible après authentification JWT. C'est l'interface principale où un utilisateur individuel crée et gère ses objets, configure ses paramètres et consulte ses alertes et historiques.

---

## 4.1 Layout général

**Sidebar gauche fixe** avec :
- Logo Yowfencer
- Menu de navigation vertical
- Badge abonnement actuel (ex : "Offre Standard")
- Informations du particulier en bas (avatar, nom, bouton déconnexion)

**Header zone principale** avec :
- Titre de la page
- Badge de limite (ex : "3/10 objets utilisés")
- Icône notifications (cloche avec badge du nombre d'alertes non lues)

---

## 4.2 Tableau de bord

### KPIs principaux

**Card 1 — Mes objets**
- Nombre d'objets actifs / max autorisé
- Barre de progression

**Card 2 — Alertes aujourd'hui**
- Nombre d'alertes déclenchées aujourd'hui
- En rouge si > 0

**Card 3 — Dispositifs actifs**
- Nombre de dispositifs ayant envoyé une mesure dans les dernières 24h

**Card 4 — Dispositifs inactifs**
- Nombre de dispositifs silencieux depuis plus de 24h

### Vue rapide des objets

Grid de cards, une par objet (maximum 6 affichées, avec lien "Voir tous mes objets").

**Chaque card d'objet affiche :**
- Nom de l'objet
- Icône représentative (selon le type de paramètres)
- Statut global : Tout est normal (vert) / Alerte en cours (rouge) / Dispositif inactif (orange)
- Dernière mesure reçue : date et heure
- Aperçu des paramètres :
  - Pour un paramètre numérique : dernière valeur + unité avec indicateur coloré
  - Pour un paramètre géospatial : mini-carte avec le point de dernière position
  - Pour un paramètre chaîne : dernière valeur reçue avec badge coloré
- Lien : "Voir les détails"

### Graphique — Alertes des 7 derniers jours
- Type : barres
- Une couleur par objet

### Tableau — Dernières alertes
- Colonnes : Objet, Paramètre, Message, Date
- Limité aux 5 dernières
- Lien "Voir toutes mes alertes"

---

## 4.3 Mes Objets

### Liste des objets

**En-tête :**
- Titre : "Mes objets"
- Bouton : "Créer un objet" (désactivé avec tooltip explicatif si limite atteinte)

**Affichage :** toggle entre vue grille (cards) et vue liste (tableau)

**Vue grille :**
Même cards que sur le dashboard mais affichées toutes.

**Vue liste :**
- Colonnes : Nom, Nombre de paramètres, Statut dispositif, Dernière mesure, Statut alertes, Actions

### Création d'un objet

**Formulaire :**
- Nom de l'objet (ex : "Ma Plante Bureau", "Mon Scooter")
- Description (optionnelle)
- Bouton : "Créer l'objet"

Après création, redirection automatique vers la page de détail de l'objet pour ajouter les paramètres.

### Page de détail d'un objet

**En-tête :**
- Nom de l'objet (éditable inline)
- Statut global
- Bouton : "Modifier le nom"
- Bouton rouge : "Supprimer l'objet" (avec confirmation)

**Onglet 1 — Vue d'ensemble**

Pour chaque paramètre de l'objet, une card affiche :
- Nom du paramètre
- Type (badge : Numérique / Géospatial / Chaîne)
- Dernière valeur reçue
- Date de la dernière mesure
- Statut de la règle (Normal / Alerte)
- Lien : "Voir l'historique"

**Onglet 2 — Paramètres**

Liste des paramètres avec bouton "Ajouter un paramètre" (désactivé si limite atteinte).

**Formulaire d'ajout d'un paramètre :**

Étape 1 — Informations générales :
- Nom du paramètre
- Type : Numérique / Géospatial / Chaîne (dropdown)
- Si Numérique : Unité (ex : °C, %, km/h, bar)

Étape 2 — Configuration de la règle d'alerte (selon le type) :

**Si Numérique :**
- Choix du type de règle :
  - Seuil simple
  - Seuil dynamique
  - Tendance

- Si Seuil simple :
  - Seuil minimum (avec toggle "Activer l'alerte si inférieur")
  - Seuil maximum (avec toggle "Activer l'alerte si supérieur")

- Si Seuil dynamique :
  - Bouton "Ajouter une plage horaire"
  - Pour chaque plage : heure début, heure fin, seuil min, seuil max, alertes activées
  - Visualisation des plages sur une frise horaire 24h

- Si Tendance :
  - Type de tendance : Baisse / Hausse / Variation (radio buttons)
  - Pourcentage de variation (ex : 15%)
  - Durée en minutes (ex : 10 minutes)
  - Aperçu textuel : "Alerte si la valeur baisse de plus de 15% en 10 minutes"

**Si Géospatial :**

Section A — Zone géographique (optionnelle) :
- Carte interactive (Google Maps ou OpenStreetMap)
- Outils de dessin : cercle / polygone
- Si cercle : cliquer sur le centre, puis définir le rayon en mètres
- Si polygone : cliquer pour ajouter les points, fermer le polygone
- Type de restriction : Interdite d'entrée / Interdite de sortie (radio buttons)
- Bouton : "Valider la zone"

Section B — Trajet prédéfini (optionnel) :
- Carte interactive
- Outil : cliquer pour ajouter des points de passage dans l'ordre
- Tolérance de proximité : champ en mètres (ex : 150 mètres)
- Liste ordonnée des points ajoutés (avec possibilité de réordonner par drag & drop)
- Le dernier point est automatiquement marqué comme "Destination"
- Bouton : "Valider le trajet"

**Si Chaîne :**
- Champ pour ajouter des valeurs possibles une par une avec un bouton "Ajouter"
- Liste des valeurs ajoutées, chacune avec un toggle "Déclenche une alerte"
- Exemple visuel :
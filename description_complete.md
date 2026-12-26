# Yowfencer — Documentation Complète

## Table des matières

1. [Introduction](#introduction)
2. [Les acteurs du système](#les-acteurs-du-système)
3. [Les abonnements](#les-abonnements)
4. [Les objets et paramètres](#les-objets-et-paramètres)
5. [Les types de paramètres](#les-types-de-paramètres)
6. [Les dispositifs](#les-dispositifs)
7. [Le système d'alertes et de notifications](#le-système-dalertes-et-de-notifications)
8. [L'authentification](#lauthentification)
9. [Exemples complets de bout en bout](#exemples-complets-de-bout-en-bout)
10. [Architecture technique](#architecture-technique)

---

## 1. Introduction

**Yowfencer** est une API de monitoring générique et intelligente. Elle permet de surveiller en temps réel n'importe quel paramètre lié à n'importe quel objet physique, et de déclencher des alertes automatiques lorsqu'une valeur sort des limites définies par l'utilisateur.

### Qu'est-ce que cela veut dire concrètement ?

Imaginons trois situations du quotidien :

- **Situation 1 — La plante de bureau** : Vous avez une plante dans votre bureau et vous souhaitez être alerté si la température de la pièce descend en dessous de 15°C ou dépasse 25°C, car votre plante ne survit pas en dehors de cet intervalle. Avec Yowfencer, vous créez un objet "Plante", vous lui associez un paramètre "Température", vous définissez l'intervalle normal entre 15°C et 25°C, et vous installez un capteur de température qui envoie la valeur toutes les heures. Si la température sort de cet intervalle, vous recevez immédiatement une notification.

- **Situation 2 — La flotte de véhicules** : Une entreprise de livraison gère 200 camions. Elle veut savoir en permanence où se trouvent ses camions, être alertée si un camion sort de sa zone de livraison autorisée, et être notifiée si le niveau de carburant d'un camion descend en dessous de 20%. Avec Yowfencer, chaque camion est un objet avec deux paramètres : "Position" et "Niveau de carburant". Chaque camion envoie sa position toutes les 5 secondes et son niveau de carburant toutes les 30 minutes.

- **Situation 3 — La machine industrielle** : Une usine surveille l'état d'une machine qui peut renvoyer des codes d'état comme "EN_MARCHE", "EN_PAUSE", "EN_PANNE", "SURCHAUFFE". L'usine veut être alertée immédiatement si la machine envoie "EN_PANNE" ou "SURCHAUFFE". Avec Yowfencer, la machine est un objet avec un paramètre de type chaîne de caractères.

Yowfencer n'est pas limité à ces exemples. Tout objet physique équipé d'un capteur capable d'envoyer des données via internet peut être surveillé.

---

## 2. Les acteurs du système

Yowfencer distingue plusieurs types d'acteurs qui interagissent avec la plateforme de manières différentes.

### 2.1 Le SuperAdmin

Le SuperAdmin est le propriétaire de la solution Yowfencer. Il a une vision globale de tout ce qui se passe sur la plateforme.

**Ce qu'il peut faire :**
- Créer, modifier et supprimer les offres d'abonnement
- Gérer les comptes des plateformes et des particuliers
- Suspendre ou réactiver un compte en cas de problème
- Consulter les statistiques globales de toute la plateforme (nombre d'objets surveillés, nombre d'alertes déclenchées, etc.)

**Comment il se connecte :** Via un dashboard web sécurisé avec un identifiant et un mot de passe (authentification JWT).

### 2.2 L'Plateforme

Une plateforme est une entreprise ou une plateforme qui consomme l'API Yowfencer pour proposer des services de monitoring à ses propres utilisateurs.

**Exemple :** Une startup qui développe une application de gestion de flottes de véhicules pour des entreprises de transport. Cette startup est une plateforme dans Yowfencer.

Une plateforme est composée de :

#### L'Admin de l'Plateforme
C'est le responsable technique de l'plateforme au sein de Yowfencer. Il est le seul représentant de l'plateforme connu de Yowfencer.

**Ce qu'il peut faire :**
- Définir les **types d'objets** que sa plateforme supporte (ex : "Véhicule", "Machine", "Conteneur")
- Définir les **types de paramètres** associés à chaque type d'objet (ex : pour "Véhicule" → "Position" et "Niveau de carburant")
- Configurer le webhook pour recevoir les notifications
- Gérer les clés API de sa plateforme
- Consulter les statistiques de son plateforme

**Comment il se connecte :** Via authentification JWT (identifiant + mot de passe).

#### La Plateforme (le système de l'plateforme)
C'est le système informatique de l'plateforme qui appelle l'API Yowfencer de manière programmatique pour créer et gérer les objets au nom de ses utilisateurs.

**Ce qu'elle peut faire :**
- Créer des instances d'objets pour ses utilisateurs (ex : créer l'objet "Camion 03" pour l'utilisateur "Transport Dupont")
- Définir les règles d'alerte pour chaque objet (ex : zone autorisée, seuil de carburant)
- Consulter l'historique des mesures
- Générer des clés API pour les dispositifs

**Comment elle se connecte :** Via une clé API attribuée à l'plateforme.

> **Point important :** Yowfencer ne connaît pas les utilisateurs finaux d'une plateforme. Il reçoit uniquement un identifiant opaque (ex : un UUID) pour savoir à quel utilisateur appartient un objet. C'est l'plateforme elle-même qui connaît ses utilisateurs et qui se charge de leur transmettre les notifications reçues via le webhook.

### 2.3 Le Particulier

Un particulier est une personne physique qui utilise Yowfencer directement, sans passer par une plateforme.

**Ce qu'il peut faire :**
- Créer ses propres objets librement (sans contrainte de template)
- Ajouter les paramètres qu'il souhaite à ses objets
- Définir ses propres règles d'alerte
- Consulter l'historique de ses mesures
- Recevoir des notifications par email

**Comment il se connecte :** Via authentification JWT (identifiant + mot de passe).

**Comment il reçoit les notifications :** Par email directement sur son adresse de contact.

### 2.4 Le Dispositif (Capteur)

Un dispositif est un équipement physique (capteur IoT, module GPS, etc.) installé sur ou à proximité de l'objet surveillé. Son rôle est unique et simple : envoyer périodiquement les valeurs des paramètres à Yowfencer.

**Comment il s'authentifie :** Via une clé API unique générée par Yowfencer et intégrée dans le lien d'envoi des données. Ce lien est fourni à l'utilisateur par l'intermédiaire de sa plateforme.

**Exemple de lien d'envoi :**
POST https://api.geofence.io/measures/{objetId}?apiKey=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

---

## 3. Les abonnements

Yowfencer propose deux groupes d'abonnements distincts selon le type de compte.

### 3.1 Abonnements pour les Particuliers

| Offre | Prix | Max objets/utilisateur | Max paramètres/objet |
|---|---|---|---|
| Gratuit | 0€ | 2 | 2 |
| Standard | X€/mois | 10 | 5 |
| Premium | Y€/mois | Illimité | Illimité |

### 3.2 Abonnements pour les Plateformes

| Offre | Prix | Max utilisateurs | Max objets/utilisateur | Max paramètres/objet |
|---|---|---|---|---|
| Gratuit | 0€ | 5 | 3 | 2 |
| Business | X€/mois | 50 | 20 | 10 |
| Enterprise | Y€/mois | Illimité | Illimité | Illimité |

> **Note :** Les limites exactes et les prix sont définis et modifiables par le SuperAdmin depuis son dashboard.

---

## 4. Les objets et paramètres

### 4.1 La notion de Template (pour les plateformes)

Quand une plateforme intègre Yowfencer, l'admin de l'plateforme commence par définir des **templates**. Un template est un modèle qui décrit :
- Le **type d'objet** que la plateforme gère (ex : "Véhicule")
- Les **types de paramètres** que cet objet peut avoir (ex : "Position", "Niveau de carburant")

**Pourquoi des templates ?**

Les templates servent à standardiser et contraindre ce que les utilisateurs d'une plateforme peuvent surveiller. Si une plateforme gère des flottes de véhicules, elle ne veut pas qu'un utilisateur crée un objet "Plante" avec un paramètre "Humidité". Les utilisateurs de la plateforme ne peuvent créer que des objets conformes aux templates définis par leur plateforme.

**Exemple :**

L'admin de l'plateforme "FleetManager" définit :
Template TypeObjet : "Véhicule"
└── TypeParametre : "Position" (type : Géospatial)
└── TypeParametre : "Niveau de carburant" (type : Numérique, unité : %)
└── TypeParametre : "État moteur" (type : Chaîne)

Désormais, tous les utilisateurs de FleetManager ne peuvent créer que des objets de type "Véhicule" avec ces paramètres précis.

### 4.2 Les instances d'objets

Une instance est la création concrète d'un objet réel à partir d'un template. C'est la plateforme de l'plateforme qui crée les instances via l'API au nom de ses utilisateurs.

**Exemple :**

La plateforme FleetManager appelle l'API Yowfencer pour créer :
Objet instance : "Camion 03"
└── Appartient à l'utilisateur : "usr_789456"
└── Basé sur le template : "Véhicule"
└── Paramètre "Position" → règle : zone polygone autorisée
└── Paramètre "Niveau de carburant" → règle : alerte si < 20%
└── Paramètre "État moteur" → alertes si "EN_PANNE" ou "SURCHAUFFE"

### 4.3 Les objets pour les Particuliers

Les particuliers ne sont pas contraints par des templates. Ils créent directement leurs objets et leurs paramètres depuis leur interface.

**Exemple :**

Un particulier crée :
Objet : "Ma Plante Bureau"
└── Paramètre "Température" (type : Numérique, unité : °C)
└── Règle : alerte si < 15°C ou > 25°C

---

## 5. Les types de paramètres

Yowfencer supporte trois types de paramètres, chacun avec ses propres règles d'alerte et fonctionnalités.

### 5.1 Le type Numérique

Ce type est utilisé pour tout paramètre dont la valeur est un nombre : température, niveau de carburant, pression, humidité, vitesse, etc.

**Données reçues :** Un nombre décimal (ex : `23.5`, `87.3`, `0.5`)

#### Règle de type Seuil Simple

L'utilisateur définit un intervalle `[min, max]`. Yowfencer alerte si la valeur sort de cet intervalle.

**Exemple :**
Paramètre : Température
Seuil min : 15°C → alerte si valeur < 15
Seuil max : 25°C → alerte si valeur > 25
Mesure reçue : 12°C → ALERTE déclenchée "Température trop basse : 12°C"
Mesure reçue : 20°C → Aucune alerte

#### Règle de type Seuil Dynamique

L'utilisateur définit plusieurs plages horaires, chacune avec son propre intervalle `[min, max]`. Yowfencer applique la règle correspondant à l'heure actuelle.

**Exemple :**
Paramètre : Température serre agricole
Plage 1 : 06h00 → 18h00 → alerte si < 20°C ou > 35°C
Plage 2 : 18h00 → 06h00 → alerte si < 10°C ou > 20°C
À 14h00, mesure reçue : 18°C → ALERTE (< 20°C, on est dans la plage 1)
À 22h00, mesure reçue : 18°C → Aucune alerte (dans l'intervalle de la plage 2)

#### Règle de type Tendance

L'utilisateur définit une variation anormale à détecter sur une fenêtre de temps. Il existe trois sous-types :

- **BAISSE** : Alerte si la valeur baisse de X% en Y minutes
- **HAUSSE** : Alerte si la valeur monte de X% en Y minutes
- **VARIATION** : Alerte si la valeur varie (hausse ou baisse) de X% en Y minutes

**Exemple BAISSE :**
Paramètre : Niveau de carburant
Règle : Alerte si baisse de plus de 15% en 10 minutes
→ À 14h00 : 80% | À 14h10 : 60% → baisse de 25% → ALERTE "Chute anormale du carburant"
→ À 14h00 : 80% | À 14h10 : 75% → baisse de 6.25% → Aucune alerte

**Exemple VARIATION :**
Paramètre : Pression d'une canalisation
Règle : Alerte si variation de plus de 20% en 5 minutes
→ Peut détecter une hausse brutale (risque d'explosion) ou une chute brutale (fuite)

### 5.2 Le type Géospatial

Ce type est utilisé pour surveiller la position géographique d'un objet. Il est le plus riche en fonctionnalités car il résout plusieurs problèmes liés au suivi de position.

**Données reçues :** Des coordonnées GPS sous forme de latitude et longitude (ex : `{"lat": 3.8634, "lng": 11.5165}`)

#### Fonctionnalité 1 — Position en temps réel

Yowfencer conserve toujours la dernière position connue d'un objet pour un accès instantané.

**Exemple :**
Requête : GET /objects/camion-03/position
Réponse : { "lat": 3.8634, "lng": 11.5165, "updatedAt": "2026-05-25T14:32:00Z" }

#### Fonctionnalité 2 — Historique du trajet

Toutes les positions reçues sont enregistrées dans l'ordre chronologique, ce qui permet de reconstituer le trajet complet d'un objet.

**Exemple :**
Requête : GET /objects/camion-03/history?from=2026-05-25T08:00:00Z&to=2026-05-25T18:00:00Z
Réponse : Liste ordonnée de toutes les positions avec horodatage
→ Permet de voir exactement où le camion est passé dans la journée

#### Fonctionnalité 3 — Restriction géographique (Zone)

L'utilisateur définit une zone géographique de deux manières :
- **Cercle** : un point central + un rayon en mètres
- **Polygone** : une liste de points qui forment une zone fermée

Et deux types de restriction :
- **Interdite d'entrée** : alerte si l'objet entre dans la zone
- **Interdite de sortie** : alerte si l'objet sort de la zone

**Exemple — Zone interdite de sortie (type cercle) :**
Paramètre : Position du véhicule de livraison
Zone : Cercle centré sur Yaoundé, rayon 50km
Type : Interdite de sortie
→ Si le camion dépasse 50km de Yaoundé → ALERTE "Véhicule sorti de la zone autorisée"

**Exemple — Zone interdite d'entrée (type polygone) :**
Paramètre : Position d'un enfant
Zone : Polygone délimitant un quartier dangereux
Type : Interdite d'entrée
→ Si l'enfant entre dans ce quartier → ALERTE "Entrée dans une zone interdite"

#### Fonctionnalité 4 — Trajet prédéfini

L'utilisateur définit un itinéraire sous forme d'une liste ordonnée de points géographiques par lesquels l'objet doit obligatoirement passer. Une tolérance de proximité en mètres est définie pour tout le trajet (ex : 100 mètres). Le dernier point de la liste est considéré comme la destination.

Si l'objet ne passe pas à moins de X mètres d'un point dans un délai raisonnable, une alerte est immédiatement déclenchée.

**Exemple :**
Trajet prédefini : Dépôt → Point A → Point B → Entrepôt (destination)
Tolérance : 150 mètres
Point 1 (Dépôt) : atteint à 08h00 ✓
Point 2 (Point A) : atteint à 09h30 ✓
Point 3 (Point B) : non atteint → ALERTE "Le camion a raté le point B du trajet"

#### Fonctionnalité 5 — ETA (Estimation du temps d'arrivée)

À la demande de l'utilisateur, Yowfencer calcule le temps estimé avant que l'objet n'atteigne la destination (dernier point du trajet prédéfini), en se basant sur la position actuelle et la vitesse moyenne récente.

**Exemple :**
Requête : GET /objects/camion-03/eta
Réponse : { "destination": "Entrepôt Central", "eta": "14h45", "distanceRestante": "23km" }

### 5.3 Le type Chaîne de caractères

Ce type est utilisé pour des paramètres dont la valeur est un texte parmi un ensemble fini de valeurs possibles : codes d'état, modes de fonctionnement, statuts, etc.

**Données reçues :** Une chaîne de caractères (ex : `"EN_MARCHE"`, `"EN_PANNE"`, `"PORTE_OUVERTE"`)

#### Configuration

L'utilisateur définit deux choses :
1. La **liste complète des valeurs possibles** que le paramètre peut prendre
2. Les **valeurs qui déclenchent une alerte**

**Exemple — Machine industrielle :**
Paramètre : État de la machine
Valeurs possibles :
→ "EN_MARCHE"     : pas d'alerte
→ "EN_PAUSE"      : pas d'alerte
→ "MAINTENANCE"   : pas d'alerte
→ "EN_PANNE"      : ALERTE
→ "SURCHAUFFE"    : ALERTE
Mesure reçue : "EN_PAUSE"   → Aucune alerte
Mesure reçue : "SURCHAUFFE" → ALERTE "Machine en surchauffe détectée"

**Exemple — Système de sécurité :**
Paramètre : État de la porte du coffre-fort
Valeurs possibles :
→ "FERMEE"        : pas d'alerte
→ "OUVERTE"       : ALERTE
→ "FORCEE"        : ALERTE
Mesure reçue : "OUVERTE" → ALERTE "Le coffre-fort a été ouvert"

---

## 6. Les dispositifs

Un dispositif est l'équipement physique qui collecte les données sur l'objet et les envoie à Yowfencer. Chaque objet est associé à exactement un dispositif.

### 6.1 Enregistrement d'un dispositif

Lorsqu'un objet est créé, un dispositif lui est automatiquement associé et une **clé API unique** est générée. Cette clé est intégrée dans un lien d'envoi de données fourni à l'utilisateur.

### 6.2 Envoi des données

Le dispositif envoie ses données périodiquement via une requête HTTP POST vers le lien fourni par Yowfencer.

**Format d'envoi pour un paramètre numérique :**
```json
POST https://api.geofence.io/measures/obj_123?apiKey=abc-xyz
{
  "parametreId": "param_456",
  "valeur": 23.5,
  "timestamp": "2026-05-25T14:32:00Z"
}
```

**Format d'envoi pour un paramètre géospatial :**
```json
POST https://api.geofence.io/measures/obj_123?apiKey=abc-xyz
{
  "parametreId": "param_789",
  "valeur": { "lat": 3.8634, "lng": 11.5165 },
  "timestamp": "2026-05-25T14:32:00Z"
}
```

**Format d'envoi pour un paramètre chaîne :**
```json
POST https://api.geofence.io/measures/obj_123?apiKey=abc-xyz
{
  "parametreId": "param_321",
  "valeur": "EN_PANNE",
  "timestamp": "2026-05-25T14:32:00Z"
}
```

### 6.3 Fréquence d'envoi

La fréquence d'envoi est définie par l'utilisateur selon la criticité du paramètre :
- **Paramètre critique** (ex : position d'un véhicule) : toutes les 5 à 10 secondes
- **Paramètre moins critique** (ex : température ambiante) : toutes les heures

---

## 7. Le système d'alertes et de notifications

### 7.1 Déclenchement d'une alerte

À chaque mesure reçue, Yowfencer vérifie automatiquement si la valeur viole une règle d'alerte définie par l'utilisateur. Si c'est le cas, une alerte est créée avec :
- Le message descriptif de la violation
- La valeur qui a déclenché l'alerte
- L'horodatage exact

### 7.2 Envoi des notifications

Le canal de notification dépend du type de compte :

#### Pour un Particulier
La notification est envoyée directement par **email** à l'adresse du particulier.
De : alerts@geofence.io
À : utilisateur@email.com
Objet : [Yowfencer] Alerte — Ma Plante Bureau
Corps : La température de votre objet "Ma Plante Bureau" est descendue
à 12°C, en dessous du seuil minimum de 15°C.
Date : 25/05/2026 à 14h32

#### Pour une Plateforme
La notification est envoyée via **webhook** à l'URL configurée par l'admin de l'plateforme. Yowfencer envoie une requête HTTP POST avec les détails de l'alerte.

```json
POST https://api.fleetmanager.com/webhooks/geofence
{
  "alerteId": "alert_abc123",
  "objetId": "obj_camion03",
  "identifiantUtilisateur": "usr_789456",
  "parametre": "Niveau de carburant",
  "message": "Niveau de carburant en dessous du seuil : 18%",
  "valeurDeclenchante": 18,
  "declencheAt": "2026-05-25T14:32:00Z"
}
```

C'est ensuite la plateforme de l'plateforme qui se charge d'identifier l'utilisateur concerné grâce à `identifiantUtilisateur` et de lui envoyer la notification dans son propre système.

### 7.3 Gestion des échecs de webhook

Si la plateforme de l'plateforme ne répond pas ou retourne une erreur, Yowfencer effectue **2 nouvelles tentatives**. Si les 2 tentatives échouent, Yowfencer envoie un **email d'alerte à l'admin de l'plateforme** pour l'informer que son webhook ne fonctionne pas.
De : alerts@geofence.io
À : admin@fleetmanager.com
Objet : [Yowfencer] Échec de livraison webhook
Corps : Votre webhook n'a pas répondu après 3 tentatives.
Alerte concernée : Niveau de carburant — Camion 03
Veuillez vérifier la configuration de votre webhook.

---

## 8. L'authentification

Yowfencer utilise deux mécanismes d'authentification selon le type d'acteur.

### 8.1 JWT (JSON Web Token) — pour les humains

Utilisé par le SuperAdmin, l'Admin Plateforme et le Particulier. Ces acteurs se connectent avec un identifiant et un mot de passe via un formulaire de connexion. Yowfencer retourne un token JWT à inclure dans chaque requête suivante.

### 8.2 Clé API — pour les systèmes

Utilisé par les plateformes (plateformes) et les dispositifs (capteurs). Une clé API est une chaîne de caractères unique générée par Yowfencer et incluse dans chaque requête.

| Acteur | Mécanisme | Scope |
|---|---|---|
| SuperAdmin | JWT | Accès total |
| Admin Plateforme | JWT | Accès à son plateforme uniquement |
| Particulier | JWT | Accès à ses propres objets uniquement |
| Plateforme | Clé API | Accès aux objets de l'plateforme |
| Dispositif | Clé API unique par objet | Envoi de mesures uniquement |

---

## 9. Exemples complets de bout en bout

### Exemple 1 — Particulier surveillant sa plante

**Étape 1 — Inscription**
Le particulier crée un compte sur Yowfencer et choisit l'offre gratuite.

**Étape 2 — Création de l'objet**
Objet créé : "Ma Plante Bureau"

**Étape 3 — Ajout d'un paramètre**
Paramètre : "Température"
Type : Numérique
Unité : °C
Règle : Seuil simple → min : 15°C, max : 25°C
Alerte si inférieur : OUI
Alerte si supérieur : OUI

**Étape 4 — Enregistrement du dispositif**
Yowfencer génère une clé API et un lien d'envoi. Le particulier configure son capteur de température avec ce lien.

**Étape 5 — Envoi des mesures**
Le capteur envoie la température toutes les heures :
08h00 → 20°C ✓
09h00 → 22°C ✓
10h00 → 26°C → ALERTE déclenchée

**Étape 6 — Notification**
Email envoyé à : particulier@email.com
"La température de votre plante a atteint 26°C, dépassant le seuil maximum de 25°C."

---

### Exemple 2 — Plateforme gérant une flotte de véhicules

**Étape 1 — Inscription de l'plateforme**
Le SuperAdmin crée le compte de l'plateforme "FleetManager" et lui attribue l'offre Business.

**Étape 2 — Configuration par l'Admin Plateforme**
Template TypeObjet : "Véhicule"
└── TypeParametre : "Position" (Géospatial)
└── TypeParametre : "Niveau carburant" (Numérique, unité : %)
Webhook configuré : https://api.fleetmanager.com/webhooks/geofence
Clé API plateforme générée : plt_xxxxxxxxxxxxxxxx

**Étape 3 — Création d'une instance par la plateforme**
La plateforme FleetManager appelle l'API Yowfencer :
```json
POST /objects
Authorization: plt_xxxxxxxxxxxxxxxx
{
  "typeObjetId": "type_vehicule",
  "nom": "Camion 03",
  "identifiantUtilisateur": "usr_789456",
  "parametres": [
    {
      "typeParametreId": "type_position",
      "regle": {
        "type": "ZONE",
        "typeZone": "POLYGONE",
        "typeRegle": "INTERDITE_SORTIE",
        "coordonnees": [[3.85, 11.50], [3.87, 11.50], [3.87, 11.52], [3.85, 11.52]]
      }
    },
    {
      "typeParametreId": "type_carburant",
      "regle": {
        "type": "SEUIL_SIMPLE",
        "seuilMin": 20,
        "alerteSiInferieur": true
      }
    }
  ]
}
```

**Étape 4 — Clé API dispositif générée**
Clé : dev_yyyyyyyyyyyyyyyy
Lien d'envoi position : POST https://api.geofence.io/measures/obj_camion03?apiKey=dev_yyyy

**Étape 5 — Envoi des mesures**
Le GPS du camion envoie sa position toutes les 5 secondes et le capteur de carburant envoie le niveau toutes les 30 minutes.

**Étape 6 — Violation détectée**
Position reçue : { "lat": 3.91, "lng": 11.55 } → hors du polygone → ALERTE

**Étape 7 — Webhook déclenché**
```json
POST https://api.fleetmanager.com/webhooks/geofence
{
  "objetId": "obj_camion03",
  "identifiantUtilisateur": "usr_789456",
  "parametre": "Position",
  "message": "Le véhicule Camion 03 a quitté la zone autorisée",
  "valeurDeclenchante": { "lat": 3.91, "lng": 11.55 },
  "declencheAt": "2026-05-25T14:32:00Z"
}
```

**Étape 8 — FleetManager notifie son utilisateur**
FleetManager reçoit le webhook, identifie l'utilisateur "usr_789456" dans sa propre base de données et lui envoie une notification push sur son application mobile.

---

## 10. Architecture technique

### Vue d'ensemble

Yowfencer est conçu pour gérer un volume très important de données en temps réel. Plusieurs centaines de dispositifs peuvent envoyer des mesures simultanément, ce qui nécessite une architecture robuste et scalable.

### Les composants principaux

#### API Gateway
Point d'entrée unique de toutes les requêtes. Il joue le rôle de reverse proxy, de rate limiter (limitation du nombre de requêtes) et route les requêtes vers le bon service interne.

#### Auth Service
Valide chaque requête entrante. Il vérifie les tokens JWT pour les humains et les clés API pour les systèmes et dispositifs.

#### Core Service (Spring Boot)
Gère toute la logique métier : création d'plateformes, de particuliers, de templates, d'instances d'objets, de règles d'alerte, etc. Il interagit avec PostgreSQL pour stocker les données structurées.

#### Ingestion Service (Spring WebFlux)
Reçoit les mesures envoyées par les dispositifs. Il est développé avec Spring WebFlux (programmation réactive non-bloquante) pour gérer des milliers de connexions simultanées sans saturer le serveur.

#### Apache Kafka
Système de messagerie asynchrone qui sert de tampon entre la réception des mesures et leur traitement. Cela permet d'absorber les pics de charge sans perdre de données. Deux topics principaux :
- `mesures-entrantes` : reçoit toutes les mesures validées
- `alertes-generees` : reçoit toutes les alertes à notifier

#### Processing Service
Consomme les mesures depuis Kafka, vérifie les règles d'alerte et publie les alertes détectées dans le topic `alertes-generees`.

#### Notification Service
Consomme les alertes depuis Kafka et envoie les notifications (email ou webhook) avec gestion des tentatives en cas d'échec.

#### PostgreSQL
Base de données principale pour toutes les données structurées et transactionnelles : comptes, plateformes, templates, instances, règles, alertes, notifications.

#### ElasticSearch
Base de données dédiée au stockage et à la recherche dans l'historique des mesures. Les mesures sont indexées par plateforme et par date pour des requêtes analytiques rapides. PostgreSQL n'est pas utilisé pour les mesures car leur volume serait trop important.

### Flux de données simplifié
Dispositif
│
▼
API Gateway → Auth Service (validation clé API)
│
▼
Ingestion Service (Spring WebFlux)
│
▼
Kafka [mesures-entrantes]
│
▼
Processing Service
├──→ ElasticSearch (stockage historique)
├──→ PostgreSQL (mise à jour dernière valeur)
└──→ Kafka [alertes-generees] (si violation)
│
▼
Notification Service
├──→ Email (Particulier)
└──→ Webhook (Plateforme)
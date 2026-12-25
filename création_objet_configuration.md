# Workflow : Création d'un objet et configuration des paramètres

## Table des matières

1. [Vue d'ensemble du workflow](#1-vue-densemble-du-workflow)
2. [Étape 1 — Création de l'objet](#2-étape-1--création-de-lobjet)
3. [Étape 2 — Choix du type de paramètre](#3-étape-2--choix-du-type-de-paramètre)
4. [Étape 3A — Configuration d'un paramètre Numérique](#4-étape-3a--configuration-dun-paramètre-numérique)
5. [Étape 3B — Configuration d'un paramètre Géospatial](#5-étape-3b--configuration-dun-paramètre-géospatial)
6. [Étape 3C — Configuration d'un paramètre Chaîne](#6-étape-3c--configuration-dun-paramètre-chaîne)
7. [Étape 4 — Association du dispositif](#7-étape-4--association-du-dispositif)
8. [Étape 5 — Récapitulatif et confirmation](#8-étape-5--récapitulatif-et-confirmation)
9. [Différences selon le type de compte](#9-différences-selon-le-type-de-compte)
10. [Règles de validation globales](#10-règles-de-validation-globales)

---

## 1. Vue d'ensemble du workflow

La création d'un objet et la configuration de ses paramètres se déroulent en plusieurs étapes séquentielles. L'utilisateur ne peut pas passer à l'étape suivante sans avoir complété et validé l'étape courante.
markdown

# Workflow : Création d'un objet et configuration des paramètres

## Table des matières

1. [Vue d'ensemble du workflow](#1-vue-densemble-du-workflow)
2. [Étape 1 — Création de l'objet](#2-étape-1--création-de-lobjet)
3. [Étape 2 — Choix du type de paramètre](#3-étape-2--choix-du-type-de-paramètre)
4. [Étape 3A — Configuration d'un paramètre Numérique](#4-étape-3a--configuration-dun-paramètre-numérique)
5. [Étape 3B — Configuration d'un paramètre Géospatial](#5-étape-3b--configuration-dun-paramètre-géospatial)
6. [Étape 3C — Configuration d'un paramètre Chaîne](#6-étape-3c--configuration-dun-paramètre-chaîne)
7. [Étape 4 — Association du dispositif](#7-étape-4--association-du-dispositif)
8. [Étape 5 — Récapitulatif et confirmation](#8-étape-5--récapitulatif-et-confirmation)
9. [Différences selon le type de compte](#9-différences-selon-le-type-de-compte)
10. [Règles de validation globales](#10-règles-de-validation-globales)

---

## 1. Vue d'ensemble du workflow

La création d'un objet et la configuration de ses paramètres se déroulent en plusieurs étapes séquentielles. L'utilisateur ne peut pas passer à l'étape suivante sans avoir complété et validé l'étape courante.

DÉBUT
│
▼
[Étape 1] Créer l'objet
│ Nom + Description
│ (+ Choix du template si Organisation)
│
▼
[Étape 2] Ajouter un paramètre
│ Nom du paramètre
│ Choix du type : Numérique / Géospatial / Chaîne
│
├──────────────────────────────────────────────────────┐
▼                        ▼                             ▼
[Étape 3A]           [Étape 3B]                    [Étape 3C]
Paramètre            Paramètre                     Paramètre
Numérique            Géospatial                    Chaîne
│                        │                             │
└──────────────────────────────────────────────────────┘
│
▼
[Étape 4] Association du dispositif
│ Génération de la clé API
│ Récupération du lien d'envoi
│
▼
[Étape 5] Récapitulatif et confirmation
│
▼
FIN → Objet actif et en attente de mesures


À tout moment, l'utilisateur peut :
- Revenir à l'étape précédente sans perdre ses données
- Sauvegarder un brouillon et reprendre plus tard
- Ajouter plusieurs paramètres à un même objet en répétant les étapes 2 et 3

---

## 2. Étape 1 — Création de l'objet

### 2.1 Accès au formulaire

L'utilisateur clique sur le bouton **"Créer un objet"** depuis :
- La page "Mes objets"
- Le tableau de bord (raccourci)

Si la limite d'objets de son abonnement est atteinte, le bouton est désactivé et un message explicatif s'affiche :
> "Vous avez atteint la limite de X objets de votre abonnement. Passez à l'offre supérieure pour en créer davantage."

---

### 2.2 Formulaire de création — Cas Particulier

Le particulier remplit un formulaire libre :

**Champ 1 — Nom de l'objet** *(obligatoire)*
- Type : champ texte
- Contraintes : 3 à 100 caractères, ne peut pas être vide
- Placeholder : "Ex : Ma Plante Bureau, Mon Scooter, Capteur Garage..."
- Validation en temps réel : message d'erreur si trop court ou trop long

**Champ 2 — Description** *(optionnel)*
- Type : textarea
- Contraintes : 0 à 500 caractères
- Placeholder : "Décrivez brièvement l'objet que vous souhaitez surveiller..."

**Bouton "Créer l'objet"**
- Actif uniquement si le champ Nom est valide
- Au clic : requête `POST /objects` envoyée au backend
- Pendant la requête : bouton en état de chargement (spinner), champs désactivés
- En cas de succès : redirection automatique vers la page de détail de l'objet créé, à l'onglet "Paramètres"
- En cas d'erreur réseau : message d'erreur avec bouton "Réessayer"

---

### 2.3 Formulaire de création — Cas Utilisateur Organisation

La plateforme de l'organisation appelle l'API avec les informations suivantes :

**Champ 1 — Identifiant utilisateur** *(obligatoire)*
- Identifiant opaque de l'utilisateur dans le système de l'organisation
- Exemple : `usr_789456`

**Champ 2 — Type d'objet** *(obligatoire)*
- Dropdown listant uniquement les templates définis par l'admin organisation
- Exemple : "Véhicule", "Machine", "Conteneur"
- La sélection d'un template détermine automatiquement les types de paramètres disponibles à l'étape suivante

**Champ 3 — Nom de l'objet** *(obligatoire)*
- Type : champ texte
- Exemple : "Camion 03", "Machine Ligne A"

**Bouton "Créer l'objet"**
- Même comportement que pour le particulier

---

### 2.4 Ce qui se passe côté système à la création

Lors de la validation du formulaire, le système :

1. Vérifie que la limite d'objets de l'abonnement n'est pas dépassée
2. Crée l'entrée `Objet` en base de données avec un UUID unique
3. Crée automatiquement un `Dispositif` associé à cet objet
4. Génère une clé API unique pour ce dispositif
5. Retourne l'objet créé avec son ID et les informations du dispositif

---

## 3. Étape 2 — Choix du type de paramètre

### 3.1 Accès

Après la création de l'objet, l'utilisateur est automatiquement redirigé vers l'onglet **"Paramètres"** de la page de détail de l'objet.

Un message d'invitation s'affiche si aucun paramètre n'existe encore :
> "Cet objet n'a pas encore de paramètres. Ajoutez un paramètre pour commencer la surveillance."

L'utilisateur clique sur **"Ajouter un paramètre"**.

Si la limite de paramètres par objet de son abonnement est atteinte, le bouton est désactivé :
> "Vous avez atteint la limite de X paramètres par objet de votre abonnement."

---

### 3.2 Formulaire — Informations générales du paramètre

**Champ 1 — Nom du paramètre** *(obligatoire)*
- Type : champ texte
- Contraintes : 2 à 100 caractères
- Placeholder : "Ex : Température, Position, Niveau carburant, État moteur..."

**Champ 2 — Type de paramètre** *(obligatoire)*
- Type : sélecteur visuel avec 3 options (cards cliquables, pas un simple dropdown)

| Option | Icône | Description courte |
|---|---|---|
| **Numérique** | 📊 | Valeurs numériques avec seuils min/max |
| **Géospatial** | 🗺️ | Position GPS avec zones et trajets |
| **Chaîne** | 🔤 | Textes prédéfinis avec alertes ciblées |

- Pour les utilisateurs d'une organisation : seuls les types correspondant au template sont disponibles
- La sélection du type déverrouille la section de configuration suivante

**Champ 3 — Unité** *(obligatoire uniquement pour le type Numérique)*
- Apparaît dynamiquement si le type Numérique est sélectionné
- Type : champ texte libre
- Exemples : °C, %, km/h, bar, L, V, A, rpm...
- Placeholder : "Entrez l'unité de mesure..."

---

### 3.3 Cas Particulier vs Organisation

**Particulier :**
- Choisit librement le type et le nom du paramètre
- Les 3 types sont toujours disponibles

**Organisation (via API) :**
- Le type du paramètre est imposé par le `TypeParametreTemplate` du template choisi
- Le nom du paramètre peut être personnalisé ou hérité du template

---

## 4. Étape 3A — Configuration d'un paramètre Numérique

Cette étape est affichée lorsque l'utilisateur a sélectionné le type **Numérique**.

### 4.1 Choix du type de règle d'alerte

L'utilisateur doit choisir **un et un seul** type de règle parmi trois options présentées sous forme de cards :

| Option | Description |
|---|---|
| **Seuil Simple** | Définir un intervalle fixe valable en permanence |
| **Seuil Dynamique** | Définir des intervalles différents selon l'heure |
| **Tendance** | Détecter une variation anormale sur une durée |

Le choix du type de règle est exclusif : sélectionner l'un désactive les deux autres.

---

### 4.2 Configuration — Seuil Simple

**Principe :** L'utilisateur définit un intervalle `[min, max]` valable à tout moment. Yeofencer alerte si la valeur reçue sort de cet intervalle.

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  SEUIL SIMPLE                                               │
│                                                             │
│  Seuil minimum                                              │
│  ┌──────────────┐  [toggle] Alerte si valeur inférieure     │
│  │     15       │                                           │
│  └──────────────┘                                           │
│                                                             │
│  Seuil maximum                                              │
│  ┌──────────────┐  [toggle] Alerte si valeur supérieure     │
│  │     25       │                                           │
│  └──────────────┘                                           │
│                                                             │
│  Aperçu : Alerte si valeur < 15°C ou > 25°C                │
└─────────────────────────────────────────────────────────────┘


**Champ 1 — Seuil minimum** *(optionnel)*
- Type : champ numérique décimal
- Contrainte : doit être strictement inférieur au seuil maximum si les deux sont renseignés
- Toggle associé : "Activer l'alerte si la valeur est inférieure à ce seuil"
- Si le toggle est désactivé, le champ est grisé mais conserve sa valeur

**Champ 2 — Seuil maximum** *(optionnel)*
- Type : champ numérique décimal
- Contrainte : doit être strictement supérieur au seuil minimum si les deux sont renseignés
- Toggle associé : "Activer l'alerte si la valeur est supérieure à ce seuil"

**Règle de validation :**
- Au moins un des deux toggles doit être activé
- Si les deux seuils sont renseignés, min doit être < max
- Un aperçu textuel se met à jour en temps réel selon les valeurs saisies

**Exemples d'aperçu :**
- Seuil min 15°C activé, max 25°C activé → "Alerte si température < 15°C ou > 25°C"
- Seuil min activé uniquement → "Alerte si température < 15°C"
- Seuil max activé uniquement → "Alerte si température > 25°C"

---

### 4.3 Configuration — Seuil Dynamique

**Principe :** L'utilisateur définit plusieurs plages horaires, chacune ayant son propre intervalle `[min, max]`. La règle active à un instant T est celle dont la plage horaire correspond à l'heure actuelle.

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  SEUIL DYNAMIQUE                                            │
│                                                             │
│  Frise horaire 24h                                          │
│  ├──[Plage 1: 06h-18h]──┤──[Plage 2: 18h-06h]──┤          │
│  0h                    12h                     24h          │
│                                                             │
│  ┌─ Plage 1 ───────────────────────────────────────────┐   │
│  │  De 06:00  À 18:00                                  │   │
│  │  Seuil min : 20°C  [toggle alerte si inférieur ON]  │   │
│  │  Seuil max : 35°C  [toggle alerte si supérieur ON]  │   │
│  │  [Modifier] [Supprimer]                             │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─ Plage 2 ───────────────────────────────────────────┐   │
│  │  De 18:00  À 06:00                                  │   │
│  │  Seuil min : 10°C  [toggle alerte si inférieur ON]  │   │
│  │  Seuil max : 20°C  [toggle alerte si supérieur ON]  │   │
│  │  [Modifier] [Supprimer]                             │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [+ Ajouter une plage horaire]                             │
└─────────────────────────────────────────────────────────────┘


**Formulaire d'ajout / modification d'une plage :**

**Champ 1 — Heure de début** *(obligatoire)*
- Type : time picker (HH:MM)
- Exemple : 06:00

**Champ 2 — Heure de fin** *(obligatoire)*
- Type : time picker (HH:MM)
- Exemple : 18:00
- Note : une plage peut chevaucher minuit (ex: 22:00 → 06:00)

**Champ 3 — Seuil minimum** *(optionnel)*
- Type : champ numérique décimal
- Toggle : "Activer l'alerte si inférieur"

**Champ 4 — Seuil maximum** *(optionnel)*
- Type : champ numérique décimal
- Toggle : "Activer l'alerte si supérieur"

**Règles de validation des plages :**
- Une plage doit avoir au moins un seuil avec une alerte activée
- Les plages ne peuvent pas se chevaucher
- La frise horaire 24h se met à jour visuellement à chaque ajout de plage
- Les heures non couvertes par une plage sont affichées en gris sur la frise (aucune alerte active pendant ces périodes)
- Il faut au minimum une plage pour pouvoir sauvegarder

**Comportement de la frise horaire :**
- Chaque plage est représentée par un bloc coloré
- Survol d'un bloc : tooltip affichant les seuils configurés
- Clic sur un bloc : ouvre le formulaire de modification de cette plage
- Les zones non couvertes sont visibles en gris clair

---

### 4.4 Configuration — Tendance

**Principe :** L'utilisateur définit une variation anormale à détecter. Yeofencer analyse les mesures reçues sur une fenêtre de temps glissante et alerte si la variation dépasse le pourcentage défini.

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  TENDANCE                                                   │
│                                                             │
│  Type de tendance                                           │
│  ○ BAISSE     Alerte si la valeur descend trop vite         │
│  ● HAUSSE     Alerte si la valeur monte trop vite           │
│  ○ VARIATION  Alerte si la valeur change trop vite          │
│               (hausse ou baisse)                            │
│                                                             │
│  Variation déclenchante                                     │
│  ┌──────────────┐                                           │
│  │     15       │  %                                        │
│  └──────────────┘                                           │
│                                                             │
│  Sur une durée de                                           │
│  ┌──────────────┐                                           │
│  │     10       │  minutes                                  │
│  └──────────────┘                                           │
│                                                             │
│  Aperçu : Alerte si la valeur monte de plus de 15%         │
│           en moins de 10 minutes                            │
└─────────────────────────────────────────────────────────────┘


**Champ 1 — Type de tendance** *(obligatoire)*
- Type : radio buttons
- Options :
  - **BAISSE** : alerte si la valeur diminue de X% en Y minutes
  - **HAUSSE** : alerte si la valeur augmente de X% en Y minutes
  - **VARIATION** : alerte si la valeur varie (dans n'importe quel sens) de X% en Y minutes

**Champ 2 — Pourcentage de variation** *(obligatoire)*
- Type : champ numérique décimal
- Contrainte : valeur strictement positive, entre 0.1 et 100
- Unité affichée : %
- Placeholder : "Ex : 15"

**Champ 3 — Durée en minutes** *(obligatoire)*
- Type : champ numérique entier
- Contrainte : valeur strictement positive, minimum 1 minute
- Unité affichée : minutes
- Placeholder : "Ex : 10"

**Aperçu textuel mis à jour en temps réel :**
- BAISSE, 15%, 10min → "Alerte si la valeur baisse de plus de 15% en moins de 10 minutes"
- HAUSSE, 20%, 5min → "Alerte si la valeur monte de plus de 20% en moins de 5 minutes"
- VARIATION, 10%, 30min → "Alerte si la valeur varie de plus de 10% en moins de 30 minutes"

**Règles de validation :**
- Le type de tendance doit être sélectionné
- Le pourcentage doit être > 0
- La durée doit être > 0

---

### 4.5 Bouton de sauvegarde du paramètre Numérique

Après configuration de la règle, un bouton **"Enregistrer le paramètre"** apparaît.

- Il est actif uniquement si toutes les validations sont passées
- Au clic : requête `POST /objects/{id}/parameters` envoyée
- En cas de succès : le paramètre apparaît dans la liste des paramètres de l'objet
- L'utilisateur peut immédiatement ajouter un autre paramètre ou passer à l'étape 4

---

## 5. Étape 3B — Configuration d'un paramètre Géospatial

Cette étape est affichée lorsque l'utilisateur a sélectionné le type **Géospatial**.

Le paramètre géospatial est le plus riche en configuration. Il se divise en deux sections indépendantes et optionnelles, mais au moins une des deux doit être configurée.

### 5.1 Vue d'ensemble de la section géospatiale

┌─────────────────────────────────────────────────────────────┐
│  PARAMÈTRE GÉOSPATIAL                                       │
│                                                             │
│  Section A — Zone géographique          [toggle ON/OFF]     │
│  Définir une zone d'alerte                                  │
│                                                             │
│  Section B — Trajet prédéfini           [toggle ON/OFF]     │
│  Définir un itinéraire attendu                              │
│                                                             │
│  ⚠ Au moins une section doit être activée                  │
└─────────────────────────────────────────────────────────────┘


---

### 5.2 Section A — Zone géographique

**Principe :** L'utilisateur dessine une zone sur la carte. Yeofencer alerte si l'objet entre dans cette zone (zone interdite d'entrée) ou s'il en sort (zone interdite de sortie).

#### 5.2.1 Choix du type de zone

Deux options sous forme de cards :

**Option 1 — Cercle**
- Icône : cercle
- Description : "Définissez un point central et un rayon"
- Stockage PostGIS : `Geometry(Point, 4326)` + rayon en mètres

**Option 2 — Polygone**
- Icône : polygone irrégulier
- Description : "Dessinez une zone délimitée par des points"
- Stockage PostGIS : `Geometry(Polygon, 4326)`

---

#### 5.2.2 Configuration d'une zone Cercle

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  ZONE — CERCLE                                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │                    [CARTE]                          │   │
│  │                                                     │   │
│  │    Cliquez sur la carte pour placer le centre       │   │
│  │    du cercle, puis ajustez le rayon.                │   │
│  │                                                     │   │
│  │         ●─────────── rayon ───────────┤             │   │
│  │       centre                                        │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Centre défini : 3.8634° N, 11.5165° E                     │
│                                                             │
│  Rayon                                                      │
│  ┌──────────────┐                                           │
│  │    50000     │  mètres   (= 50 km)                      │
│  └──────────────┘                                           │
│  [────────────────────●──────] curseur de rayon            │
│  100m          10km        100km                            │
│                                                             │
│  Type de restriction                                        │
│  ● Interdite de sortie   L'objet ne doit pas quitter        │
│                          cette zone                         │
│  ○ Interdite d'entrée    L'objet ne doit pas entrer         │
│                          dans cette zone                    │
│                                                             │
│  Aperçu : Alerte si l'objet sort d'un cercle de            │
│           50km autour de 3.8634° N, 11.5165° E             │
└─────────────────────────────────────────────────────────────┘


**Interaction avec la carte :**
1. L'utilisateur clique sur la carte pour placer le centre
2. Un marqueur apparaît à l'endroit cliqué
3. Un cercle semi-transparent s'affiche autour du centre
4. L'utilisateur peut ajuster le rayon via :
   - Le curseur (slider) sous la carte
   - Le champ numérique direct
   - En faisant glisser le bord du cercle sur la carte
5. Les coordonnées du centre s'affichent automatiquement sous la carte
6. L'utilisateur peut repositionner le centre en cliquant ailleurs ou en déplaçant le marqueur

**Champ Rayon :**
- Type : champ numérique entier + slider
- Unité : mètres
- Contrainte : minimum 10 mètres, maximum 500 000 mètres (500 km)
- Le cercle sur la carte se redimensionne en temps réel

**Type de restriction :**
- Radio buttons : Interdite de sortie / Interdite d'entrée

**Données envoyées au backend :**
```json
{
  "type": "ZONE",
  "typeZone": "CERCLE",
  "centre": {
    "type": "Point",
    "coordinates": [11.5165, 3.8634]
  },
  "rayonMetres": 50000,
  "typeRegle": "INTERDITE_SORTIE"
}
```

---

#### 5.2.3 Configuration d'une zone Polygone

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  ZONE — POLYGONE                                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │                    [CARTE]                          │   │
│  │                                                     │   │
│  │    Cliquez pour ajouter des points.                 │   │
│  │    Double-cliquez pour fermer le polygone.          │   │
│  │                                                     │   │
│  │        ●────────●                                   │   │
│  │       /          \                                  │   │
│  │      ●            ●                                 │   │
│  │       \          /                                  │   │
│  │        ●────────●                                   │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Points définis : 6 points                                  │
│  [Effacer et recommencer]                                   │
│                                                             │
│  Type de restriction                                        │
│  ● Interdite de sortie                                      │
│  ○ Interdite d'entrée                                       │
│                                                             │
│  Aperçu : Alerte si l'objet sort du polygone défini        │
└─────────────────────────────────────────────────────────────┘


**Interaction avec la carte :**
1. L'utilisateur clique une première fois sur la carte : premier point posé, marqué d'un cercle
2. Chaque clic suivant ajoute un nouveau point et trace une ligne vers le point précédent
3. Un polygone semi-transparent se forme progressivement
4. Double-clic sur le dernier point ou clic sur le premier point : ferme le polygone
5. Une fois fermé, chaque point reste déplaçable par drag & drop
6. Bouton "Effacer et recommencer" : supprime tous les points et repart de zéro

**Règles de validation du polygone :**
- Minimum 3 points pour former un polygone valide
- Le polygone ne doit pas s'auto-intersecter (les côtés ne se croisent pas)
- Si le polygone est invalide, un message d'erreur s'affiche en rouge sur la carte

**Données envoyées au backend :**
```json
{
  "type": "ZONE",
  "typeZone": "POLYGONE",
  "geometrie": {
    "type": "Polygon",
    "coordinates": [[
      [11.50, 3.85],
      [11.52, 3.85],
      [11.52, 3.87],
      [11.50, 3.87],
      [11.50, 3.85]
    ]]
  },
  "typeRegle": "INTERDITE_SORTIE"
}
```

Note : le premier et le dernier point sont identiques en GeoJSON pour fermer le polygone.

---

### 5.3 Section B — Trajet prédéfini

**Principe :** L'utilisateur définit un itinéraire sous forme de points ordonnés. L'objet doit passer à proximité de chacun de ces points dans l'ordre. Si un point est raté, une alerte est immédiatement déclenchée. Le dernier point est la destination et permet de calculer l'ETA à la demande.

**Stockage PostGIS :** `Geometry(LineString, 4326)` — les points sont ordonnés dans la LineString.

**Interface :**

┌─────────────────────────────────────────────────────────────┐
│  TRAJET PRÉDÉFINI                                           │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │                    [CARTE]                          │   │
│  │                                                     │   │
│  │    Cliquez pour ajouter des points de passage       │   │
│  │    dans l'ordre du trajet.                          │   │
│  │                                                     │   │
│  │    [1]─────────[2]─────────[3]─────────[4]★        │   │
│  │  Départ      Point A     Point B    Destination     │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Points de passage (glisser-déposer pour réordonner)       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ≡  1  Départ        3.8634° N, 11.5165° E  [🗑]     │  │
│  │ ≡  2  Point A       3.8712° N, 11.5234° E  [🗑]     │  │
│  │ ≡  3  Point B       3.8801° N, 11.5312° E  [🗑]     │  │
│  │ ≡  4  Destination ★ 3.8950° N, 11.5489° E  [🗑]     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Tolérance de proximité                                     │
│  ┌──────────────┐                                           │
│  │     150      │  mètres                                   │
│  └──────────────┘                                           │
│  L'objet doit passer à moins de 150m de chaque point       │
│                                                             │
│  Nom du trajet                                              │
│  ┌──────────────────────────────────┐                       │
│  │  Trajet Yaoundé - Douala         │                       │
│  └──────────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────┘


**Interaction avec la carte :**
1. L'utilisateur clique sur la carte : premier point ajouté (marqué "1", libellé "Départ")
2. Chaque clic suivant ajoute un point numéroté et trace une ligne depuis le point précédent
3. Le dernier point ajouté est automatiquement marqué "Destination" avec une icône étoile ★
4. Lorsqu'un nouveau point est ajouté, l'ancien "Destination" redevient un point normal
5. Les points sont déplaçables par drag & drop sur la carte ET dans la liste

**Liste des points (panneau latéral) :**
- Chaque point est représenté par une ligne avec : icône de tri (≡), numéro d'ordre, nom éditable, coordonnées, bouton supprimer
- Drag & drop pour réordonner : la carte se met à jour en temps réel
- Le dernier point de la liste est toujours la Destination (★)
- Cliquer sur une ligne de la liste : zoom sur ce point sur la carte

**Champ Tolérance de proximité :**
- Type : champ numérique entier
- Unité : mètres
- Contrainte : minimum 10 mètres
- Valeur par défaut suggérée : 100 mètres
- Description : "L'objet doit passer à moins de X mètres de chaque point pour le valider"
- Un cercle de tolérance semi-transparent s'affiche autour de chaque point sur la carte

**Champ Nom du trajet :**
- Type : champ texte
- Contrainte : 2 à 100 caractères
- Exemple : "Trajet Yaoundé - Douala", "Route livraison matin"

**Règles de validation :**
- Minimum 2 points (départ + destination)
- La tolérance doit être > 0
- Le nom du trajet est obligatoire

**Données envoyées au backend :**
```json
{
  "type": "TRAJET",
  "nom": "Trajet Yaoundé - Douala",
  "geometrie": {
    "type": "LineString",
    "coordinates": [
      [11.5165, 3.8634],
      [11.5234, 3.8712],
      [11.5312, 3.8801],
      [11.5489, 3.8950]
    ]
  },
  "toleranceMetres": 150
}
```

---

### 5.4 Bouton de sauvegarde du paramètre Géospatial

- Actif si au moins une des deux sections (Zone ou Trajet) est configurée et valide
- Si les deux sections sont configurées, les deux règles sont actives simultanément
- Au clic : requête `POST /objects/{id}/parameters` avec toutes les configurations géospatiales
- En cas de succès : le paramètre apparaît dans la liste avec une mini-carte de prévisualisation

---

## 6. Étape 3C — Configuration d'un paramètre Chaîne

Cette étape est affichée lorsque l'utilisateur a sélectionné le type **Chaîne de caractères**.

### 6.1 Principe

L'utilisateur définit la liste complète des valeurs que ce paramètre peut recevoir, puis indique lesquelles doivent déclencher une alerte.

### 6.2 Interface

┌─────────────────────────────────────────────────────────────┐
│  PARAMÈTRE CHAÎNE DE CARACTÈRES                             │
│                                                             │
│  Ajouter une valeur possible                                │
│  ┌────────────────────────────────────────┐  [+ Ajouter]   │
│  │  Ex : EN_MARCHE, EN_PANNE, SURCHAUFFE  │               │
│  └────────────────────────────────────────┘               │
│                                                             │
│  Valeurs configurées                                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                            Déclenche   Couleur       │  │
│  │  Valeur          Statut    une alerte  affichage     │  │
│  │  ─────────────────────────────────────────────────── │  │
│  │  EN_MARCHE       Normal    [OFF] ○     🟢 Vert       │  │
│  │  EN_PAUSE        Normal    [OFF] ○     🟡 Jaune      │  │
│  │  MAINTENANCE     Normal    [OFF] ○     🔵 Bleu       │  │
│  │  EN_PANNE        Alerte    [ON]  ●     🔴 Rouge      │  │
│  │  SURCHAUFFE      Alerte    [ON]  ●     🔴 Rouge      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Aperçu :                                                   │
│  ✓ Valeurs normales (pas d'alerte) : EN_MARCHE, EN_PAUSE,  │
│    MAINTENANCE                                              │
│  ✗ Valeurs déclenchant une alerte : EN_PANNE, SURCHAUFFE   │
└─────────────────────────────────────────────────────────────┘


### 6.3 Ajout d'une valeur

**Champ "Ajouter une valeur" :**
- Type : champ texte
- Contraintes :
  - 1 à 100 caractères
  - Pas de doublons (insensible à la casse : "en_panne" et "EN_PANNE" sont considérés identiques)
  - Caractères autorisés : lettres, chiffres, underscore, tiret, espace
- Placeholder : "Ex : EN_MARCHE, EN_PANNE, PORTE_OUVERTE..."

**Bouton "+ Ajouter" :**
- Actif uniquement si le champ est valide et non dupliqué
- Au clic : la valeur est ajoutée à la liste avec le toggle "Déclenche une alerte" désactivé par défaut
- Le champ se vide automatiquement pour permettre l'ajout de la valeur suivante
- Raccourci clavier : touche Entrée

### 6.4 Configuration de chaque valeur

Pour chaque valeur dans la liste :

**Toggle "Déclenche une alerte" :**
- Désactivé (OFF) par défaut : la valeur est considérée normale
- Activé (ON) : la réception de cette valeur déclenche une alerte et une notification

**Couleur d'affichage :**
- Sélecteur de couleur pour choisir comment cette valeur sera affichée dans les visualisations
- Couleurs suggérées automatiquement :
  - Si le toggle est OFF → couleurs neutres (vert, bleu, jaune, gris)
  - Si le toggle est ON → rouge automatiquement suggéré, mais modifiable

**Bouton Supprimer :**
- Supprime la valeur de la liste avec confirmation inline

### 6.5 Règles de validation

- Minimum 1 valeur dans la liste
- Au moins 1 valeur doit être configurée (avec ou sans alerte)
- Il n'est pas obligatoire qu'une valeur déclenche une alerte (monitoring sans alerte possible)
- Les valeurs doivent être uniques (insensible à la casse)

### 6.6 Données envoyées au backend

```json
{
  "type": "CHAINE",
  "valeursPossibles": [
    { "valeur": "EN_MARCHE",   "declencheAlerte": false },
    { "valeur": "EN_PAUSE",    "declencheAlerte": false },
    { "valeur": "MAINTENANCE", "declencheAlerte": false },
    { "valeur": "EN_PANNE",    "declencheAlerte": true  },
    { "valeur": "SURCHAUFFE",  "declencheAlerte": true  }
  ]
}
```

### 6.7 Bouton de sauvegarde du paramètre Chaîne

- Actif si au moins une valeur est dans la liste
- Même comportement que pour les autres types

---

## 7. Étape 4 — Association du dispositif

### 7.1 Déclenchement automatique

Cette étape est accessible depuis l'onglet **"Dispositif"** de la page de détail de l'objet. Elle est disponible dès que l'objet est créé (pas besoin d'attendre la configuration des paramètres).

### 7.2 Interface

┌─────────────────────────────────────────────────────────────┐ │ DISPOSITIF ASSOCIÉ │ │ │ │ Statut : ⚫ En attente (aucune mesure reçue) │ │ │ │ Clé API du dispositif │ │ ┌────────────────────────────────────────────────────┐ │ │ │ dev_•••••••••••••••••••••••••••••••• [👁 Révéler]│ │ │ └────────────────────────────────────────────────────┘ │ │ [📋 Copier la clé] │ │ │ │ Lien d'envoi des mesures │ │ ┌────────────────────────────────────────────────────┐ │ │ │ POST https://api.geofence.io/measures/obj_abc │ │ │ │ ?apiKey=dev_xxxxxxxxxxxxxxxx │ │ │ └────────────────────────────────────────────────────┘ │ │ [📋 Copier le lien] │ │ │ │ Exemple d'intégration │ │ [curl] [JavaScript] [Python] [Java] │ │ │ │ ┌────────────────────────────────────────────────────┐ │ │ │ curl -X POST \ │ │ │ │ "https://api.geofence.io/measures/obj_abc\ │ │ │ │ ?apiKey=dev_xxxxxxxxxxxxxxxx" \ │ │ │ │ -H "Content-Type: application/json" \ │ │ │ │ -d '{"parametreId":"param_123","valeur":23.5}' │ │ │ └────────────────────────────────────────────────────┘ │ │ │ │ ───────────────────────────────────────────────────── │ │ ⚠ Zone de danger │ │ [🔄 Régénérer la clé API] │ │ Cette action invalidera l'ancienne clé immédiatement. │ └─────────────────────────────────────────────────────────────┘


### 7.3 Clé API et lien d'envoi

**Comportement de la clé API :**
- Générée automatiquement à la création de l'objet
- Affichée masquée par défaut (caractères remplacés par des points)
- Bouton "Révéler" : affiche la clé en clair pendant 30 secondes puis la remasque automatiquement
- Bouton "Copier" : copie dans le presse-papier avec confirmation visuelle ("Copié !")

**Lien d'envoi :**
- Contient l'URL complète de l'API + la clé API en paramètre
- Toujours visible (pas de masquage)
- Bouton "Copier" disponible

### 7.4 Exemples d'intégration

Onglets switchables affichant des snippets de code prêts à l'emploi pour envoyer une mesure :

**curl :**
```bash
curl -X POST \
  "https://api.geofence.io/measures/obj_abc?apiKey=dev_xxx" \
  -H "Content-Type: application/json" \
  -d '{"parametreId":"param_123","valeur":23.5}'
```

**JavaScript :**
```javascript
await fetch(
  "https://api.geofence.io/measures/obj_abc?apiKey=dev_xxx",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ parametreId: "param_123", valeur: 23.5 })
  }
);
```

**Python :**
```python
import requests
requests.post(
  "https://api.geofence.io/measures/obj_abc",
  params={"apiKey": "dev_xxx"},
  json={"parametreId": "param_123", "valeur": 23.5}
)
```

**Java :**
```java
HttpRequest request = HttpRequest.newBuilder()
  .uri(URI.create(
    "https://api.geofence.io/measures/obj_abc?apiKey=dev_xxx"))
  .POST(HttpRequest.BodyPublishers.ofString(
    "{\"parametreId\":\"param_123\",\"valeur\":23.5}"))
  .header("Content-Type", "application/json")
  .build();
```

### 7.5 Régénération de la clé API

Au clic sur "Régénérer la clé API" :
1. Une popup de confirmation s'affiche :
   > "Êtes-vous sûr ? L'ancienne clé sera immédiatement invalidée. Votre dispositif ne pourra plus envoyer de données tant que vous n'aurez pas mis à jour sa configuration."
2. Deux boutons : "Annuler" et "Confirmer la régénération"
3. Si confirmé : nouvelle clé générée, affichée une seule fois en clair avec message d'alerte en rouge
   > "⚠ Nouvelle clé générée. Copiez-la maintenant, elle ne sera plus affichée en clair."

---

## 8. Étape 5 — Récapitulatif et confirmation

### 8.1 Affichage

Après avoir configuré au moins un paramètre, l'utilisateur peut consulter un récapitulatif complet depuis la page de détail de l'objet.

┌─────────────────────────────────────────────────────────────┐
│  RÉCAPITULATIF — Ma Plante Bureau                           │
│                                                             │
│  ┌─ Objet ───────────────────────────────────────────────┐ │
│  │  Nom : Ma Plante Bureau                               │ │
│  │  Créé le : 25/05/2026 à 14h32                        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─ Paramètre 1 : Température ───────────────────────────┐ │
│  │  Type : Numérique (°C)                                │ │
│  │  Règle : Seuil simple                                 │ │
│  │  → Alerte si < 15°C ou > 25°C                        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─ Dispositif ──────────────────────────────────────────┐ │
│  │  Statut : ⚫ En attente de la première mesure         │ │
│  │  Clé API : dev_••••••••••••••••                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  [+ Ajouter un autre paramètre]                            │
│  [✓ Terminer la configuration]                             │
└─────────────────────────────────────────────────────────────┘


### 8.2 Statut de l'objet

L'objet passe par les statuts suivants :

| Statut | Condition | Couleur |
|---|---|---|
| ⚫ En attente | Aucune mesure reçue | Gris |
| 🟢 Normal | Mesures reçues, aucune règle violée | Vert |
| 🔴 Alerte | Au moins une règle violée | Rouge |
| 🟠 Inactif | Aucune mesure depuis plus de 24h | Orange |

### 8.3 Bouton "Terminer la configuration"

- Redirige vers la page "Mes objets" ou le tableau de bord
- L'objet est immédiatement actif et en attente de mesures
- Un message de succès s'affiche : "Votre objet est configuré et prêt à recevoir des données !"

---

## 9. Différences selon le type de compte

### 9.1 Particulier

| Étape | Comportement |
|---|---|
| Création objet | Formulaire libre, nom + description |
| Choix du type | Tous les types disponibles |
| Configuration | Accès à toutes les options de chaque type |
| Notification | Email automatique à son adresse |

### 9.2 Organisation (via API)

| Étape | Comportement |
|---|---|
| Création objet | Identifiant utilisateur + choix parmi les templates |
| Choix du type | Limité aux types définis dans le template |
| Configuration | Accès à toutes les options du type autorisé |
| Notification | Webhook vers l'organisation qui notifie l'utilisateur |

---

## 10. Règles de validation globales

### 10.1 Limites d'abonnement vérifiées à chaque étape

| Limite | Vérification | Message si dépassée |
|---|---|---|
| Max objets par utilisateur | Avant la création de l'objet | "Limite d'objets atteinte" |
| Max paramètres par objet | Avant l'ajout d'un paramètre | "Limite de paramètres atteinte" |

### 10.2 Validations communes à tous les paramètres

- Le nom du paramètre est obligatoire et unique au sein d'un même objet
- Le type de paramètre est obligatoire et ne peut plus être modifié après sauvegarde
- Au moins une règle d'alerte doit être configurée

### 10.3 Comportement en cas d'erreur réseau

À chaque étape, si une requête API échoue :
1. Un message d'erreur s'affiche en haut du formulaire
2. Les données saisies sont conservées (pas de perte)
3. Un bouton "Réessayer" permet de relancer la requête
4. En cas d'échec répété : message "Vérifiez votre connexion internet"

### 10.4 Sauvegarde automatique (brouillon)

- Les données du formulaire en cours sont sauvegardées localement (localStorage) toutes les 30 secondes
- Si l'utilisateur ferme accidentellement la page, un message de récupération s'affiche à la prochaine ouverture :
  > "Vous avez une configuration non terminée pour l'objet 'Ma Plante Bureau'. Souhaitez-vous la reprendre ?"
- Boutons : "Reprendre" / "Ignorer"



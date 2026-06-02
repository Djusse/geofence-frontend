# Requirements — Phase 3 : Règles numériques avancées + brouillon

## Vue d'ensemble

La phase 3 complète la richesse métier de la configuration des paramètres numériques en activant les deux types de règles restants (Seuil Dynamique et Tendance), et ajoute la robustesse UX via un système de brouillon localStorage et la gestion multi-paramètres.

---

## R1 — Seuil Dynamique

### R1.1 — Formulaire de plage horaire
- L'utilisateur peut ajouter des plages horaires avec heure de début (HH:mm) et heure de fin (HH:mm)
- Une plage peut chevaucher minuit (ex : 22:00 → 06:00)
- Chaque plage a un seuil min (optionnel + toggle) et un seuil max (optionnel + toggle)
- Au moins un toggle (min ou max) doit être activé par plage

### R1.2 — Validation des plages
- Les plages ne peuvent pas se chevaucher (détection de chevauchement, y compris les plages qui chevauchent minuit)
- Au minimum une plage doit être configurée pour pouvoir sauvegarder
- Si les deux seuils sont renseignés, min doit être < max

### R1.3 — Frise horaire 24h
- Une frise visuelle 24h affiche les plages configurées sous forme de blocs colorés
- Les zones non couvertes apparaissent en gris clair
- Survol d'un bloc : tooltip affichant les seuils configurés
- Clic sur un bloc : ouvre le formulaire de modification de cette plage

### R1.4 — Gestion des plages
- Bouton "Modifier" sur chaque plage : ouvre un formulaire inline de modification
- Bouton "Supprimer" sur chaque plage : supprime la plage avec confirmation
- Bouton "+ Ajouter une plage horaire" : ouvre le formulaire d'ajout

---

## R2 — Tendance

### R2.1 — Formulaire de tendance
- L'utilisateur choisit un type de tendance parmi : BAISSE / HAUSSE / VARIATION (radio buttons)
- L'utilisateur saisit un pourcentage de variation (décimal, entre 0.1 et 100)
- L'utilisateur saisit une durée en minutes (entier, minimum 1)

### R2.2 — Aperçu textuel temps réel
- BAISSE, X%, Y min → "Alerte si la valeur baisse de plus de X% en moins de Y minutes"
- HAUSSE, X%, Y min → "Alerte si la valeur monte de plus de X% en moins de Y minutes"
- VARIATION, X%, Y min → "Alerte si la valeur varie de plus de X% en moins de Y minutes"

### R2.3 — Validation
- Le type de tendance doit être sélectionné
- Le pourcentage doit être > 0 et ≤ 100
- La durée doit être ≥ 1 minute

---

## R3 — Sélection exclusive des 3 types de règles numériques

### R3.1 — Cards de sélection
- Les 3 types (Seuil Simple, Seuil Dynamique, Tendance) sont présentés sous forme de cards cliquables
- La sélection d'un type est exclusive : sélectionner l'un désactive les deux autres
- Les badges "Phase 3" sont supprimés des cards Seuil Dynamique et Tendance
- Toutes les cards sont désormais `disponible: true`

---

## R4 — Brouillon localStorage

### R4.1 — Sauvegarde automatique
- Le formulaire de paramètre est sauvegardé automatiquement dans localStorage toutes les 30 secondes
- La clé de stockage inclut l'objectId pour éviter les conflits entre objets
- Les données sauvegardées incluent : type sélectionné, étape courante, et l'état complet du formulaire actif (numérique, chaîne ou géospatial)

### R4.2 — Reprise à la réouverture
- À l'ouverture du formulaire, si un brouillon existe pour cet objectId, une bannière s'affiche :
  - "Un brouillon a été trouvé. Voulez-vous le reprendre ?"
  - Bouton "Reprendre" : restaure l'état du formulaire depuis le brouillon
  - Bouton "Ignorer" : efface le brouillon et démarre un formulaire vide

### R4.3 — Nettoyage
- Le brouillon est supprimé du localStorage après une soumission réussie
- Le brouillon est supprimé si l'utilisateur clique "Ignorer"

---

## R5 — Multi-paramètres (après sauvegarde)

### R5.1 — Actions post-sauvegarde
- Après la sauvegarde réussie d'un paramètre, deux options sont proposées :
  - "Ajouter un autre paramètre" : réinitialise le formulaire à l'étape 1 (choix du type)
  - "Continuer vers le dispositif" : ferme le formulaire et redirige vers l'onglet dispositif

### R5.2 — Compteur de paramètres
- Un indicateur affiche le nombre de paramètres déjà configurés pour cet objet

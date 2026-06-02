# Tasks — Phase 3 : Règles numériques avancées + brouillon

## Tasks

- [x] 1. Vérifier et compléter les types TypeScript pour Seuil Dynamique et Tendance
  - Lire `src/types/objects.ts` pour vérifier que `SeuilDynamique` et `Tendance` (ou équivalents) sont définis avec les champs `plagesHoraires`, `deltaValeur`, `fenetreSecondes`, `direction`
  - Si manquants, ajouter les interfaces nécessaires
  - Vérifier que `TypeRegleAlerte` contient `SEUIL_DYNAMIQUE` et `TENDANCE`
  - _Requirements: R1, R2_

- [x] 2. Ajouter les validateurs pour Seuil Dynamique et Tendance dans validators.ts
  - Ajouter `validerPlagesHoraires(plages)` : vérifie le non-chevauchement (y compris plages chevauchant minuit), au moins une plage, chaque plage a au moins un toggle actif
  - Ajouter `validerTendance(type, pourcentage, dureeMinutes)` : type non null, pourcentage entre 0.1 et 100, durée ≥ 1
  - _Requirements: R1.2, R2.3_

- [x] 3. Implémenter le sous-formulaire FormSeuilDynamique dans ParameterForm.tsx
  - Créer le composant `FormSeuilDynamique` avec :
    - Frise horaire 24h (blocs colorés, tooltip sur survol, clic pour modifier)
    - Liste des plages configurées avec boutons Modifier/Supprimer
    - Formulaire inline d'ajout/modification d'une plage (time pickers HH:mm, seuils min/max avec toggles)
    - Bouton "+ Ajouter une plage horaire"
    - Validation en temps réel (chevauchement, seuils)
  - _Requirements: R1.1, R1.2, R1.3, R1.4_

- [x] 4. Implémenter le sous-formulaire FormTendance dans ParameterForm.tsx
  - Créer le composant `FormTendance` avec :
    - Radio buttons pour BAISSE / HAUSSE / VARIATION
    - Champ pourcentage (décimal, 0.1–100) avec unité "%"
    - Champ durée en minutes (entier, ≥ 1) avec unité "minutes"
    - Aperçu textuel mis à jour en temps réel
  - _Requirements: R2.1, R2.2, R2.3_

- [x] 5. Activer les 3 cards de règles numériques et brancher les sous-formulaires
  - Dans `FormNumerique`, mettre `disponible: true` pour Seuil Dynamique et Tendance
  - Supprimer les badges "Phase 3"
  - Afficher `FormSeuilDynamique` quand `regleType === "SEUIL_DYNAMIQUE"`
  - Afficher `FormTendance` quand `regleType === "TENDANCE"`
  - Mettre à jour `validateStep2()` pour valider les nouveaux types
  - Mettre à jour `buildNumeriquePayload()` pour construire les payloads Seuil Dynamique et Tendance
  - _Requirements: R3.1_

- [x] 6. Implémenter le brouillon localStorage
  - Ajouter les types `ParameterDraft` et la clé `DRAFT_KEY(objectId)`
  - Sauvegarde automatique toutes les 30s via `setInterval` dans un `useEffect`
  - À l'ouverture du dialog (`open === true`) : détecter un brouillon existant et afficher la bannière "Reprendre / Ignorer"
  - "Reprendre" : restaurer l'état complet du formulaire
  - "Ignorer" : effacer le brouillon et démarrer vide
  - Supprimer le brouillon après soumission réussie
  - _Requirements: R4.1, R4.2, R4.3_

- [x] 7. Implémenter l'écran post-sauvegarde multi-paramètres
  - Après `onSubmit` réussi, afficher un écran de succès dans le dialog avec :
    - Message de confirmation
    - Bouton "Ajouter un autre paramètre" : réinitialise le formulaire à l'étape 1
    - Bouton "Continuer vers le dispositif" : appelle `onOpenChange(false)` et déclenche une navigation vers l'onglet dispositif
  - _Requirements: R5.1_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3", "4"] },
    { "id": 3, "tasks": ["5"] },
    { "id": 4, "tasks": ["6", "7"] }
  ]
}
```

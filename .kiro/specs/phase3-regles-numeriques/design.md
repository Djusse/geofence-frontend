# Design — Phase 3 : Règles numériques avancées + brouillon

## Architecture des modifications

### Fichiers modifiés

1. **`src/components/objects/ParameterForm.tsx`** — composant principal
   - Activer les cards Seuil Dynamique et Tendance (supprimer `disponible: false` et les badges "Phase 3")
   - Ajouter les sous-formulaires `FormSeuilDynamique` et `FormTendance`
   - Intégrer la logique de brouillon localStorage (sauvegarde auto + reprise)
   - Ajouter l'écran post-sauvegarde avec les deux options

2. **`src/lib/validators.ts`** — validateurs purs
   - Ajouter `validerPlagesHoraires(plages)` : détection de chevauchement (y compris minuit)
   - Ajouter `validerTendance(type, pourcentage, dureeMinutes)` : validation complète

### Nouveaux types internes (dans ParameterForm.tsx)

```typescript
interface PlageHoraireForm {
  id: string;
  heureDebut: string;   // "HH:mm"
  heureFin: string;     // "HH:mm"
  minActif: boolean;
  minValeur: string;
  maxActif: boolean;
  maxValeur: string;
}

interface SeuilDynamiqueForm {
  plages: PlageHoraireForm[];
  plageEnEdition: PlageHoraireForm | null;  // null = pas d'édition en cours
  modeEdition: "ajout" | "modification";
}

type TypeTendance = "BAISSE" | "HAUSSE" | "VARIATION";

interface TendanceForm {
  typeTendance: TypeTendance | null;
  pourcentage: string;
  dureeMinutes: string;
}
```

### Logique de chevauchement des plages horaires

Une plage est représentée par `[debut, fin]` en minutes depuis minuit (0–1439).
- Plage normale : `debut < fin` → couvre `[debut, fin[`
- Plage chevauchant minuit : `debut > fin` → couvre `[debut, 1440[ ∪ [0, fin[`

Deux plages se chevauchent si leurs intervalles ont une intersection non vide.

### Frise horaire 24h

Composant SVG ou div avec positionnement CSS :
- Largeur totale = 100% = 1440 minutes
- Chaque plage : `left = (debut/1440)*100%`, `width = (durée/1440)*100%`
- Pour les plages chevauchant minuit : deux segments (fin de journée + début de journée)
- Couleurs : palette de 8 couleurs cycliques pour distinguer les plages
- Tooltip natif HTML (`title`) ou Shadcn Tooltip sur survol

### Brouillon localStorage

```typescript
const DRAFT_KEY = (objectId: string) => `param_draft_${objectId}`;

interface ParameterDraft {
  version: 1;
  savedAt: string;  // ISO timestamp
  selectedType: TypeParametre | null;
  etape: Etape;
  numForm: NumericalForm;
  geoForm: GeospatialForm;
  strForm: StringForm;
}
```

Sauvegarde via `useEffect` avec `setInterval(30_000)`.
Lecture à l'ouverture du dialog (`open === true`).

### Payload backend pour Seuil Dynamique

```typescript
// Règle de type SeuilDynamique dans ParametreNumerique.regles
{
  type: TypeRegleAlerte.SEUIL_DYNAMIQUE,
  id: uid(),
  parametreId: "",
  plagesHoraires: [
    {
      heureDebut: "06:00",
      heureFin: "18:00",
      valeurMin: 20,
      valeurMax: 35,
    }
  ],
  severite: "avertissement",
  estActif: true,
  createdAt: now,
  updatedAt: now,
}
```

### Payload backend pour Tendance

```typescript
// Règle de type Tendance dans ParametreNumerique.regles
{
  type: TypeRegleAlerte.TENDANCE,
  id: uid(),
  parametreId: "",
  direction: "HAUSSE" | "BAISSE" | "VARIATION",
  deltaValeur: 15,          // pourcentage
  fenetreSecondes: 600,     // dureeMinutes * 60
  severite: "avertissement",
  estActif: true,
  createdAt: now,
  updatedAt: now,
}
```

## Vérification des types existants

Les types `SeuilDynamique` et `Tendance` doivent exister dans `src/types/objects.ts`. Si ce n'est pas le cas, les ajouter. Le validateur `validerParametreNumerique` dans `validators.ts` gère déjà `plagesHoraires` et `deltaValeur`/`fenetreSecondes`, donc les types sont probablement déjà définis.

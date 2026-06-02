# Analyse de Performance - Latence des Boutons

## Problème Rapporté
Les boutons de l'application mettent du temps à réagir aux clics, créant une expérience utilisateur lente.

## Causes Potentielles Identifiées

### 1. **Mode Développement Next.js (CAUSE PRINCIPALE PROBABLE)**
- **Impact**: ÉLEVÉ
- **Description**: Next.js en mode dev (`npm run dev`) inclut :
  - Hot Module Replacement (HMR)
  - Source maps détaillées
  - Vérifications de développement supplémentaires
  - Turbopack en mode non-optimisé
- **Solution**: Tester en mode production
  ```bash
  npm run build
  npm start
  ```

### 2. **Composant Button avec Base UI**
- **Impact**: FAIBLE
- **Description**: Le composant Button utilise `@base-ui/react/button` avec des classes CSS complexes via `class-variance-authority`
- **Observation**: Le composant est bien structuré, pas de problème évident
- **Code actuel**:
  ```tsx
  <ButtonPrimitive
    data-slot="button"
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
  ```

### 3. **Redux Store - Pas de Sélecteurs Mémorisés**
- **Impact**: MOYEN
- **Description**: Les composants utilisent `useAppSelector` sans mémoisation
- **Problème**: Chaque re-render peut déclencher des recalculs inutiles
- **Exemple dans ObjectSetupWizard**:
  ```tsx
  // Pas de useMemo ou createSelector
  const { addNewObject, updateExistingObject } = useObjects();
  ```

### 4. **Composants Non Mémorisés**
- **Impact**: MOYEN
- **Description**: Aucun composant n'utilise `React.memo()` pour éviter les re-renders inutiles
- **Composants concernés**:
  - `ObjectSetupWizard` (très grand, 2155 lignes)
  - `ParameterForm` (très complexe avec plusieurs sous-formulaires)
  - Tous les composants de formulaire

### 5. **Opérations Synchrones dans les Handlers**
- **Impact**: FAIBLE
- **Description**: Les handlers sont déjà async et utilisent des états de chargement
- **Exemple correct**:
  ```tsx
  async function creerObjetEtContinuer() {
    setIsCreating(true);
    try {
      const created = await objectsService.creerObjet({...});
      // ...
    } finally {
      setIsCreating(false);
    }
  }
  ```

### 6. **LocalStorage - Brouillons Auto-Save**
- **Impact**: FAIBLE À MOYEN
- **Description**: ParameterForm sauvegarde des brouillons toutes les 30s dans localStorage
- **Problème potentiel**: Si le brouillon est très gros (objets géospatiaux avec beaucoup de points)

### 7. **Bundle Size**
- **Impact**: MOYEN
- **Description**: Impossible de vérifier la taille du bundle (erreur de build)
- **Dépendances lourdes**:
  - `leaflet` + `react-leaflet` (cartes)
  - `recharts` (graphiques)
  - `@reduxjs/toolkit`
  - `@tanstack/react-query`

## Recommandations par Priorité

### 🔴 PRIORITÉ 1 - Test Immédiat

#### A. Tester en Mode Production
```bash
# Désactiver temporairement les fonts Google qui causent l'erreur de build
# Puis builder et tester
npm run build
npm start
```

**Si la latence disparaît en production** → Le problème est le mode dev (normal)

**Si la latence persiste en production** → Passer aux optimisations ci-dessous

### 🟡 PRIORITÉ 2 - Optimisations Rapides

#### B. Mémoiser les Composants Lourds
```tsx
// ObjectSetupWizard.tsx
export const ObjectSetupWizard = React.memo(function ObjectSetupWizard() {
  // ... code existant
});

// ParameterForm.tsx
export const ParameterForm = React.memo(function ParameterForm({ 
  open, 
  onOpenChange, 
  objectId, 
  onSubmit, 
  isLoading,
  initialData 
}: ParameterFormProps) {
  // ... code existant
});
```

#### C. Mémoiser les Callbacks
```tsx
// Dans ObjectSetupWizard
const handleAddParameter = useCallback(async (payload: Partial<Parametre>) => {
  if (!objet) return;
  setIsAddingParam(true);
  // ... reste du code
}, [objet, updateExistingObject]);

const handleDeleteParameter = useCallback(async (parametreId: string) => {
  if (!objet) return;
  // ... reste du code
}, [objet, updateExistingObject]);
```

#### D. Créer des Sélecteurs Redux Mémorisés
```tsx
// src/store/selectors/objectsSelectors.ts
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

export const selectObjects = (state: RootState) => state.objects.items;
export const selectObjectById = (id: string) =>
  createSelector(
    [selectObjects],
    (objects) => objects.find(obj => obj.id === id)
  );
```

### 🟢 PRIORITÉ 3 - Optimisations Avancées

#### E. Code Splitting pour les Composants Lourds
```tsx
// Lazy load des composants de carte
const GeospatialParameterEditor = dynamic(
  () => import('./GeospatialParameterEditor'),
  { loading: () => <Loader2 className="animate-spin" /> }
);
```

#### F. Optimiser le localStorage
```tsx
// Débouncer les sauvegardes de brouillon
const debouncedSave = useMemo(
  () => debounce((draft: ParameterDraft) => {
    localStorage.setItem(DRAFT_KEY(objectId), JSON.stringify(draft));
  }, 1000),
  [objectId]
);
```

#### G. Analyser le Bundle
```bash
# Ajouter dans package.json
"analyze": "ANALYZE=true next build"

# Installer
npm install @next/bundle-analyzer

# Configurer next.config.ts pour utiliser l'analyzer
```

## Tests de Diagnostic

### Test 1: Vérifier si c'est le Mode Dev
```bash
# Terminal 1
npm run build && npm start

# Terminal 2 - Ouvrir http://localhost:3000
# Tester les boutons → Noter si la latence persiste
```

### Test 2: Profiler avec React DevTools
1. Installer React DevTools (extension Chrome/Firefox)
2. Ouvrir l'onglet "Profiler"
3. Cliquer sur "Record"
4. Cliquer sur un bouton lent
5. Arrêter l'enregistrement
6. Analyser les composants qui prennent le plus de temps

### Test 3: Vérifier la Console
```javascript
// Ajouter temporairement dans Button.tsx
function Button({ onClick, ...props }) {
  const handleClick = (e) => {
    console.time('button-click');
    onClick?.(e);
    console.timeEnd('button-click');
  };
  
  return <ButtonPrimitive onClick={handleClick} {...props} />;
}
```

### Test 4: Désactiver Redux DevTools
```tsx
// src/store/index.ts
export const store = configureStore({
  reducer: { /* ... */ },
  devTools: false, // Désactiver temporairement
});
```

## Métriques à Surveiller

1. **Time to Interactive (TTI)**: Temps avant que la page soit interactive
2. **First Input Delay (FID)**: Délai avant la première interaction
3. **Bundle Size**: Taille du JavaScript chargé
4. **Re-renders**: Nombre de re-renders par interaction

## Prochaines Étapes

1. ✅ **Tester en mode production** (npm run build && npm start)
2. ⏳ Si latence persiste → Profiler avec React DevTools
3. ⏳ Implémenter React.memo sur les composants lourds
4. ⏳ Mémoiser les callbacks avec useCallback
5. ⏳ Créer des sélecteurs Redux mémorisés
6. ⏳ Analyser le bundle size

## Notes Additionnelles

- Le build production a échoué à cause des fonts Google (problème de connexion)
- Il faudra peut-être configurer les fonts en local ou utiliser un fallback
- L'application a 229 fichiers TypeScript → taille importante
- Redux store semble bien configuré (serializableCheck: false pour les dates)

# Optimisations à Appliquer - Guide Pratique

## Résumé du Diagnostic

- **Projet**: 229 fichiers TypeScript, 135 composants
- **Dépendances**: 821 MB (node_modules)
- **Packages lourds**: leaflet, react-leaflet, recharts, Redux Toolkit, React Query
- **Configuration**: ✅ optimizePackageImports activé, React Strict Mode activé

## 🎯 Plan d'Action

### Étape 1: Tester en Mode Production (5 minutes)

**Objectif**: Vérifier si la latence est causée par le mode développement

```bash
# 1. Arrêter le serveur dev si actif
# Ctrl+C dans le terminal

# 2. Builder l'application
npm run build

# 3. Démarrer en mode production
npm start

# 4. Ouvrir http://localhost:3000
# 5. Tester les boutons et noter la différence
```

**Résultat attendu**:
- ✅ Si la latence disparaît → C'était le mode dev (normal, pas d'action nécessaire)
- ❌ Si la latence persiste → Passer à l'étape 2

---

### Étape 2: Optimisations React (30 minutes)

#### A. Mémoiser les Composants Lourds

**Fichiers à modifier**:

1. **src/components/objects/ObjectSetupWizard.tsx**
```tsx
// Ajouter en haut
import { memo } from "react";

// Remplacer la dernière ligne
export default ObjectSetupWizard;

// Par
export default memo(ObjectSetupWizard);
```

2. **src/components/objects/ParameterForm.tsx**
```tsx
// Ajouter en haut
import { memo } from "react";

// À la fin du fichier, wrapper l'export
export const ParameterForm = memo(function ParameterForm({
  open,
  onOpenChange,
  objectId,
  onSubmit,
  isLoading,
  initialData,
}: ParameterFormProps) {
  // ... tout le code existant reste identique
});
```

3. **src/components/objects/ObjectDetailTabs.tsx**
```tsx
import { memo } from "react";

export const ObjectDetailTabs = memo(function ObjectDetailTabs({ 
  objet 
}: ObjectDetailTabsProps) {
  // ... code existant
});
```

#### B. Mémoiser les Callbacks

**Dans ObjectSetupWizard.tsx**, remplacer les fonctions par des versions mémorisées :

```tsx
import { useState, useCallback } from "react";

// Remplacer
async function handleAddParameter(payload: Partial<Parametre>) {
  // ... code
}

// Par
const handleAddParameter = useCallback(async (payload: Partial<Parametre>) => {
  if (!objet) return;
  setIsAddingParam(true);
  setErreurGlobale(null);
  try {
    const created = await objectsService.creerParametre(
      objet.id,
      payload as Parameters<typeof objectsService.creerParametre>[1]
    );
    const updated: MonitoredObject = {
      ...objet,
      parametres: [...(objet.parametres ?? []), created],
      updatedAt: new Date().toISOString(),
    };
    setObjet(updated);
    updateExistingObject(updated);
    setParamFormOpen(false);
  } catch {
    setErreurGlobale(
      "Impossible d'enregistrer le paramètre. Vérifiez votre connexion et réessayez."
    );
  } finally {
    setIsAddingParam(false);
  }
}, [objet, updateExistingObject]);

// Faire de même pour handleDeleteParameter
const handleDeleteParameter = useCallback(async (parametreId: string) => {
  if (!objet) return;
  setDeletingParamId(parametreId);
  setErreurGlobale(null);
  try {
    await objectsService.supprimerParametre(objet.id, parametreId);
    const updated: MonitoredObject = {
      ...objet,
      parametres: (objet.parametres ?? []).filter((p) => p.id !== parametreId),
      updatedAt: new Date().toISOString(),
    };
    setObjet(updated);
    updateExistingObject(updated);
  } catch {
    setErreurGlobale(
      "Impossible de supprimer le paramètre. Vérifiez votre connexion et réessayez."
    );
  } finally {
    setDeletingParamId(null);
  }
}, [objet, updateExistingObject]);
```

---

### Étape 3: Optimisations Redux (20 minutes)

#### Créer des Sélecteurs Mémorisés

**Nouveau fichier**: `src/store/selectors/objectsSelectors.ts`

```typescript
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

// Sélecteur de base
export const selectObjectsState = (state: RootState) => state.objects;

// Sélecteurs mémorisés
export const selectAllObjects = createSelector(
  [selectObjectsState],
  (objectsState) => objectsState.items
);

export const selectObjectById = (id: string) =>
  createSelector(
    [selectAllObjects],
    (objects) => objects.find(obj => obj.id === id)
  );

export const selectObjectsLoading = createSelector(
  [selectObjectsState],
  (objectsState) => objectsState.isLoading
);

export const selectObjectsError = createSelector(
  [selectObjectsState],
  (objectsState) => objectsState.error
);

export const selectActiveObjects = createSelector(
  [selectAllObjects],
  (objects) => objects.filter(obj => obj.status === 'active')
);

export const selectObjectsByType = (type: string) =>
  createSelector(
    [selectAllObjects],
    (objects) => objects.filter(obj => obj.type === type)
  );
```

**Utilisation dans les composants**:

```tsx
// Avant
import { useAppSelector } from '@/store';
const objects = useAppSelector(state => state.objects.items);

// Après
import { useAppSelector } from '@/store';
import { selectAllObjects } from '@/store/selectors/objectsSelectors';
const objects = useAppSelector(selectAllObjects);
```

---

### Étape 4: Code Splitting (15 minutes)

#### Lazy Load des Composants Lourds

**Dans src/components/objects/ParameterForm.tsx**:

```tsx
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

// Remplacer l'import statique
// import { GeospatialParameterEditor } from './GeospatialParameterEditor';

// Par un import dynamique
const GeospatialParameterEditor = dynamic(
  () => import('./GeospatialParameterEditor').then(mod => ({ 
    default: mod.GeospatialParameterEditor 
  })),
  {
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    ),
    ssr: false, // Désactiver le SSR pour les cartes Leaflet
  }
);
```

**Dans les pages qui utilisent des graphiques**:

```tsx
import dynamic from 'next/dynamic';

const ReportPreview = dynamic(
  () => import('@/components/reports/ReportPreview'),
  { loading: () => <Loader2 className="animate-spin" /> }
);

const GlobalStatistics = dynamic(
  () => import('@/components/platform/GlobalStatistics'),
  { loading: () => <Loader2 className="animate-spin" /> }
);
```

---

### Étape 5: Optimiser le localStorage (10 minutes)

**Dans src/components/objects/ParameterForm.tsx**:

```tsx
import { useMemo, useCallback } from 'react';

// Créer une fonction de debounce
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Dans le composant ParameterForm
const saveDraft = useCallback((draft: ParameterDraft) => {
  try {
    localStorage.setItem(DRAFT_KEY(objectId), JSON.stringify(draft));
  } catch (error) {
    console.warn('Impossible de sauvegarder le brouillon:', error);
  }
}, [objectId]);

const debouncedSaveDraft = useMemo(
  () => debounce(saveDraft, 1000), // 1 seconde au lieu de 30s
  [saveDraft]
);

// Utiliser debouncedSaveDraft au lieu de saveDraft directement
```

---

## 📊 Mesurer l'Impact

### Avant les Optimisations
1. Ouvrir Chrome DevTools
2. Onglet "Performance"
3. Cliquer sur "Record"
4. Cliquer sur un bouton
5. Arrêter l'enregistrement
6. Noter le temps de réponse

### Après les Optimisations
1. Répéter les mêmes étapes
2. Comparer les temps
3. Vérifier les re-renders dans React DevTools Profiler

---

## 🎯 Résultats Attendus

### Optimisations Appliquées
- ✅ React.memo() sur 3+ composants lourds
- ✅ useCallback sur les handlers
- ✅ Sélecteurs Redux mémorisés
- ✅ Code splitting pour Leaflet et Recharts
- ✅ Debounce sur localStorage

### Amélioration Attendue
- **Mode dev**: 30-50% de réduction de latence
- **Mode prod**: 50-70% de réduction de latence
- **Re-renders**: 60-80% de réduction

---

## 🔧 Outils de Diagnostic

### React DevTools Profiler
1. Installer l'extension React DevTools
2. Ouvrir l'onglet "Profiler"
3. Cliquer sur "⚫ Record"
4. Interagir avec l'application
5. Cliquer sur "⏹ Stop"
6. Analyser les flamegraphs

### Chrome Performance Monitor
1. Ouvrir DevTools (F12)
2. Cmd/Ctrl + Shift + P
3. Taper "Show Performance Monitor"
4. Observer CPU usage, JS heap size pendant les interactions

### Lighthouse
```bash
# Installer Lighthouse CLI
npm install -g lighthouse

# Analyser l'application
lighthouse http://localhost:3000 --view
```

---

## 📝 Checklist de Vérification

- [ ] Tester en mode production (npm run build && npm start)
- [ ] Appliquer React.memo() sur ObjectSetupWizard
- [ ] Appliquer React.memo() sur ParameterForm
- [ ] Appliquer React.memo() sur ObjectDetailTabs
- [ ] Mémoiser handleAddParameter avec useCallback
- [ ] Mémoiser handleDeleteParameter avec useCallback
- [ ] Créer objectsSelectors.ts avec sélecteurs mémorisés
- [ ] Lazy load GeospatialParameterEditor
- [ ] Lazy load ReportPreview et GlobalStatistics
- [ ] Debouncer la sauvegarde localStorage
- [ ] Mesurer l'impact avec React DevTools Profiler
- [ ] Vérifier que la latence est réduite

---

## 🚨 Si la Latence Persiste

### Diagnostic Avancé

1. **Vérifier les Network Requests**
   - Ouvrir DevTools → Network
   - Filtrer par "XHR"
   - Vérifier si des requêtes API bloquent l'UI

2. **Vérifier les Event Listeners**
   ```javascript
   // Dans la console Chrome
   getEventListeners(document.querySelector('button'))
   ```

3. **Profiler le Main Thread**
   - DevTools → Performance
   - Chercher les "Long Tasks" (>50ms)
   - Identifier les fonctions qui bloquent

4. **Vérifier les CSS**
   - Trop de classes Tailwind peuvent ralentir
   - Vérifier les animations CSS complexes

### Contacter le Support

Si après toutes ces optimisations la latence persiste :
1. Exporter un profil React DevTools
2. Exporter un profil Chrome Performance
3. Noter les étapes exactes pour reproduire
4. Partager les fichiers de profil

---

## 📚 Ressources

- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
- [Redux Performance](https://redux.js.org/usage/deriving-data-selectors)
- [Web Vitals](https://web.dev/vitals/)

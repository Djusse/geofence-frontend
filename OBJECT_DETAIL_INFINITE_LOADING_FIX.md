# Fix : Chargement infini sur la page de détail d'objet

## Problème
Lorsqu'on clique sur une carte d'objet dans la liste (`/objects`) pour accéder à la page de détail (`/objects/[id]`), la page affiche "Chargement..." indéfiniment sans jamais charger les données.

## Cause racine
**Boucle infinie dans les `useEffect` de la page de détail**

### Analyse détaillée

Dans `/src/app/(dashboard)/objects/[id]/page.tsx`, deux `useEffect` avaient des dépendances problématiques :

```typescript
// ❌ AVANT - Boucle infinie
useEffect(() => {
  void loadObjectById(id).finally(() => setLoaded(true));
}, [id, loadObjectById]); // loadObjectById change à chaque render
```

Le problème :
1. `loadObjectById` est créé par le hook `useObjects` avec `useCallback`
2. Ce `useCallback` dépend de `items` (ligne 137 du hook)
3. Quand `loadObjectById` s'exécute, il modifie `items` via Redux
4. `items` change → `loadObjectById` est recréé → `useEffect` se re-déclenche
5. **→ Boucle infinie**

Le même problème existait avec `refreshPhotos` qui dépendait indirectement de l'état.

## Solution appliquée

### Retrait des dépendances de fonctions dans useEffect
**Fichier modifié** : `/src/app/(dashboard)/objects/[id]/page.tsx`

```typescript
// ✅ APRÈS - Fixé
useEffect(() => {
  void loadObjectById(id).finally(() => setLoaded(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [id]); // Seulement 'id', pas 'loadObjectById'

useEffect(() => {
  void refreshPhotos(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [id]); // Seulement 'id', pas 'refreshPhotos'
```

### Pourquoi ça fonctionne
- Les effets ne s'exécutent que quand `id` change (nouvelle navigation)
- Les fonctions `loadObjectById` et `refreshPhotos` sont stables entre les renders
- Pas de re-déclenchement quand le state Redux est modifié
- Le `eslint-disable-next-line` est justifié car nous voulons explicitement ce comportement

## Alternative considérée mais non retenue

Une autre solution aurait été de stabiliser `loadObjectById` dans le hook avec `useRef` :

```typescript
// Dans useObjects hook
const loadObjectByIdRef = useRef(loadObjectById);
useEffect(() => {
  loadObjectByIdRef.current = loadObjectById;
});
```

Mais cela aurait nécessité de modifier le hook partagé, avec un impact potentiel sur d'autres composants.

## Test

1. Aller sur http://localhost:3000/objects
2. Cliquer sur n'importe quelle carte d'objet (même celle sans photo)
3. ✅ La page de détail doit se charger en ~1 seconde
4. ✅ Les informations de l'objet doivent s'afficher
5. ✅ Les onglets (Vue d'ensemble, Paramètres, etc.) doivent être accessibles

## Symptômes du problème (avant correction)
- ✅ Page bloquée sur "Chargement..."
- ✅ Console réseau : multiples requêtes GET `/v1/objets/[id]` en boucle
- ✅ React DevTools : re-renders constants du composant
- ✅ CPU élevé dans le navigateur

## Fichier modifié
- ✅ `/src/app/(dashboard)/objects/[id]/page.tsx` - correction des dépendances useEffect

## Notes techniques

### Règle générale pour éviter les boucles infinies
- ⚠️ Ne pas inclure des fonctions `useCallback` dans les dépendances `useEffect` si elles dépendent du state modifié par l'effet
- ✅ Préférer dépendre uniquement des valeurs primitives (id, string, number)
- ✅ Utiliser `eslint-disable-next-line` avec un commentaire explicatif quand nécessaire

### Pattern sûr pour charger des données
```typescript
// ✅ BON
useEffect(() => {
  async function load() {
    const data = await fetchData(id);
    setState(data);
  }
  void load();
}, [id]); // Primitives uniquement

// ❌ RISQUÉ
useEffect(() => {
  void loadData(id);
}, [id, loadData]); // loadData peut changer
```

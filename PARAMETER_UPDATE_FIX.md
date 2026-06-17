# Fix : Mise à jour de paramètres ne fonctionne pas

## Problème
Sur l'onglet "Paramètres" de la page de détail d'objet (`/objects/[id]?tab=parameters`), lorsqu'on modifie un paramètre et qu'on soumet le formulaire :
- Aucune requête n'est envoyée au backend
- Le modal ne se ferme pas
- Les modifications ne sont pas sauvegardées

## Causes identifiées

### 1. Crash silencieux dans `mapParameterToBackend`
**Fichier** : `/src/lib/objects-service.ts`

La fonction essayait de mapper le champ `type` même quand il n'était pas présent dans le payload (cas d'une mise à jour partielle) :

```typescript
// ❌ AVANT - Crash si type est undefined
function mapParameterToBackend(param: any): any {
  return {
    ...param,
    type: mapFrontendTypeToBackend(param.type), // ← param.type peut être undefined
  };
}
```

Lors d'une modification, le formulaire envoie souvent seulement les champs modifiés (`Partial<Parametre>`), pas nécessairement le `type`. Appeler `mapFrontendTypeToBackend(undefined)` causait une erreur.

### 2. Modal ne se fermait pas après modification
**Fichier** : `/src/components/objects/ObjectDetailTabs.tsx`

La fonction `handleEditParameter` ne fermait pas le modal (`setParamFormOpen(false)`) après la modification réussie, contrairement à `handleAddParameter`.

## Solutions appliquées

### 1. Mapping conditionnel du type
```typescript
// ✅ APRÈS - Vérifie si type est présent avant de mapper
function mapParameterToBackend(param: any): any {
  // Don't map if type is not present (Partial update)
  if (!param.type) {
    return param;
  }
  return {
    ...param,
    type: mapFrontendTypeToBackend(param.type),
  };
}
```

### 2. Fermeture du modal + log d'erreur
```typescript
async function handleEditParameter(payload: Partial<Parametre>) {
  if (!editingParam) return;
  setIsSubmitting(true);
  try {
    const updated = await objectsService.modifierParametre(
      object.id,
      editingParam.id,
      payload
    );
    const updatedObject: MonitoredObject = {
      ...object,
      parametres: (object.parametres ?? []).map((p) =>
        p.id === editingParam.id ? updated : p
      ),
      updatedAt: new Date().toISOString(),
    };
    onObjectUpdate(updatedObject);
    setParamFormOpen(false); // ← Ajouté
  } catch (err) {
    console.error('Erreur lors de la modification du paramètre:', err); // ← Ajouté
    // Fallback local
    const updatedObject: MonitoredObject = {
      ...object,
      parametres: (object.parametres ?? []).map((p) =>
        p.id === editingParam.id ? { ...p, ...payload } as Parametre : p
      ),
      updatedAt: new Date().toISOString(),
    };
    onObjectUpdate(updatedObject);
    setParamFormOpen(false); // ← Ajouté
  } finally {
    setIsSubmitting(false);
  }
}
```

## Test

1. Aller sur http://localhost:3000/objects/[id]
2. Cliquer sur l'onglet "Paramètres"
3. Cliquer sur l'icône de modification (crayon) d'un paramètre
4. Modifier un champ (ex: nom, unité, seuils)
5. Cliquer sur "Enregistrer"
6. ✅ Une requête `PUT /v1/objets/[id]/parametres/[param-id]` doit être visible dans la console réseau
7. ✅ Le modal doit se fermer
8. ✅ Les modifications doivent être visibles dans la liste

## Fichiers modifiés
- ✅ `/src/lib/objects-service.ts` - mapping conditionnel du type
- ✅ `/src/components/objects/ObjectDetailTabs.tsx` - fermeture du modal + log d'erreur

## Notes techniques

### Pourquoi le mapping conditionnel ?

Le backend peut accepter des mises à jour partielles :
```json
// Modification du nom seulement
{
  "nom": "Nouveau nom"
  // type n'est pas envoyé car il ne change pas
}
```

Si on essaie de mapper un `type: undefined`, ça cause une erreur. La solution est de vérifier si le champ existe avant de le mapper.

### Pattern général pour mapping avec Partial

```typescript
function mapToBackend(data: Partial<SomeType>): any {
  const mapped: any = { ...data };
  
  // Mapper seulement les champs présents
  if (data.enumField !== undefined) {
    mapped.enumField = mapEnum(data.enumField);
  }
  
  return mapped;
}
```

## Correction bonus

Ajout de `console.error` dans le catch pour faciliter le debug en cas d'erreur future.

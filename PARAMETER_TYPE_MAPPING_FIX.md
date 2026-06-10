# Fix : Erreur "cfg is undefined" lors de l'ajout de paramètre

## Problème
Lors de l'enregistrement d'un paramètre sur `/objects/new`, l'application crashait avec l'erreur :
```
TypeError: can't access property "icon", cfg is undefined
at ParameterBadge
```

## Cause racine
**Incompatibilité des noms de types de paramètres entre le frontend et le backend.**

### Backend (Java)
```java
public enum ParameterType {
    NUMERIC,    // ← en anglais
    STRING,     // ← en anglais
    GEOSPATIAL
}
```

### Frontend (TypeScript)
```typescript
export enum TypeParametre {
  NUMERIQUE = "NUMERIQUE",  // ← en français
  CHAINE = "CHAINE",        // ← en français
  GEOSPATIAL = "GEOSPATIAL"
}
```

Le composant `ParameterBadge` ne reconnaissait pas les types `NUMERIC` et `STRING` retournés par le backend, ce qui causait `TYPE_STYLE[type]` à retourner `undefined`.

## Solution mise en place

### 1. Protection défensive dans `ParameterBadge.tsx`
Ajout d'une vérification pour éviter le crash et logger les types inconnus :
```typescript
if (!cfg) {
  console.warn(`Unknown parameter type: ${type}`);
  return <Badge>...</Badge>;
}
```

### 2. Mapping bidirectionnel dans `objects-service.ts`

#### Backend → Frontend (lors de la lecture)
```typescript
function mapBackendTypeToFrontend(backendType: string): TypeParametre {
  switch (backendType) {
    case "NUMERIC": return TypeParametre.NUMERIQUE;
    case "STRING": return TypeParametre.CHAINE;
    case "GEOSPATIAL": return TypeParametre.GEOSPATIAL;
  }
}
```

#### Frontend → Backend (lors de l'écriture)
```typescript
function mapFrontendTypeToBackend(frontendType: TypeParametre): string {
  switch (frontendType) {
    case TypeParametre.NUMERIQUE: return "NUMERIC";
    case TypeParametre.CHAINE: return "STRING";
    case TypeParametre.GEOSPATIAL: return "GEOSPATIAL";
  }
}
```

### 3. Application du mapping dans toutes les méthodes concernées

**Lecture depuis le backend** (Backend → Frontend) :
- ✅ `listerObjets()` - mappe les paramètres de tous les objets
- ✅ `obtenirObjet()` - mappe les paramètres d'un objet
- ✅ `listerParametres()` - mappe la liste des paramètres
- ✅ `creerParametre()` - mappe la réponse après création
- ✅ `modifierParametre()` - mappe la réponse après modification

**Écriture vers le backend** (Frontend → Backend) :
- ✅ `creerParametre()` - convertit le payload avant envoi
- ✅ `modifierParametre()` - convertit le payload avant envoi

## Correspondance des types

| Backend (Java) | Frontend (TypeScript) | Français |
|----------------|----------------------|----------|
| `NUMERIC`      | `NUMERIQUE`          | Numérique |
| `STRING`       | `CHAINE`             | Chaîne   |
| `GEOSPATIAL`   | `GEOSPATIAL`         | Géospatial |

## Fichiers modifiés
- ✅ `/src/components/objects/ParameterBadge.tsx` - protection défensive
- ✅ `/src/lib/objects-service.ts` - mapping bidirectionnel complet

## Test
1. Aller sur http://localhost:3000/objects/new
2. Créer un objet
3. Ajouter un paramètre (numérique, chaîne ou géospatial)
4. Le paramètre devrait s'enregistrer et s'afficher correctement avec son badge coloré
5. Vérifier dans la console le log : `[creerParametre] Response from backend:` pour voir le type original du backend

## Note importante
Ce mapping est nécessaire car :
- Le backend utilise des noms anglais pour les enums Java (convention standard)
- Le frontend utilise des noms français pour respecter la spec métier
- La conversion se fait automatiquement dans la couche service, transparent pour les composants React

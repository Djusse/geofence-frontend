# Fix : Images d'objets 404

## Problème
Les images uploadées via `/objects/new` n'étaient pas affichées. Le frontend recevait des erreurs 404 :
```
http://localhost:3000/media/object-images/[uuid]/[filename].png [404 Not Found]
```

## Cause
Le backend génère des URLs relatives comme `/media/object-images/...` et les stocke dans sa base de données. Quand le frontend reçoit ces URLs et essaie d'afficher les images avec `<Image src={photo.url} />`, Next.js tente de les charger depuis le domaine frontend (`localhost:3000`) au lieu du backend (`localhost:8080`).

## Solution mise en place

### 1. Route API proxy (`/src/app/api/media/[...path]/route.ts`)
Créé une route API Next.js qui :
- Intercepte les requêtes `/api/media/**`
- Les forward au backend (`http://localhost:8080/media/**`)
- Retourne les images avec les bons headers de cache

### 2. Réécriture Next.js (`next.config.ts`)
Ajouté une règle de réécriture pour rediriger automatiquement :
```typescript
async rewrites() {
  return [
    {
      source: "/media/:path*",
      destination: "/api/media/:path*",
    },
  ];
}
```

Cela permet aux URLs `/media/object-images/...` (générées par le backend) d'être automatiquement proxiées vers `/api/media/object-images/...`.

## Architecture

```
Frontend (Next.js)          Backend (Spring)
─────────────────           ────────────────
1. Upload photo
   POST /v1/objets/{id}/photos
                      ───────>  Stocke dans ./data/object-images/
                                Retourne URL: /media/object-images/[uuid]/[file]
                      <───────
2. Affiche image
   <Image src="/media/..." />
   ├─> Réécriture: /media/* → /api/media/*
   └─> Route proxy: /api/media/*
                      ───────>  GET /media/object-images/[uuid]/[file]
                      <───────  [binary image data]
```

## Backend
Le backend est déjà correctement configuré :
- **Stockage** : `./data/object-images/` (configurable via `geofence.images.storage-root`)
- **URLs** : `/media/object-images/` (configurable via `geofence.images.url-path-prefix`)
- **Handler** : `MediaResourceConfig` sert les fichiers statiques via Spring WebFlux

## Après cette correction

**IMPORTANT : Redémarrer le serveur Next.js** pour que la nouvelle configuration `rewrites()` soit prise en compte.

```bash
# Dans le terminal du frontend
# Ctrl+C puis relancer
npm run dev
```

Les images uploadées seront maintenant correctement affichées !

## Test
1. Aller sur http://localhost:3000/objects/new
2. Uploader une photo
3. L'image devrait s'afficher immédiatement dans la liste des photos
4. Vérifier dans la console réseau que `/media/object-images/...` retourne 200 OK

## Fichiers modifiés
- ✅ `/src/app/api/media/[...path]/route.ts` (nouveau)
- ✅ `/next.config.ts` (ajout de `rewrites()`)

# Fix : Chargement infini au clic sur une image

## Problème
Sur la page de détail d'un objet (`/objects/[id]`), lorsqu'on clique sur une image, la page charge indéfiniment sans s'arrêter.

## Cause probable
Le composant Next.js `<Image>` peut parfois interpréter les clics comme des actions de navigation ou de chargement, surtout si l'image est dans un conteneur cliquable ou si elle a été mal configurée.

## Solution appliquée

### Désactivation des événements de pointeur sur les images
**Fichier modifié** : `/src/components/objects/ObjectPhotosUpload.tsx`

Ajout de `pointer-events-none` sur le composant `Image` pour empêcher tout clic accidentel :

```typescript
<Image
  src={photo.url}
  alt={photo.alt ?? p.alt}
  fill
  className="object-cover pointer-events-none"  // ← Ajouté
  sizes="(max-width: 640px) 50vw, 200px"
  unoptimized
/>
```

### Pourquoi ça fonctionne
- `pointer-events-none` désactive tous les événements de souris/touch sur l'image
- L'image reste visible mais n'est plus cliquable
- Le bouton de suppression (trash icon) reste fonctionnel car il est positionné au-dessus avec `absolute`
- L'utilisateur ne peut plus accidentellement cliquer sur l'image elle-même

## Alternative pour affichage en grand

Si vous souhaitez permettre l'affichage des images en grand au clic, il faudrait :

1. **Installer une bibliothèque de lightbox** :
   ```bash
   npm install yet-another-react-lightbox
   ```

2. **Créer un composant wrapper** :
   ```typescript
   import Lightbox from "yet-another-react-lightbox";
   import "yet-another-react-lightbox/styles.css";
   
   // Dans ObjectPhotosUpload
   const [lightboxOpen, setLightboxOpen] = useState(false);
   const [lightboxIndex, setLightboxIndex] = useState(0);
   
   // Wrap l'image
   <div onClick={() => { setLightboxIndex(index); setLightboxOpen(true); }}>
     <Image ... className="cursor-pointer" />
   </div>
   
   <Lightbox
     open={lightboxOpen}
     close={() => setLightboxOpen(false)}
     index={lightboxIndex}
     slides={photos.map(p => ({ src: p.url }))}
   />
   ```

## Test
1. Aller sur http://localhost:3000/objects/[id]
2. Essayer de cliquer sur une image
3. ✅ Rien ne se passe (pas de chargement infini)
4. ✅ Le bouton de suppression (hover sur l'image) fonctionne toujours

## Fichier modifié
- ✅ `/src/components/objects/ObjectPhotosUpload.tsx` - ajout de `pointer-events-none`

"use client";

/** ObjectGallery — photos d'un objet ; un clic les agrandit, les flèches du clavier passent de l'une à l'autre. */

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ObjectPhoto } from "@/types/object-photo";
import { cn } from "@/lib/utils";

export function ObjectGallery({ photos, nom }: { photos: ObjectPhoto[]; nom: string }) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const photoCount = photos.length;
  const currentPhoto = selectedPhotoIndex !== null ? photos[selectedPhotoIndex] : null;

  const handlePrevious = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedPhotoIndex((i) => (i === null ? null : (i - 1 + photoCount) % photoCount));
  }, [photoCount, setSelectedPhotoIndex]);

  const handleNext = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedPhotoIndex((i) => (i === null ? null : (i + 1) % photoCount));
  }, [photoCount, setSelectedPhotoIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;
      if (e.key === "ArrowLeft") handlePrevious();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, handlePrevious, handleNext]);

  if (photoCount === 0) return null;
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <button key={photo.id} type="button" onClick={() => setSelectedPhotoIndex(index)} aria-label={tr("Agrandir la photo")}
            className={cn("relative overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
              index === 0 ? "col-span-3 aspect-[4/3]" : "aspect-square")}>
            <Image src={photo.url} alt={photo.alt ?? nom} fill className="object-cover" unoptimized />
          </button>
        ))}
      </div>

      {/* Popup de visualisation (Lightbox) */}
      <Dialog open={selectedPhotoIndex !== null} onOpenChange={(open) => !open && setSelectedPhotoIndex(null)}>
        <DialogContent className="max-w-5xl p-0 bg-transparent border-none shadow-none focus-visible:outline-none">
          <DialogTitle className="sr-only">{tr("Visualisation de la photo")}</DialogTitle>
          <DialogDescription className="sr-only">{tr("Vue agrandie de la photo de l'objet")}</DialogDescription>
          {currentPhoto && (
            <div className="relative w-full h-[85vh] flex items-center justify-center group/lightbox">
              <button 
                onClick={() => setSelectedPhotoIndex(null)}
                className="absolute top-0 right-0 z-50 p-2 text-white bg-black/50 hover:bg-black/80 rounded-full m-2 transition-colors"
                aria-label={tr("Fermer")}
              >
                <X className="size-5" />
              </button>

              {photos.length > 1 && (
                <>
                  <button
                    onClick={handlePrevious}
                    className="absolute left-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label={tr("Photo précédente")}
                  >
                    <ChevronLeft className="size-8" />
                  </button>

                  <button
                    onClick={handleNext}
                    className="absolute right-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label={tr("Photo suivante")}
                  >
                    <ChevronRight className="size-8" />
                  </button>

                  <div className="absolute top-4 left-4 z-50 px-3 py-1 text-sm text-white bg-black/50 rounded-full backdrop-blur-sm">
                    {selectedPhotoIndex! + 1} / {photos.length}
                  </div>
                </>
              )}

              <div className="relative w-full h-full">
                <Image
                  src={currentPhoto.url}
                  alt={currentPhoto.alt ?? nom}
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

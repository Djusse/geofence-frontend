"use client";

import { tr } from "@/i18n/tr";
import { useCallback, useState } from "react";
import objectPhotosService from "@/lib/object-photos-service";
import type { ObjectPhoto, ObjectPhotosManifest } from "@/types/object-photo";

export function useObjectPhotos() {
  const [photosByObjectId, setPhotosByObjectId] = useState<ObjectPhotosManifest>({});
  const [loadingObjectIds, setLoadingObjectIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const refreshPhotos = useCallback(async (objectId: string) => {
    setLoadingObjectIds((current) => new Set(current).add(objectId));
    setError(null);
    try {
      const photos = await objectPhotosService.listPhotos(objectId);
      setPhotosByObjectId((current) => ({ ...current, [objectId]: photos }));
    } catch (e) {
      setError(e instanceof Error ? e.message : tr("Erreur inconnue"));
    } finally {
      setLoadingObjectIds((current) => {
        const next = new Set(current);
        next.delete(objectId);
        return next;
      });
    }
  }, []);

  function getPhotos(objectId: string): ObjectPhoto[] {
    return (photosByObjectId[objectId] ?? []).sort((a, b) => a.order - b.order);
  }

  const uploadPhotos = useCallback(
    async (objectId: string, files: File[]) => {
      setError(null);
      const uploaded: ObjectPhoto[] = [];
      for (const file of files) {
        uploaded.push(await objectPhotosService.uploadPhoto(objectId, file));
      }
      setPhotosByObjectId((prev) => ({
        ...prev,
        [objectId]: [...(prev[objectId] ?? []), ...uploaded].sort(
          (a, b) => a.order - b.order
        ),
      }));
    },
    []
  );

  const deletePhoto = useCallback(async (objectId: string, photoId: string) => {
    setError(null);
    await objectPhotosService.deletePhoto(objectId, photoId);
    setPhotosByObjectId((prev) => {
      const next = { ...prev };
      const remaining = (next[objectId] ?? []).filter((photo) => photo.id !== photoId);
      if (remaining.length === 0) {
        delete next[objectId];
      } else {
        next[objectId] = remaining;
      }
      return next;
    });
  }, []);

  return {
    photosByObjectId,
    getPhotos,
    refreshPhotos,
    uploadPhotos,
    deletePhoto,
    isLoading: loadingObjectIds.size > 0,
    error,
  };
}

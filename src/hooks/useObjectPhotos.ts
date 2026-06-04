"use client";

import { useCallback, useEffect, useState } from "react";
import type { ObjectPhoto, ObjectPhotosManifest } from "@/types/object-photo";

export function useObjectPhotos() {
  const [photosByObjectId, setPhotosByObjectId] = useState<ObjectPhotosManifest>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshPhotos = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/object-photos", { cache: "no-store" });
      if (!res.ok) throw new Error("Impossible de charger les photos");
      const data = (await res.json()) as ObjectPhotosManifest;
      setPhotosByObjectId(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPhotos();
  }, [refreshPhotos]);

  function getPhotos(objectId: string): ObjectPhoto[] {
    return (photosByObjectId[objectId] ?? []).sort((a, b) => a.order - b.order);
  }

  const uploadPhotos = useCallback(
    async (objectId: string, files: File[]) => {
      const formData = new FormData();
      formData.append("objectId", objectId);
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/object-photos", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        photos?: ObjectPhoto[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "Échec de l'upload");
      }

      if (data.photos) {
        setPhotosByObjectId((prev) => ({
          ...prev,
          [objectId]: data.photos!,
        }));
      } else {
        await refreshPhotos();
      }
    },
    [refreshPhotos]
  );

  const deletePhoto = useCallback(
    async (objectId: string, photoId: string) => {
      const res = await fetch("/api/object-photos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectId, photoId }),
      });

      const data = (await res.json()) as {
        photos?: ObjectPhoto[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "Échec de la suppression");
      }

      if (data.photos) {
        setPhotosByObjectId((prev) => {
          const next = { ...prev };
          if (data.photos!.length === 0) {
            delete next[objectId];
          } else {
            next[objectId] = data.photos!;
          }
          return next;
        });
      } else {
        await refreshPhotos();
      }
    },
    [refreshPhotos]
  );

  return {
    photosByObjectId,
    getPhotos,
    refreshPhotos,
    uploadPhotos,
    deletePhoto,
    isLoading,
    error,
  };
}

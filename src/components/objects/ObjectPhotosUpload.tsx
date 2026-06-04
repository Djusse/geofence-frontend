"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ObjectPhoto } from "@/types/object-photo";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

interface ObjectPhotosUploadProps {
  objectId: string;
  photos: ObjectPhoto[];
  isLoading?: boolean;
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (photoId: string) => Promise<void>;
  className?: string;
  compact?: boolean;
}

export function ObjectPhotosUpload({
  objectId,
  photos,
  isLoading = false,
  onUpload,
  onDelete,
  className,
  compact = false,
}: ObjectPhotosUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    setError(null);
    setUploading(true);
    try {
      await onUpload(files);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'upload");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleDelete(photoId: string) {
    setError(null);
    setDeletingId(photoId);
    try {
      await onDelete(photoId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la suppression");
    } finally {
      setDeletingId(null);
    }
  }

  const busy = uploading || isLoading;

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-slate-50/80 space-y-3",
        compact ? "p-3" : "p-4",
        className
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">Photos</p>
          <p className="text-xs text-muted-foreground">
            {photos.length === 0
              ? "Ajoutez une ou plusieurs images depuis votre appareil."
              : `${photos.length} photo${photos.length > 1 ? "s" : ""}`}
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            id={`photos-upload-${objectId}`}
            disabled={busy}
            onChange={(e) => void handleFilesSelected(e.target.files)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <Upload className="size-3.5" aria-hidden />
            )}
            Ajouter des photos
          </Button>
        </div>
      </div>

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      {photos.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group/photo relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <Image
                src={photo.url}
                alt={photo.alt ?? "Photo de l'objet"}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 200px"
                unoptimized
              />
              <button
                type="button"
                onClick={() => void handleDelete(photo.id)}
                disabled={deletingId === photo.id || busy}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-md bg-black/55 text-white opacity-0 transition-opacity group-hover/photo:opacity-100 focus-visible:opacity-100 disabled:opacity-50"
                aria-label="Supprimer cette photo"
              >
                {deletingId === photo.id ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                ) : (
                  <Trash2 className="size-3.5" aria-hidden />
                )}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-white py-8 text-center transition-colors hover:border-slate-300 hover:bg-slate-50/50 disabled:opacity-50"
        >
          <ImagePlus className="size-8 text-slate-300" aria-hidden />
          <span className="text-xs text-muted-foreground px-4">
            Cliquez pour choisir des images (JPG, PNG, WebP, GIF — max 5 Mo)
          </span>
        </button>
      )}
    </div>
  );
}

export default ObjectPhotosUpload;

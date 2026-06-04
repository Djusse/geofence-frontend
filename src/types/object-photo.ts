/** Photo associée à un objet surveillé (upload fichier uniquement) */

export interface ObjectPhoto {
  id: string;
  objectId: string;
  /** Chemin public, ex. /object-photos/obj-1/abc.jpg */
  url: string;
  filename: string;
  alt?: string;
  uploadedAt: string;
  order: number;
}

export type ObjectPhotosManifest = Record<string, ObjectPhoto[]>;

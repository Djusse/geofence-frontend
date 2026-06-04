import fs from "fs";
import path from "path";
import type { ObjectPhoto, ObjectPhotosManifest } from "@/types/object-photo";

const DATA_DIR = path.join(process.cwd(), "data");
const MANIFEST_FILE = path.join(DATA_DIR, "object-photos.json");
export const PHOTOS_PUBLIC_DIR = path.join(process.cwd(), "public", "object-photos");

export function readPhotosManifest(): ObjectPhotosManifest {
  try {
    if (!fs.existsSync(MANIFEST_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(MANIFEST_FILE, "utf-8");
    return JSON.parse(raw) as ObjectPhotosManifest;
  } catch {
    return {};
  }
}

export function writePhotosManifest(manifest: ObjectPhotosManifest): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(MANIFEST_FILE, `${JSON.stringify(manifest, null, 2)}\n`, "utf-8");
}

export function getPhotosForObject(objectId: string): ObjectPhoto[] {
  const manifest = readPhotosManifest();
  return (manifest[objectId] ?? []).sort((a, b) => a.order - b.order);
}

export function addPhotosToObject(
  objectId: string,
  entries: Omit<ObjectPhoto, "objectId">[]
): ObjectPhoto[] {
  const manifest = readPhotosManifest();
  const existing = manifest[objectId] ?? [];
  const next = [
    ...existing,
    ...entries.map((e) => ({ ...e, objectId })),
  ].sort((a, b) => a.order - b.order);
  manifest[objectId] = next;
  writePhotosManifest(manifest);
  return next;
}

export function ensureObjectPhotoDir(objectId: string): string {
  const dir = path.join(PHOTOS_PUBLIC_DIR, objectId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function removePhotoFromObject(
  objectId: string,
  photoId: string
): ObjectPhoto[] | null {
  const manifest = readPhotosManifest();
  const existing = manifest[objectId];
  if (!existing) return null;

  const photo = existing.find((p) => p.id === photoId);
  if (!photo) return null;

  const filePath = path.join(PHOTOS_PUBLIC_DIR, objectId, photo.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  const next = existing
    .filter((p) => p.id !== photoId)
    .map((p, index) => ({ ...p, order: index }));
  if (next.length === 0) {
    delete manifest[objectId];
  } else {
    manifest[objectId] = next;
  }
  writePhotosManifest(manifest);
  return next;
}

export const OBJECT_PHOTO_ALLOWED_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
]);

export const OBJECT_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const OBJECT_PHOTO_MAX_PER_OBJECT = 20;

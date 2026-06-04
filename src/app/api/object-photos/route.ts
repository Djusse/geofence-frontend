import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  addPhotosToObject,
  ensureObjectPhotoDir,
  OBJECT_PHOTO_ALLOWED_EXT,
  OBJECT_PHOTO_MAX_BYTES,
  OBJECT_PHOTO_MAX_PER_OBJECT,
  readPhotosManifest,
  removePhotoFromObject,
} from "@/lib/object-photos-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const manifest = readPhotosManifest();
  return NextResponse.json(manifest);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const objectId = formData.get("objectId");

    if (typeof objectId !== "string" || !objectId.trim()) {
      return NextResponse.json(
        { error: "Identifiant d'objet requis." },
        { status: 400 }
      );
    }

    const id = objectId.trim();
    const files = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Aucun fichier sélectionné." },
        { status: 400 }
      );
    }

    const manifest = readPhotosManifest();
    const existingCount = (manifest[id] ?? []).length;
    if (existingCount + files.length > OBJECT_PHOTO_MAX_PER_OBJECT) {
      return NextResponse.json(
        {
          error: `Maximum ${OBJECT_PHOTO_MAX_PER_OBJECT} photos par objet.`,
        },
        { status: 400 }
      );
    }

    const destDir = ensureObjectPhotoDir(id);
    let order = existingCount;
    const entries: Parameters<typeof addPhotosToObject>[1] = [];

    for (const file of files) {
      const ext = path.extname(file.name).toLowerCase();
      if (!OBJECT_PHOTO_ALLOWED_EXT.has(ext)) {
        return NextResponse.json(
          { error: `Format non supporté : ${ext || "(sans extension)"}` },
          { status: 400 }
        );
      }
      if (file.size > OBJECT_PHOTO_MAX_BYTES) {
        return NextResponse.json(
          { error: `Fichier trop volumineux (max 5 Mo) : ${file.name}` },
          { status: 400 }
        );
      }

      const uid = crypto.randomUUID().slice(0, 8);
      const filename = `${uid}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(path.join(destDir, filename), buffer);

      const baseName = path.basename(file.name, ext);
      entries.push({
        id: `photo-${id}-${uid}`,
        url: `/object-photos/${id}/${filename}`,
        filename,
        alt: baseName || undefined,
        uploadedAt: new Date().toISOString(),
        order: order++,
      });
    }

    const photos = addPhotosToObject(id, entries);
    return NextResponse.json({ objectId: id, photos });
  } catch {
    return NextResponse.json(
      { error: "Échec de l'upload des photos." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as {
      objectId?: string;
      photoId?: string;
    };
    const { objectId, photoId } = body;

    if (!objectId?.trim() || !photoId?.trim()) {
      return NextResponse.json(
        { error: "objectId et photoId requis." },
        { status: 400 }
      );
    }

    const photos = removePhotoFromObject(objectId.trim(), photoId.trim());
    if (photos === null) {
      return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
    }

    return NextResponse.json({ objectId: objectId.trim(), photos });
  } catch {
    return NextResponse.json(
      { error: "Échec de la suppression." },
      { status: 500 }
    );
  }
}

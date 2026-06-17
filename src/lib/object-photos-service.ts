/**
 * Object photos API — /v1/objets/{id}/photos
 */

import apiClient from "./api-client";
import type { ObjectPhoto } from "@/types/object-photo";

interface PhotoObjetApi {
  id: string;
  objectId: string;
  url: string;
  filename: string;
  alt?: string | null;
  uploadedAt: string;
  order: number;
}

function mapPhoto(photo: PhotoObjetApi): ObjectPhoto {
  return {
    id: photo.id,
    objectId: photo.objectId,
    url: photo.url,
    filename: photo.filename,
    alt: photo.alt ?? undefined,
    uploadedAt: photo.uploadedAt,
    order: photo.order,
  };
}

const objectPhotosService = {
  async listPhotos(objetId: string): Promise<ObjectPhoto[]> {
    const { data } = await apiClient.get<PhotoObjetApi[]>(
      `/objets/${objetId}/photos`
    );
    return data.map(mapPhoto).sort((a, b) => a.order - b.order);
  },

  async uploadPhoto(objetId: string, file: File): Promise<ObjectPhoto> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post<PhotoObjetApi>(
      `/objets/${objetId}/photos`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return mapPhoto(data);
  },

  async deletePhoto(objetId: string, photoId: string): Promise<void> {
    await apiClient.delete(`/objets/${objetId}/photos/${photoId}`);
  },
};

export default objectPhotosService;

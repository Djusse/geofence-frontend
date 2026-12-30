"use client";

import { tr } from "@/i18n/tr";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { GeospatialEditMode } from "./GeospatialEditorMap";
import type { LatLng } from "./GeospatialMap";

const MapComponent = dynamic(
  () => import("./GeospatialEditorMap").then((mod) => mod.GeospatialEditorMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/30 text-muted-foreground"
        style={{ height: 320 }}
      >
        <Loader2 className="size-6 animate-spin text-primary" />
        <span className="text-xs font-medium">{tr("Chargement de la carte…")}</span>
      </div>
    ),
  }
);

interface GeospatialEditorMapWrapperProps {
  mode: GeospatialEditMode;
  centre?: LatLng;
  rayonMetres?: number;
  polygonePoints?: LatLng[];
  trajetPoints?: LatLng[];
  onMapClick?: (point: LatLng) => void;
  onMovePoint?: (index: number, point: LatLng) => void;
  hauteur?: number;
}

export function GeospatialEditorMapWrapper(props: GeospatialEditorMapWrapperProps) {
  return <MapComponent {...props} />;
}

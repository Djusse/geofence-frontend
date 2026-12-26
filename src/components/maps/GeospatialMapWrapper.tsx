"use client";

import { tr } from "@/i18n/tr";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { ZoneConfig, RouteConfig, LatLng } from "./GeospatialMap";

const MapComponent = dynamic(
  () => import("./GeospatialMap").then((mod) => mod.GeospatialMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full flex flex-col items-center justify-center bg-muted/30 border border-dashed rounded-xl gap-2 text-muted-foreground" style={{ height: 400 }}>
        <Loader2 className="size-6 animate-spin text-primary" />
        <span className="text-xs font-medium">{tr("Chargement de la carte interactive...")}</span>
      </div>
    ),
  }
);

interface GeospatialMapWrapperProps {
  position?: LatLng;
  historiquePositions?: LatLng[];
  zones?: ZoneConfig[];
  routes?: RouteConfig[];
  hauteur?: number;
  interactive?: boolean;
  objetId?: string;
  parametreId?: string;
}

export function GeospatialMapWrapper(props: GeospatialMapWrapperProps) {
  return <MapComponent {...props} />;
}

export default GeospatialMapWrapper;

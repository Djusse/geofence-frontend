"use client";

import { tr } from "@/i18n/tr";
import Image from "next/image";
import { Box, Images } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ObjectPhoto } from "@/types/object-photo";
import { OBJECT_STATUS_DOT } from "@/lib/object-status-ui";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

interface ObjectCardMediaProps {
  photos: ObjectPhoto[];
  objectName: string;
  status: MonitoredObject["status"];
  neutral?: boolean;
  className?: string;
}

export function ObjectCardMedia({
  photos,
  objectName,
  status,
  neutral = false,
  className,
}: ObjectCardMediaProps) {
  const cover = photos[0];
  const extraCount = photos.length > 1 ? photos.length - 1 : 0;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-slate-100",
        // Sur téléphone, une photo absente ne doit pas occuper l'écran.
        cover ? "aspect-[4/3]" : "h-24 sm:aspect-[4/3] sm:h-auto",
        className
      )}
    >
      {cover ? (
        <Image
          src={cover.url}
          alt={cover.alt ?? objectName}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          unoptimized
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
          <Box className="size-8 stroke-[1.25] sm:size-10" aria-hidden />
          <span className="text-[10px] font-medium uppercase tracking-wide">
            {tr("Aucune photo")}
          </span>
        </div>
      )}

      {neutral && (
        <span
          className={cn(
            "absolute left-3 top-3 size-2 rounded-full ring-2 ring-white shadow-sm",
            OBJECT_STATUS_DOT[status]
          )}
          aria-hidden
        />
      )}

      {extraCount > 0 && (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          <Images className="size-3" aria-hidden />
          +{extraCount}
        </span>
      )}
    </div>
  );
}

export default ObjectCardMedia;

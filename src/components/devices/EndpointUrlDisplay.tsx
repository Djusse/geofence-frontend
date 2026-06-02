"use client";

/**
 * EndpointUrlDisplay — measurement URL with copy.
 * Requirements: 7.4, 13.1
 */

import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const DEFAULT_ENDPOINT =
  process.env.NEXT_PUBLIC_MEASUREMENT_URL ??
  `${process.env.NEXT_PUBLIC_API_URL ?? "https://api.geofence.local/v1"}/mesures`;

export interface EndpointUrlDisplayProps {
  objetId?: string;
  url?: string;
}

export function EndpointUrlDisplay({
  objetId,
  url = DEFAULT_ENDPOINT,
}: EndpointUrlDisplayProps) {
  const [copied, setCopied] = useState(false);
  const fullUrl = objetId ? `${url}?objetId=${objetId}` : url;

  function copyUrl() {
    void navigator.clipboard.writeText(fullUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">URL de mesure</CardTitle>
        <CardDescription className="text-xs">
          Envoyez vos mesures en HTTP POST vers cette URL.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/50 font-mono text-xs">
          <span className="flex-1 truncate text-muted-foreground">{fullUrl}</span>
          <button
            type="button"
            onClick={copyUrl}
            className="text-muted-foreground hover:text-foreground p-1 shrink-0"
            aria-label="Copier l'URL"
          >
            {copied ? (
              <CheckCircle2 className="size-4 text-emerald-500" />
            ) : (
              <Copy className="size-4" />
            )}
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

export default EndpointUrlDisplay;

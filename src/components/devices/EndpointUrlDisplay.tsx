"use client";

/**
 * EndpointUrlDisplay — measurement URL with copy.
 * Requirements: 7.4, 13.1
 */

import { copyText } from "@/lib/clipboard";
import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppContent } from "@/hooks/useAppContent";
import { buildMeasurementIngestUrl } from "@/lib/measurement-endpoint";

export interface EndpointUrlDisplayProps {
  objetId?: string;
  cleApi?: string;
  url?: string;
}

export function EndpointUrlDisplay({
  objetId,
  cleApi,
  url,
}: EndpointUrlDisplayProps) {
  const e = useAppContent().devices.endpoint;
  const [copied, setCopied] = useState(false);
  const fullUrl =
    url ??
    (objetId ? buildMeasurementIngestUrl(objetId, cleApi) : buildMeasurementIngestUrl("OBJET_ID", "CLE_API"));

  function copyUrl() {
    void copyText(fullUrl).then((ok) => {
      if (!ok) return;
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{e.title}</CardTitle>
        <CardDescription className="text-xs">{e.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/50 font-mono text-xs">
          <span className="flex-1 truncate text-muted-foreground">{fullUrl}</span>
          <button
            type="button"
            onClick={copyUrl}
            className="text-muted-foreground hover:text-foreground p-1 shrink-0"
            aria-label={e.copyUrl}
          >
            {copied ? (
              <CheckCircle2 className="size-4 text-[#f35704]" />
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

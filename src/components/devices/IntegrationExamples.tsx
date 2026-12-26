"use client";

/**
 * IntegrationExamples — code snippets for device integration.
 * Requirements: 7.6, 13.2
 */

import { localizeCode } from "@/i18n/code-en";
import { useState } from "react";
import { Code2, Terminal } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppContent } from "@/hooks/useAppContent";
import { buildMeasurementIngestUrl } from "@/lib/measurement-endpoint";

export interface IntegrationExamplesProps {
  cleApi: string;
  objetId?: string;
  endpointUrl?: string;
}

function buildExamples(cleApi: string, endpointUrl: string) {
  const body = localizeCode(`{"parametreId": "VOTRE_PARAMETRE_ID", "valeur": 23.5, "timestamp": "2026-05-26T12:00:00Z"}`);

  return {
    curl: `curl -X POST "${endpointUrl}" \\
  -H "Content-Type: application/json" \\
  -d '${body}'`,

    javascript: `const response = await fetch("${endpointUrl}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${body.replace(/'/g, "")}),
});
const data = await response.json();`,

    python: `import requests

response = requests.post(
    "${endpointUrl}",
    json=${body.replace(/'/g, '"')},
)
print(response.status_code, response.json())`,

    java: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${endpointUrl}"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString(
        "${body.replace(/"/g, '\\"')}"
    ))
    .build();
HttpResponse<String> response = client.send(request, BodyHandlers.ofString());`,
  };
}

export function IntegrationExamples({
  cleApi,
  objetId,
  endpointUrl,
}: IntegrationExamplesProps) {
  const intg = useAppContent().devices.integration;
  const [lang, setLang] = useState("curl");
  const resolvedEndpoint =
    endpointUrl ??
    (objetId ? buildMeasurementIngestUrl(objetId, cleApi) : buildMeasurementIngestUrl("OBJET_ID", cleApi));
  const examples = buildExamples(cleApi, resolvedEndpoint);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Code2 className="size-4" aria-hidden />
          {intg.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={lang} onValueChange={setLang}>
          <TabsList className="h-8 mb-3">
            <TabsTrigger value="curl" className="text-xs gap-1 px-2">
              <Terminal className="size-3" /> cURL
            </TabsTrigger>
            <TabsTrigger value="javascript" className="text-xs px-2">
              JS
            </TabsTrigger>
            <TabsTrigger value="python" className="text-xs px-2">
              Python
            </TabsTrigger>
            <TabsTrigger value="java" className="text-xs px-2">
              Java
            </TabsTrigger>
          </TabsList>
          {(["curl", "javascript", "python", "java"] as const).map((key) => (
            <TabsContent key={key} value={key}>
              <pre className="text-[11px] bg-muted rounded-lg p-3 overflow-x-auto text-muted-foreground whitespace-pre-wrap break-all">
                {examples[key]}
              </pre>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default IntegrationExamples;

"use client";

import { useState } from "react";
import { API_CODE_EXAMPLES } from "@/lib/marketing-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const LANGAGES = [
  { id: "curl", label: "cURL" },
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
] as const;

type LangageId = (typeof LANGAGES)[number]["id"];

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs sm:text-sm leading-relaxed">
      <code>{code}</code>
    </pre>
  );
}

export function ApiDocumentationContent() {
  const api = useMarketingContent().pages.api;
  const [sectionActive, setSectionActive] = useState<string>("introduction");
  const [langage, setLangage] = useState<LangageId>("curl");

  const code =
    API_CODE_EXAMPLES.mesure[langage as keyof typeof API_CODE_EXAMPLES.mesure];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <Badge variant="secondary" className="mb-3">
          {api.badge}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{api.title}</h1>
        <p className="mt-4 text-muted-foreground max-w-2xl">{api.description}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav
          className="lg:sticky lg:top-20 lg:self-start flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0"
          aria-label={api.navLabel}
        >
          {api.sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSectionActive(s.id)}
              className={cn(
                "text-left text-sm px-3 py-2 rounded-lg whitespace-nowrap transition-colors",
                sectionActive === s.id
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {s.titre}
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-8">
          {sectionActive === "introduction" && (
            <article className="prose prose-sm dark:prose-invert max-w-none">
              <h2 className="text-xl font-semibold">{api.introduction.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{api.introduction.body}</p>
            </article>
          )}

          {sectionActive === "authentification" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">{api.auth.title}</h2>
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">{api.auth.jwt.split(" — ")[0]}</strong>
                  {" — "}
                  {api.auth.jwt.split(" — ").slice(1).join(" — ")}
                </p>
                <p>
                  <strong className="text-foreground">{api.auth.deviceKey.split(" — ")[0]}</strong>
                  {" — "}
                  {api.auth.deviceKey.split(" — ").slice(1).join(" — ")}
                </p>
              </div>
            </article>
          )}

          {sectionActive === "mesures" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">{api.measurements.title}</h2>
              <p className="text-sm text-muted-foreground mb-4">{api.measurements.description}</p>
              <Tabs value={langage} onValueChange={(v) => setLangage(v as LangageId)}>
                <TabsList>
                  {LANGAGES.map((l) => (
                    <TabsTrigger key={l.id} value={l.id}>
                      {l.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value={langage} className="mt-4">
                  <CodeBlock code={code} />
                </TabsContent>
              </Tabs>
            </article>
          )}

          {sectionActive === "objets" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">{api.objects.title}</h2>
              <p className="text-sm text-muted-foreground">{api.objects.description}</p>
            </article>
          )}

          {sectionActive === "webhooks" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">{api.webhooks.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                {api.webhooks.description}
              </p>
              <CodeBlock
                code={`{
  "event": "alert.triggered",
  "alertId": "alert-abc",
  "objectId": "obj-123",
  "severity": "warning",
  "message": "Threshold exceeded",
  "triggeredAt": "2026-05-26T10:30:00Z"
}`}
              />
            </article>
          )}

          {sectionActive === "erreurs" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">{api.errors.title}</h2>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">{api.errors.codeColumn}</th>
                      <th className="text-left p-3 font-medium">{api.errors.meaningColumn}</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {api.errors.rows.map((row) => (
                      <tr key={row.code} className="border-b last:border-0">
                        <td className="p-3 font-mono text-foreground">{row.code}</td>
                        <td className="p-3">{row.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { API_CODE_EXAMPLES, API_SECTIONS } from "@/lib/marketing-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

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
  const [sectionActive, setSectionActive] = useState<string>("introduction");
  const [langage, setLangage] = useState<LangageId>("curl");

  const code =
    API_CODE_EXAMPLES.mesure[langage as keyof typeof API_CODE_EXAMPLES.mesure];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <Badge variant="secondary" className="mb-3">
          API REST v1
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Documentation API
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl">
          Intégrez Geofence à vos dispositifs et applications. Authentification JWT ou clé
          API dispositif, format JSON, webhooks pour les alertes plateforme.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav
          className="lg:sticky lg:top-20 lg:self-start flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0"
          aria-label="Sections de la documentation"
        >
          {API_SECTIONS.map((s) => (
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
              <h2 className="text-xl font-semibold">Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                L&apos;API Geofence expose des endpoints REST sous{" "}
                <code className="text-foreground bg-muted px-1 rounded">
                  https://api.geofence.io/v1
                </code>
                . Toutes les requêtes utilisent JSON et HTTPS. Les réponses paginées incluent
                les champs <code className="bg-muted px-1 rounded">total</code>,{" "}
                <code className="bg-muted px-1 rounded">page</code> et{" "}
                <code className="bg-muted px-1 rounded">items</code>.
              </p>
            </article>
          )}

          {sectionActive === "authentification" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">Authentification</h2>
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">JWT (utilisateurs)</strong> — Obtenez un
                  token via <code className="bg-muted px-1 rounded">POST /auth/login</code> et
                  passez-le dans l&apos;en-tête{" "}
                  <code className="bg-muted px-1 rounded">Authorization: Bearer TOKEN</code>.
                </p>
                <p>
                  <strong className="text-foreground">Clé API dispositif</strong> — Chaque
                  dispositif possède une clé dédiée pour envoyer des mesures sans session
                  utilisateur.
                </p>
              </div>
            </article>
          )}

          {sectionActive === "mesures" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">Envoyer une mesure</h2>
              <p className="text-sm text-muted-foreground mb-4">
                <code className="bg-muted px-1 rounded">POST /v1/measurements</code> — Corps
                JSON avec parameterId, value et timestamp ISO 8601.
              </p>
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
              <h2 className="text-xl font-semibold mb-4">Objets</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>
                  <code className="bg-muted px-1 rounded">GET /v1/objects</code> — Liste paginée
                </li>
                <li>
                  <code className="bg-muted px-1 rounded">POST /v1/objects</code> — Créer un objet
                </li>
                <li>
                  <code className="bg-muted px-1 rounded">GET /v1/objects/:id</code> — Détail
                </li>
              </ul>
            </article>
          )}

          {sectionActive === "webhooks" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">Webhooks</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Les plateformes configurent une URL webhook pour recevoir les alertes en POST.
                Chaque payload est signé avec HMAC-SHA256 via l&apos;en-tête{" "}
                <code className="bg-muted px-1 rounded">X-Geofence-Signature</code>. En cas
                d&apos;échec, 2 nouvelles tentatives sont effectuées avant notification admin.
              </p>
              <CodeBlock
                code={`{
  "event": "alert.triggered",
  "alertId": "alert-abc",
  "objectId": "obj-123",
  "severity": "warning",
  "message": "Seuil dépassé",
  "triggeredAt": "2026-05-26T10:30:00Z"
}`}
              />
            </article>
          )}

          {sectionActive === "erreurs" && (
            <article>
              <h2 className="text-xl font-semibold mb-4">Codes d&apos;erreur</h2>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">Code</th>
                      <th className="text-left p-3 font-medium">Signification</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {[
                      ["400", "Requête invalide — vérifiez le corps JSON"],
                      ["401", "Non authentifié — token ou clé API manquant"],
                      ["403", "Accès refusé — permissions insuffisantes"],
                      ["404", "Ressource introuvable"],
                      ["429", "Limite de débit dépassée"],
                      ["500", "Erreur serveur — réessayez plus tard"],
                    ].map(([code, desc]) => (
                      <tr key={code} className="border-b last:border-0">
                        <td className="p-3 font-mono text-foreground">{code}</td>
                        <td className="p-3">{desc}</td>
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

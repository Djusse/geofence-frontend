"use client";

import { tr } from "@/i18n/tr";
import { CheckCircle2 } from "lucide-react";

import { JsonBlock, MethodBadge } from "@/components/marketing/api-doc-ui";

export interface ApiDocEndpointRow {
  method: string;
  path: string;
  description: string;
  auth?: string;
}

export interface ApiDocFieldRow {
  name: string;
  type: string;
  required?: boolean;
  optional?: boolean;
  default?: string;
  description: string;
}

interface EndpointListSectionProps {
  title: string;
  subtitle: string;
  endpoints: ApiDocEndpointRow[];
  queryParams?: ApiDocFieldRow[];
  exampleLabel?: string;
  exampleBody?: string;
  notes?: string[];
}

export function EndpointListSection({
  title,
  subtitle,
  endpoints,
  queryParams,
  exampleLabel,
  exampleBody,
  notes,
}: EndpointListSectionProps) {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="gf-display text-3xl font-semibold">{title}</h2>
        <p className="text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#061939]/12">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-[#eef1f5]">
              <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground w-24">
                {tr("Méthode")}
              </th>
              <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">
                Endpoint
              </th>
              <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">
                {tr("Description")}
              </th>
              <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground w-36">
                {tr("Auth")}
              </th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((row) => (
              <tr key={`${row.method}-${row.path}`} className="border-b last:border-0 hover:bg-[#f6f7f9]">
                <td className="p-3">
                  <MethodBadge method={row.method} />
                </td>
                <td className="p-3 font-mono text-xs">{row.path}</td>
                <td className="p-3 text-muted-foreground">{row.description}</td>
                <td className="p-3 text-xs text-muted-foreground">{row.auth}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {queryParams && queryParams.length > 0 && (
        <div className="rounded-2xl border border-[#061939]/12 bg-card p-5 space-y-3">
          <p className="text-sm font-semibold">{tr("Paramètres de requête")}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-3 text-xs text-muted-foreground">{tr("Nom")}</th>
                  <th className="text-left py-2 pr-3 text-xs text-muted-foreground">{tr("Type")}</th>
                  <th className="text-left py-2 text-xs text-muted-foreground">{tr("Description")}</th>
                </tr>
              </thead>
              <tbody>
                {queryParams.map((param) => (
                  <tr key={param.name} className="border-b last:border-0">
                    <td className="py-2 pr-3 font-mono text-xs">{param.name}</td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground">
                      {param.type}
                      {param.default ? tr(" (déf. {0})", param.default) : ""}
                      {param.optional ? " · optionnel" : param.required ? " · requis" : ""}
                    </td>
                    <td className="py-2 text-xs text-muted-foreground">{param.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {exampleBody && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {exampleLabel ?? tr("Exemple de corps JSON")}
          </p>
          <JsonBlock code={exampleBody} />
        </div>
      )}

      {notes && notes.length > 0 && (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-[#f35704] shrink-0 mt-0.5" />
              {note}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface SimpleDocSectionProps {
  title: string;
  subtitle: string;
  endpoint: string;
  method?: string;
  auth?: string;
  requestBody?: string;
  responseBody?: string;
  notes?: string[];
}

export function SimpleDocSection({
  title,
  subtitle,
  endpoint,
  method = "POST",
  auth,
  requestBody,
  responseBody,
  notes,
}: SimpleDocSectionProps) {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="gf-display text-3xl font-semibold">{title}</h2>
        <p className="text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>
      </div>

      <div className="rounded-2xl border border-[#061939]/12 bg-card overflow-hidden">
        <div className="p-5 border-b border-[#061939]/12 bg-[#f6f7f9] space-y-2">
          <div className="flex items-center gap-2">
            <MethodBadge method={method} />
            <code className="text-sm font-mono">{endpoint}</code>
          </div>
          {auth && <p className="text-xs text-muted-foreground">{auth}</p>}
        </div>
        {(requestBody || responseBody) && (
          <div className="p-5 grid gap-4 sm:grid-cols-2">
            {requestBody && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {tr("Requête")}
                </p>
                <JsonBlock code={requestBody} />
              </div>
            )}
            {responseBody && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {tr("Réponse")}
                </p>
                <JsonBlock code={responseBody} />
              </div>
            )}
          </div>
        )}
      </div>

      {notes && notes.length > 0 && (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-[#f35704] shrink-0 mt-0.5" />
              {note}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

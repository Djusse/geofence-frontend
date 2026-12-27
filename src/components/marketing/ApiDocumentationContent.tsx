"use client";

import { tr } from "@/i18n/tr";
import { useRef, useState } from "react";
import { API_CODE_EXAMPLES } from "@/lib/marketing-content";
import {
  API_DOC_ENDPOINTS,
  buildMarkdown,
  buildOpenApiJson,
  downloadTextFile,
} from "@/lib/api-doc-export";
import { MarketingPageBanner } from "@/components/marketing/MarketingPageBanner";
import { MARKETING_CTA_LG } from "@/lib/marketing-theme";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import { CodeBlock, JsonBlock, MethodBadge } from "@/components/marketing/api-doc-ui";
import { EndpointListSection } from "@/components/marketing/api-doc-endpoint-section";
import {
  Code2,
  Download,
  Key,
  Send,
  Layers,
  Webhook,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Zap,
  UserPlus,
  ChevronRight,
  History,
  Route,
  Workflow,
  FileDown,
} from "lucide-react";

const LANGAGES = [
  { id: "curl", label: "cURL" },
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
] as const;

type LangageId = (typeof LANGAGES)[number]["id"];

// ── Sub-components ────────────────────────────────────────────────────────────

function InfoBox({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "warning" | "tip" }) {
  const styles = {
    default: "border-[#0F172A]/20 bg-[#eef1f5]",
    warning: "border-[#FF6B00]/60 bg-white",
    tip: "border-[#0F172A]/12 bg-[#f6f7f9]",
  };
  return (
    <div className={cn("rounded-2xl border px-5 py-4 text-[15px] leading-relaxed", styles[variant])}>
      {children}
    </div>
  );
}

function SectionIcon({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f1f3f7] text-[#FF6B00]">
      <Icon className="size-6" strokeWidth={1.75} />
    </div>
  );
}

function FieldTable({ fields }: { fields: Array<{ field: string; type?: string; required?: boolean; optional?: boolean; default?: string; description: string }> }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#0F172A]/12">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-[#eef1f5]">
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">{tr("Champ")}</th>
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">{tr("Type")}</th>
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">{tr("Description")}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((f, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-[#eef1f5] transition-colors">
              <td className="p-3 font-mono text-xs text-foreground">{f.field}</td>
              <td className="p-3">
                {f.type && <span className="font-mono text-xs text-primary">{f.type}</span>}
                {f.required && <Badge variant="secondary" className="ml-1 text-xs py-0">requis</Badge>}
                {f.optional && <Badge variant="outline" className="ml-1 text-xs py-0">optionnel</Badge>}
                {f.default && <span className="ml-1 text-xs text-muted-foreground">{tr("défaut: ")}{f.default}</span>}
              </td>
              <td className="p-3 text-sm text-muted-foreground">{f.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
      <SectionIcon icon={Icon} />
      <div>
        <h2 className="gf-display text-3xl font-semibold">{title}</h2>
        {subtitle && <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}

function LangageTabs({ value, onChange, children }: { value: LangageId; onChange: (v: LangageId) => void; children: React.ReactNode }) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as LangageId)}>
      <TabsList className="gap-1 group-data-horizontal/tabs:h-auto rounded-full bg-white p-1 ring-1 ring-[#0F172A]/12">
        {LANGAGES.map((l) => (
          <TabsTrigger key={l.id} value={l.id} className="h-auto rounded-full px-4 py-1.5 text-sm font-semibold after:hidden data-active:bg-[#0F172A] data-active:text-white">{l.label}</TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}

/** « POST /v1/… » → « /v1/… » : la méthode est déjà affichée par son badge. */
const withoutMethod = (endpoint: string) => endpoint.replace(/^(GET|POST|PUT|PATCH|DELETE) /, "");

const NAV_GROUPS = [
  { id: "start", sections: ["introduction", "parcours-particulier", "parcours-plateforme", "authentification", "inscription"] },
  { id: "resources", sections: ["objets", "parametres", "appareil", "mesures", "mesures-batch", "historique-mesures", "geospatial", "alertes", "abonnement", "profil", "photos", "export-rapports"] },
  { id: "platform", sections: ["instanciation", "plateforme", "webhooks"] },
  { id: "reference", sections: ["erreurs"] },
] as const satisfies readonly { id: string; sections: readonly string[] }[];

const STEP =
  "flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-[#0F172A]/15 px-5 py-4 text-left transition-colors hover:border-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#FF6B00]";

const heroExample = (baseUrl: string) => `curl -X POST \\
  ${baseUrl}/mesures/{objetId} \\
  -H "X-Api-Key: dev_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "parametreId": "param-uuid-temperature",
    "valeur": 24.5
  }'`;

// ── Main component ────────────────────────────────────────────────────────────

export function ApiDocumentationContent() {
  const api = useMarketingContent().pages.api;
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "/v1").replace(/\/$/, "");
  // Libellés des boutons d'export : traduits via l'i18n, avec repli littéral si
  // une locale ne fournit pas encore la clé (évite un bouton vide à l'écran).
  const exportLabels = api.exportButtons ?? {
    openapi: tr("Télécharger OpenAPI (JSON)"),
    markdown: tr("Télécharger en Markdown"),
    hint: (count: number) =>
      tr("{0} endpoints · importable dans Postman, Insomnia, Swagger UI", count),
  };
  const [sectionActive, setSectionActive] = useState<string>("introduction");
  const [langage, setLangage] = useState<LangageId>("javascript");

  const codeFor = (key: string): string => {
    const ex = API_CODE_EXAMPLES[key as keyof typeof API_CODE_EXAMPLES];
    if (!ex) return "";
    return (ex as Record<string, string>)[langage] ?? "";
  };

  /**
   * Construit et télécharge la documentation dans le format demandé.
   * Aucun appel réseau : le catalogue est embarqué, l'export fonctionne hors ligne.
   */
  const telechargerDocumentation = (format: "openapi" | "markdown") => {
    const options = { baseUrl, title: tr("Yowfencer API"), version: "1.0.0" };
    const date = new Date().toISOString().slice(0, 10);

    if (format === "openapi") {
      downloadTextFile(
        `geofence-openapi-${date}.json`,
        buildOpenApiJson(options),
        "application/json"
      );
      return;
    }
    downloadTextFile(
      `geofence-api-${date}.md`,
      buildMarkdown(options),
      "text/markdown"
    );
  };

  const contentRef = useRef<HTMLDivElement>(null);
  const openSection = (id: string) => {
    setSectionActive(id);
    // Ramène en tête de section si le lecteur était plus bas dans la page
    const top = contentRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) contentRef.current?.scrollIntoView();
  };

  const groups = NAV_GROUPS.map(({ id, sections }) => ({
    id,
    label: api.navGroups[id],
    sections: api.sections.filter((section) => (sections as readonly string[]).includes(section.id)),
  }));
  const ordered = groups.flatMap((group) => group.sections);
  const position = ordered.findIndex((section) => section.id === sectionActive);
  const previous = ordered[position - 1];
  const next = ordered[position + 1];

  return (
    <>
      <MarketingPageBanner
        title={api.title}
        description={api.description}
        aside={
          <div>
            <p className="mb-3 text-sm font-semibold text-white/75">{api.heroExample}</p>
            <div className="rounded-3xl bg-[#1E293B] p-1.5 *:bg-[#040f24]">
              <CodeBlock code={heroExample(baseUrl)} />
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" className={cn(MARKETING_CTA_LG, "cursor-pointer whitespace-nowrap")} onClick={() => telechargerDocumentation("openapi")}>
            <Download className="size-4" aria-hidden />
            {exportLabels.openapi}
          </button>
          <button
            type="button"
            className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/30 px-7 text-base font-semibold transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
            onClick={() => telechargerDocumentation("markdown")}
          >
            <FileDown className="size-4" aria-hidden />
            {exportLabels.markdown}
          </button>
        </div>
        <p className="mt-4 text-sm text-white/70">{exportLabels.hint(API_DOC_ENDPOINTS.length)}</p>
      </MarketingPageBanner>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[230px_1fr] lg:gap-14">
        {/* Mobile : une liste déroulante plutôt que 21 boutons à faire défiler */}
        <label className="block lg:hidden">
          <span className="mb-2 block text-sm font-semibold">{api.navSelect}</span>
          <select
            value={sectionActive}
            onChange={(e) => openSection(e.target.value)}
            className="h-13 w-full rounded-2xl border border-[#0F172A]/25 bg-white px-4 text-base font-semibold"
          >
            {groups.map((group) => (
              <optgroup key={group.id} label={group.label}>
                {group.sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.titre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        <nav
          className="hidden lg:sticky lg:top-28 lg:block lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto"
          aria-label={api.navLabel}
        >
          {groups.map((group) => (
            <div key={group.id} className="mb-7">
              <p className="mb-2 text-sm font-semibold">{group.label}</p>
              <div className="border-l-2 border-[#0F172A]/10">
                {group.sections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => openSection(section.id)}
                    aria-current={sectionActive === section.id ? "true" : undefined}
                    className={cn(
                      "-ml-0.5 block w-full cursor-pointer border-l-2 py-1.5 pl-4 text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-[#FF6B00]",
                      sectionActive === section.id
                        ? "border-[#FF6B00] font-semibold text-[#0F172A]"
                        : "border-transparent text-muted-foreground hover:border-[#0F172A]/40 hover:text-foreground"
                    )}
                  >
                    {section.titre}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Content */}
        <div ref={contentRef} className="min-w-0 scroll-mt-28">

          {/* ── INTRODUCTION ──────────────────────────────────────── */}
          {sectionActive === "introduction" && (
            <section className="space-y-6">
              <SectionHeader icon={Code2} title={api.introduction.title} subtitle={api.introduction.body} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{api.introduction.baseUrl}</p>
                  <code className="block text-sm font-mono text-foreground">{baseUrl}</code>
                  <p className="text-xs text-muted-foreground">{tr("Configurée via la variable d'environnement ")}<code className="font-mono">NEXT_PUBLIC_API_URL</code>.</p>
                </div>
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{api.introduction.format}</p>
                  <code className="block text-sm font-mono text-foreground">{api.introduction.formatValue}</code>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold">{api.introduction.pagination}</p>
                <JsonBlock code={api.introduction.paginationExample} />
              </div>

              {api.introduction.authModes && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                  <p className="text-sm font-semibold">{tr("Modes d'authentification")}</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {api.introduction.authModes.map((mode: { label: string; usage: string }) => (
                      <div key={mode.label} className="rounded-lg bg-[#eef1f5] p-3 space-y-1">
                        <p className="text-xs font-semibold font-mono">{mode.label}</p>
                        <p className="text-xs text-muted-foreground">{mode.usage}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ── PARCOURS PARTICULIER ──────────────────────────────── */}
          {sectionActive === "parcours-particulier" && api.particulierWorkflow && (
            <section className="space-y-6">
              <SectionHeader
                icon={Route}
                title={api.particulierWorkflow.title}
                subtitle={api.particulierWorkflow.subtitle}
              />
              <ol className="space-y-3">
                {api.particulierWorkflow.steps.map((s: { step: number; title: string; endpoint: string }) => (
                  <li
                    key={s.step}
                    className="flex items-start gap-4 rounded-2xl border border-[#0F172A]/12 bg-card p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {s.step}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium text-sm">{s.title}</p>
                      <code className="text-xs font-mono text-muted-foreground break-all">{s.endpoint}</code>
                    </div>
                  </li>
                ))}
              </ol>
              {api.particulierWorkflow.note && (
                <InfoBox variant="tip">{api.particulierWorkflow.note}</InfoBox>
              )}
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("parcoursParticulier")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── PARCOURS PLATEFORME (B2B) ─────────────────────────── */}
          {sectionActive === "parcours-plateforme" && api.plateformeWorkflow && (
            <section className="space-y-6">
              <SectionHeader
                icon={Workflow}
                title={api.plateformeWorkflow.title}
                subtitle={api.plateformeWorkflow.subtitle}
              />
              <ol className="space-y-3">
                {api.plateformeWorkflow.steps.map(
                  (s: { step: number; title: string; endpoint: string; detail?: string }) => (
                    <li
                      key={s.step}
                      className="flex items-start gap-4 rounded-2xl border border-[#0F172A]/12 bg-card p-4"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                        {s.step}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="font-medium text-sm">{s.title}</p>
                        <code className="text-xs font-mono text-muted-foreground break-all">
                          {s.endpoint}
                        </code>
                        {s.detail && (
                          <p className="text-xs text-muted-foreground leading-relaxed">{s.detail}</p>
                        )}
                      </div>
                    </li>
                  )
                )}
              </ol>

              {api.plateformeWorkflow.postInstantiationNote && (
                <InfoBox variant="tip">{api.plateformeWorkflow.postInstantiationNote}</InfoBox>
              )}

              {api.plateformeWorkflow.notes && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-2">
                  {api.plateformeWorkflow.notes.map((note: string, i: number) => (
                    <p key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{note}</span>
                    </p>
                  ))}
                </div>
              )}

              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("parcoursPlateforme")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── AUTHENTIFICATION ──────────────────────────────────── */}
          {sectionActive === "authentification" && (
            <section className="space-y-8">
              <SectionHeader icon={Key} title={api.auth.title} subtitle={api.auth.intro} />

              {/* JWT */}
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                  <Shield className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.auth.jwt.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.auth.jwt.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono text-foreground">{withoutMethod(api.auth.jwt.endpoint)}</code>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Corps de la requête")}</p>
                      <JsonBlock code={api.auth.jwt.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse (200 OK)")}</p>
                      <JsonBlock code={api.auth.jwt.responseBody} />
                    </div>
                  </div>
                  <InfoBox>
                    <p className="font-medium mb-1">{api.auth.jwt.usage}</p>
                    <code className="text-xs font-mono">{api.auth.jwt.usageExample}</code>
                  </InfoBox>
                  <LangageTabs value={langage} onChange={setLangage}>
                    <TabsContent value={langage} className="mt-3">
                      <CodeBlock code={codeFor("login")} />
                    </TabsContent>
                  </LangageTabs>
                  {api.auth.jwt.otherEndpoints && (
                    <div className="overflow-x-auto rounded-lg border border-[#0F172A]/12">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-[#eef1f5]">
                            <th className="text-left p-3 text-xs text-muted-foreground w-24">{tr("Méthode")}</th>
                            <th className="text-left p-3 text-xs text-muted-foreground">Endpoint</th>
                            <th className="text-left p-3 text-xs text-muted-foreground">{tr("Description")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {api.auth.jwt.otherEndpoints.map((row: { method: string; path: string; description: string }) => (
                            <tr key={row.path} className="border-b last:border-0">
                              <td className="p-3"><MethodBadge method={row.method} /></td>
                              <td className="p-3 font-mono text-xs">{row.path}</td>
                              <td className="p-3 text-muted-foreground text-xs">{row.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Clé plateforme B2B */}
              {api.auth.platformKey && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                  <div className="flex items-center gap-3 p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                    <Zap className="w-5 h-5 text-primary" />
                    <div>
                      <h3 className="font-semibold">{api.auth.platformKey.title}</h3>
                      <p className="text-sm text-muted-foreground">{api.auth.platformKey.description}</p>
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <MethodBadge method="POST" />
                      <code className="text-sm font-mono">{withoutMethod(api.auth.platformKey.endpoint)}</code>
                    </div>
                    <InfoBox>
                      <p className="font-medium mb-1">{api.auth.platformKey.usage}</p>
                      <code className="text-xs font-mono">{api.auth.platformKey.usageExample}</code>
                    </InfoBox>
                  </div>
                </div>
              )}

              {/* Clé dispositif */}
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                  <Key className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.auth.deviceKey.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.auth.deviceKey.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <InfoBox variant="tip">
                    <span className="font-medium">{tr(" Où trouver votre clé ? ")}</span>{api.auth.deviceKey.where}
                  </InfoBox>
                  <p className="text-sm font-medium">{api.auth.deviceKey.usage}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{api.auth.deviceKey.method1}</p>
                      <JsonBlock code={api.auth.deviceKey.method1Example} />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{api.auth.deviceKey.method2}</p>
                      <JsonBlock code={api.auth.deviceKey.method2Example} />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ── INSCRIPTION ───────────────────────────────────────── */}
          {sectionActive === "inscription" && api.register && (
            <section className="space-y-6">
              <SectionHeader icon={UserPlus} title={api.register.title} subtitle={api.register.description} />
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono">{withoutMethod(api.register.endpoint)}</code>
                  </div>
                </div>
                <div className="p-5 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Requête")}</p>
                    <JsonBlock code={api.register.requestBody} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse (201)")}</p>
                    <JsonBlock code={api.register.responseBody} />
                  </div>
                </div>
              </div>
              {api.register.notes && (
                <ul className="space-y-2">
                  {api.register.notes.map((note: string) => (
                    <li key={note} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      {note}
                    </li>
                  ))}
                </ul>
              )}
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("register")} />
                </TabsContent>
              </LangageTabs>
              {api.register.verifyEmail && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                  <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                    <div className="flex items-center gap-2">
                      <MethodBadge method="POST" />
                      <code className="text-sm font-mono">{withoutMethod(api.register.verifyEmail.endpoint)}</code>
                    </div>
                  </div>
                  <div className="p-5 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Requête")}</p>
                      <JsonBlock code={api.register.verifyEmail.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse")}</p>
                      <JsonBlock code={api.register.verifyEmail.responseBody} />
                    </div>
                  </div>
                </div>
              )}
              {api.register.resendVerification && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                  <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                    <div className="flex items-center gap-2">
                      <MethodBadge method="POST" />
                      <code className="text-sm font-mono">{withoutMethod(api.register.resendVerification.endpoint)}</code>
                    </div>
                  </div>
                  <div className="p-5 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Requête")}</p>
                      <JsonBlock code={api.register.resendVerification.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse")}</p>
                      <JsonBlock code={api.register.resendVerification.responseBody} />
                    </div>
                  </div>
                </div>
              )}
              {(api.register.verifyEmail || api.register.resendVerification) && (
                <LangageTabs value={langage} onChange={setLangage}>
                  <TabsContent value={langage} className="mt-3">
                    <CodeBlock code={codeFor("verifyEmail")} />
                  </TabsContent>
                </LangageTabs>
              )}
            </section>
          )}

          {/* ── OBJETS ────────────────────────────────────────────── */}
          {sectionActive === "objets" && api.objects && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.objects.title}
                subtitle={api.objects.description}
                endpoints={api.objects.endpoints}
                queryParams={api.objects.queryParams}
                exampleBody={api.objects.createBody}
              />
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Structure objet (réponse)")}</p>
                <JsonBlock code={api.objects.objectStructure} />
              </div>
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("objets")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── PARAMÈTRES ────────────────────────────────────────── */}
          {sectionActive === "parametres" && api.parameters && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.parameters.title}
                subtitle={api.parameters.description}
                endpoints={api.parameters.endpoints}
                notes={api.parameters.notes}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Exemple NUMERIQUE")}</p>
                  <JsonBlock code={api.parameters.createBodyNumeric} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Exemple CHAINE")}</p>
                  <JsonBlock code={api.parameters.createBodyString} />
                </div>
              </div>
              {api.parameters.responseExample && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {tr("Réponse GET (avec derniereValeur)")}
                  </p>
                  <JsonBlock code={api.parameters.responseExample} />
                </div>
              )}
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("parametres")} />
                </TabsContent>
              </LangageTabs>
              <div className="space-y-2">
                <p className="text-sm font-semibold">{tr("Lire la dernière valeur (tous types)")}</p>
                <LangageTabs value={langage} onChange={setLangage}>
                  <TabsContent value={langage} className="mt-3">
                    <CodeBlock code={codeFor("geoPosition")} />
                  </TabsContent>
                </LangageTabs>
              </div>
            </section>
          )}

          {/* ── APPAREIL ──────────────────────────────────────────── */}
          {sectionActive === "appareil" && api.device && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.device.title}
                subtitle={api.device.description}
                endpoints={api.device.endpoints}
                exampleBody={api.device.responseBody}
                notes={api.device.notes}
              />
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("appareil")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── INSTANCIATION ───────────────────────────────────────── */}
          {sectionActive === "instanciation" && (
            <section className="space-y-6">
              <SectionHeader icon={Zap} title={tr("Instanciation B2B & Règles d'Alertes")} subtitle={tr("Création dynamique de dispositifs à partir de templates et configuration fine des règles d'évaluation.")} />
              
              <div className="flex flex-wrap items-center gap-4 bg-[#eef1f5] p-3 rounded-lg border border-[#0F172A]/12 mb-6">
                <div className="flex items-center gap-2">
                  <MethodBadge method="POST" />
                  <code className="text-sm font-mono text-foreground font-semibold">/v1/instances</code>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Key className="w-3.5 h-3.5" />
                  {tr("Authentification : Clé API Plateforme (Bearer ")}<code className="font-mono bg-muted px-1 py-0.5 rounded text-[10px]">gf_org_...</code>)
                </div>
              </div>

              <Tabs defaultValue="global" className="w-full space-y-6">
                <TabsList className="grid w-full grid-cols-3 bg-muted/60 rounded-lg p-1">
                  <TabsTrigger value="global" className="text-xs font-semibold py-2">{tr("1. Payload Global")}</TabsTrigger>
                  <TabsTrigger value="rules" className="text-xs font-semibold py-2">{tr("2. Configuration des Règles")}</TabsTrigger>
                  <TabsTrigger value="measures" className="text-xs font-semibold py-2">{tr("3. Formatage des Mesures")}</TabsTrigger>
                </TabsList>

                {/* TAB 1: PAYLOAD GLOBAL */}
                <TabsContent value="global" className="space-y-6 focus-visible:outline-none">
                  <p className="text-sm text-muted-foreground">
                    {tr("L'instanciation permet à vos applications métiers d'enregistrer programmatiquement un nouvel objet dans Yowfencer sans passer par le dashboard. Elle associe l'objet à l'un de vos templates et génère une clé de dispositif unique.")}
                  </p>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">{tr("Payload d'Instanciation (JSON)")}</p>
                      <JsonBlock code={`{
  "typeObjetId": "81148ec2-f563-4646-b838-d0c05a66fb75", // UUID du template
  "nom": "Camion de Livraison 102", // Nom de l'objet créé
  "identifiantUtilisateur": "usr_client_9821", // Votre ID interne d'utilisateur
  "parametres": [ // Optionnel : Surcharge des règles du template
    {
      "nom": "Niveau carburant",
      "type": "NUMERIC",
      "regles": [
        {
          "type": "SEUIL_SIMPLE",
          "direction": "min",
          "valeur": 20
        }
      ]
    }
  ]
}`} />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">{tr("Réponse retournée (201 Created)")}</p>
                      <JsonBlock code={`{
  "objetId": "39adce46-86f4-4520-819c-d82ea7dfecae",
  "dispositif": {
    "cleAPI": "dev_0wt6p5i1z26lrwwdlqv9",
    "lienEnvoi": "https://api.geofence.io/v1/mesures/39adce46-86f4-4520-819c-d82ea7dfecae?apiKey=dev_0wt6p5i1z26lrwwdlqv9"
  },
  "configurationMobile": {
    "v": 1,
    "schema": "geofence-mobile-config",
    "generatedAt": "2026-07-05T12:00:00.000Z",
    "objet": { "id": "39adce46-86f4-4520-819c-d82ea7dfecae", "nom": "Camion de Livraison 102" },
    "lienEnvoi": "https://api.geofence.io/v1/mesures/39adce46-86f4-4520-819c-d82ea7dfecae?apiKey=dev_0wt6p5i1z26lrwwdlqv9",
    "capteursCatalogue": [
      {
        "capteurId": "gps_position",
        "parametreId": "7d1c0e42-9f3a-4b1e-8a55-c0d3e9f1a201",
        "parametreNom": "Position GPS",
        "type": "GEOSPATIAL",
        "activer": true
      },
      {
        "capteurId": "batterie",
        "parametreId": "0b6f2a91-3c48-4e77-9d10-55aa7b2c4e19",
        "parametreNom": "Niveau batterie",
        "type": "NUMERIQUE",
        "activer": true,
        "unite": "%"
      }
    ],
    "capteursFictifs": [
      {
        "parametreId": "3e5d8c70-1b94-4a6f-bb23-7c8e1d4f9a60",
        "parametreNom": "Statut moteur",
        "type": "CHAINE",
        "activer": true,
        "valeursPossibles": ["EN_MARCHE", "ARRET", "EN_PANNE"]
      }
    ]
  }
}`} />
                    </div>
                  </div>

                  <InfoBox>
                    <p className="font-medium mb-1">{tr("QR pour l'utilisateur final (B2B2C)")}</p>
                    <p className="text-xs">
                      {tr("Encodez ")}<code className="font-mono bg-muted px-1 rounded">configurationMobile</code>{tr(" en QR code dans ")}<strong>{tr("votre application")}</strong>{tr(" (portail client, app mobile métier). L'utilisateur final scanne avec l'app Yowfencer mobile — pas depuis le dashboard admin Yowfencer. Le champ ")}<code className="font-mono bg-muted px-1 rounded">dispositif.lienEnvoi</code>{tr(" seul reste disponible pour une saisie manuelle.")}
                    </p>
                  </InfoBox>

                  <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                    <h4 className="font-semibold text-sm">{tr("Générer un QR PNG à partir de configurationMobile")}</h4>
                    <p className="text-xs text-muted-foreground">
                      {tr("Choisissez la librairie QR de votre stack (qrcode, segno, ZXing…). Le contenu encodé est le JSON sérialisé de ")}<code className="font-mono bg-muted px-1 rounded">configurationMobile</code>.
                    </p>
                    <CodeBlock code={codeFor("configurationMobileQr")} />
                  </div>

                  <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                    <h4 className="font-semibold text-sm">{tr("Champs du payload racine")}</h4>
                    <FieldTable fields={[
                      { field: "typeObjetId", type: "UUID", required: true, description: tr("UUID du template défini dans le dashboard. Détermine la structure de base des paramètres.") },
                      { field: "nom", type: "string", required: true, description: tr("Nom convivial de l'objet instancié, visible dans le dashboard.") },
                      { field: "identifiantUtilisateur", type: "string", required: true, description: tr("Votre identifiant externe (ex: ID de votre propre base). Permet d'isoler les objets et alertes par client final.") },
                      { field: "parametres", type: "array", optional: true, description: tr("Liste de paramètres à créer ou surcharger sur le template. Chaque entrée peut définir des règles d'alerte spécifiques à cet objet.") },
                    ]} />

                    <h4 className="font-semibold text-sm pt-2">{tr("Structure de configurationMobile (payload QR)")}</h4>
                    <FieldTable fields={[
                      { field: "v / schema", type: "number / string", description: tr("Version du payload (1) et identifiant de schéma (geofence-mobile-config). Vérifiez-les côté app mobile avant lecture.") },
                      { field: "generatedAt", type: "ISO 8601", description: tr("Date de génération du payload.") },
                      { field: "objet.id / objet.nom", type: "UUID / string", description: tr("Objet instancié. objet.nom vaut les 8 premiers caractères de l'UUID si aucun nom n'est fourni.") },
                      { field: "lienEnvoi", type: "string", description: tr("URL d'ingestion complète (apiKey incluse) — utilisable telle quelle par un dispositif simple.") },
                      { field: "capteursCatalogue[]", type: "array", description: tr("Paramètres rattachés à un capteur natif de l'app mobile. Le champ capteurId (gps_position, batterie, accelerometre…) n'existe que dans ce tableau.") },
                      { field: "capteursCatalogue[].parametreId", type: "UUID", description: tr("⚠️ C'est cet identifiant qu'il faut envoyer dans POST /v1/mesures. Conservez-le : c'est la seule source pour les objets instanciés côté plateforme.") },
                      { field: "capteursCatalogue[].parametreNom", type: "string", description: tr("Nom du paramètre, utilisable comme alternative à parametreId dans le corps de la mesure (parametreNom).") },
                      { field: "capteursCatalogue[].type", type: "NUMERIQUE | CHAINE | GEOSPATIAL", description: tr("Type mobile du paramètre (dérivé du type backend NUMERIC/STRING/GEOSPATIAL).") },
                      { field: "capteursCatalogue[].activer", type: "boolean", description: tr("Toujours true : le capteur doit être activé au moment de la configuration.") },
                      { field: "capteursCatalogue[].unite", type: "string", description: tr("Présent uniquement si le paramètre NUMERIC possède une unité (ex: \"%\", \"°C\").") },
                      { field: "capteursFictifs[]", type: "array", description: tr("Paramètres sans capteur natif : l'app mobile doit demander la valeur à l'utilisateur ou la recevoir d'un dispositif externe. Aucun capteurId n'est fourni.") },
                      { field: "capteurs…[].limites", type: "{ min?, max? }", description: tr("Présent si un paramètre NUMERIQUE a des limites d'alerte. L'application simule des valeurs autour quand le téléphone n'a pas le capteur.") },
                      { field: "capteursFictifs[].valeursPossibles", type: "array<string>", description: tr("Présent uniquement pour les paramètres CHAINE — liste fermée de valeurs acceptées.") },
                    ]} />

                    <h4 className="font-semibold text-sm pt-2">{tr("Structure d'un objet dans parametres[]")}</h4>
                    <FieldTable fields={[
                      { field: "nom", type: "string", required: true, description: tr("Nom du paramètre (ex: \"Température moteur\", \"Statut porte\").") },
                      { field: "type", type: "NUMERIC | STRING | GEOSPATIAL", required: true, description: tr("Type du paramètre. Détermine le format attendu pour les mesures et la structure de configuration.") },
                      { field: "regles", type: "array", optional: true, description: tr("Règles d'alerte pour les paramètres NUMERIC. Accepte SEUIL_SIMPLE, SEUIL_DYNAMIQUE ou TENDANCE (voir onglet \"Configuration des Règles\").") },
                      { field: "configuration", type: "object", optional: true, description: tr("Configuration pour les paramètres STRING (valeursAutorisees, valeursDeclenchantes) ou GEOSPATIAL (zonesCercle, zonesPolygone, trajetPredefini).") },
                    ]} />
                  </div>
                </TabsContent>

                {/* TAB 2: CONFIGURATION DES REGLES */}
                <TabsContent value="rules" className="space-y-6 focus-visible:outline-none">
                  <p className="text-sm text-muted-foreground">
                    {tr("Lors de l'instanciation, vous pouvez définir ou surcharger les règles d'alertes. Voici le schéma JSON attendu pour chaque type de paramètre :")}
                  </p>

                  <Tabs defaultValue="rule-numeric" className="w-full">
                    <TabsList className="flex gap-2 border-b border-border/30 bg-transparent p-0 mb-4">
                      <TabsTrigger value="rule-numeric" className="data-[state=active]:border-primary data-[state=active]:bg-primary/5 border-b-2 rounded-t-lg rounded-b-none px-4 py-2 text-xs font-medium bg-transparent">NUMERIC</TabsTrigger>
                      <TabsTrigger value="rule-geospatial" className="data-[state=active]:border-primary data-[state=active]:bg-primary/5 border-b-2 rounded-t-lg rounded-b-none px-4 py-2 text-xs font-medium bg-transparent">GEOSPATIAL</TabsTrigger>
                      <TabsTrigger value="rule-string" className="data-[state=active]:border-primary data-[state=active]:bg-primary/5 border-b-2 rounded-t-lg rounded-b-none px-4 py-2 text-xs font-medium bg-transparent">STRING</TabsTrigger>
                    </TabsList>

                    {/* RULES - NUMERIC */}
                    <TabsContent value="rule-numeric" className="space-y-6 focus-visible:outline-none">
                      <InfoBox>
                        <p className="font-medium mb-1">{tr("Comment fonctionne le moteur d'évaluation ?")}</p>
                        <p className="text-xs">{tr("À chaque mesure reçue, Yowfencer évalue ")}<strong>{tr("toutes les règles")}</strong>{tr(" du paramètre dans l'ordre. Si au moins une règle est violée, une alerte est créée et envoyée en temps réel par webhook. Vous pouvez combiner plusieurs règles sur un même paramètre (ex : seuil simple + tendance).")}</p>
                      </InfoBox>

                      {/* SEUIL_SIMPLE */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">SEUIL_SIMPLE</span>
                          <span className="text-sm font-semibold">{tr("Seuil fixe permanent")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Déclenche une alerte dès qu'une valeur franchit un seuil fixe. C'est la règle la plus simple et la plus courante.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Niveau carburant sous 20 %, température moteur au-dessus de 90 °C, batterie sous 15 %.")}</p>
                          <FieldTable fields={[
                            { field: "type", type: "string", required: true, description: tr("Valeur fixe : \"SEUIL_SIMPLE\"") },
                            { field: "direction", type: '"min" | "max"', required: true, description: tr("\"min\" → alerte si valeur < seuil. \"max\" → alerte si valeur > seuil.") },
                            { field: "valeur", type: "number", required: true, description: tr("Valeur numérique du seuil (dans l'unité du paramètre).") },
                          ]} />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si carburant < 20 %")}</p>
                              <JsonBlock code={`{
  "type": "SEUIL_SIMPLE",
  "direction": "min",
  "valeur": 20.0
}`} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si température > 90 °C")}</p>
                              <JsonBlock code={`{
  "type": "SEUIL_SIMPLE",
  "direction": "max",
  "valeur": 90.0
}`} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* SEUIL_DYNAMIQUE */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">SEUIL_DYNAMIQUE</span>
                          <span className="text-sm font-semibold">{tr("Seuils variables selon l'heure")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Définit des plages horaires avec des seuils min/max différents. À chaque mesure, Yowfencer identifie la plage active et applique ses seuils. Idéal quand les conditions normales varient dans la journée.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Température d'entrepôt plus stricte le jour qu'en nuit, vibration machine acceptée uniquement en heures de production.")}</p>
                          <FieldTable fields={[
                            { field: "type", type: "string", required: true, description: tr("Valeur fixe : \"SEUIL_DYNAMIQUE\"") },
                            { field: "plagesHoraires", type: "array", required: true, description: tr("Liste de plages. Les heures doivent couvrir les 24h sans chevauchement. Toute heure non couverte est ignorée.") },
                            { field: "plagesHoraires[].heureDebut", type: tr("string HH:mm"), required: true, description: tr("Heure de début de la plage (ex: \"08:00\").") },
                            { field: "plagesHoraires[].heureFin", type: tr("string HH:mm"), required: true, description: tr("Heure de fin de la plage (ex: \"18:00\"). Si heureFin < heureDebut, la plage passe minuit.") },
                            { field: "plagesHoraires[].valeurMin", type: "number", optional: true, description: tr("Seuil minimum pour cette plage. Alerte si valeur < valeurMin.") },
                            { field: "plagesHoraires[].valeurMax", type: "number", optional: true, description: tr("Seuil maximum pour cette plage. Alerte si valeur > valeurMax.") },
                          ]} />
                          <JsonBlock code={`{
  "type": "SEUIL_DYNAMIQUE",
  "plagesHoraires": [
    {
      "heureDebut": "08:00",
      "heureFin": "18:00",
      "valeurMin": 15.0,   // Alerte si temp < 15°C en journée
      "valeurMax": 35.0    // Alerte si temp > 35°C en journée
    },
    {
      "heureDebut": "18:01",
      "heureFin": "07:59", // Passe minuit → valide
      "valeurMin": 5.0,    // Tolérance élargie la nuit
      "valeurMax": 40.0
    }
  ]
}`} />
                        </div>
                      </div>

                      {/* TENDANCE */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">TENDANCE</span>
                          <span className="text-sm font-semibold">{tr("Détection de variation anormale")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Surveille la vitesse de variation d'une valeur dans une fenêtre de temps glissante. Déclenche une alerte si le taux de variation dépasse le delta configuré. Utile pour détecter des chutes ou montées anormales même si la valeur reste dans les seuils normaux.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Chute rapide du niveau de carburant (fuite), montée brusque de température (surchauffe), variation soudaine de pression.")}</p>
                          <FieldTable fields={[
                            { field: "type", type: "string", required: true, description: tr("Valeur fixe : \"TENDANCE\"") },
                            { field: "direction", type: '"HAUSSE" | "BAISSE" | "VARIATION"', required: true, description: tr("\"HAUSSE\" : alerte si montée trop rapide. \"BAISSE\" : alerte si descente trop rapide. \"VARIATION\" : alerte dans les deux sens.") },
                            { field: "deltaValeur", type: "number", required: true, description: tr("Pourcentage de variation qui déclenche l'alerte (ex: 30 = 30 %). Calculé sur la fenêtre de temps.") },
                            { field: "fenetreSecondes", type: "number", required: true, description: tr("Durée de la fenêtre d'analyse en secondes (ex: 300 = 5 minutes). Yowfencer compare la valeur actuelle à la valeur il y a N secondes.") },
                          ]} />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si carburant baisse de 15 % en 10 min (fuite probable)")}</p>
                              <JsonBlock code={`{
  "type": "TENDANCE",
  "direction": "BAISSE",
  "deltaValeur": 15.0,
  "fenetreSecondes": 600
}`} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si température varie de ±30 % en 5 min")}</p>
                              <JsonBlock code={`{
  "type": "TENDANCE",
  "direction": "VARIATION",
  "deltaValeur": 30.0,
  "fenetreSecondes": 300
}`} />
                            </div>
                          </div>
                        </div>
                      </div>

                      <InfoBox variant="tip">
                        <p className="font-medium mb-1">{tr("Combiner plusieurs règles")}</p>
                        <p className="text-xs">{tr("Vous pouvez placer plusieurs règles dans le tableau ")}<code className="font-mono bg-muted px-1 rounded">regles[]</code>{tr(" d'un même paramètre. Chaque règle est évaluée indépendamment — une seule violation suffit à créer une alerte. Exemple : SEUIL_SIMPLE (max 90°C) + TENDANCE (HAUSSE >20% en 2 min) sur le même paramètre Température.")}</p>
                      </InfoBox>
                    </TabsContent>

                    {/* RULES - GEOSPATIAL */}
                    <TabsContent value="rule-geospatial" className="space-y-6 focus-visible:outline-none">
                      <InfoBox>
                        <p className="font-medium mb-1">{tr("Principe des règles géospatiales")}</p>
                        <p className="text-xs">{tr("Pour un paramètre GEOSPATIAL, la configuration ne s'appelle pas ")}<code className="font-mono bg-muted px-1 rounded">regles[]</code> mais <code className="font-mono bg-muted px-1 rounded">configuration{"{}"}</code>{tr(". Elle peut contenir trois types de contraintes géographiques, combinables sur un même paramètre. Les coordonnées suivent la convention GeoJSON : ")}<strong>{tr("[longitude, latitude]")}</strong>.</p>
                      </InfoBox>

                      {/* Zone Cercle */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">zonesCercle[]</span>
                          <span className="text-sm font-semibold">{tr("Zone circulaire (geofence ronde)")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Définit un cercle autour d'un point central. Déclenche une alerte quand l'objet entre ou sort du cercle selon la règle choisie.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Surveiller qu'un camion ne quitte pas la zone du dépôt, alerter si un objet entre dans une zone restreinte.")}</p>
                          <FieldTable fields={[
                            { field: "nom", type: "string", required: true, description: tr("Nom lisible de la zone (affiché dans les alertes).") },
                            { field: "centre", type: tr("GeoJSON Point"), required: true, description: tr("Objet GeoJSON Point. coordinates = [longitude, latitude].") },
                            { field: "rayonMetres", type: "number", required: true, description: tr("Rayon du cercle en mètres.") },
                            { field: "regles[].type", type: '"ENTREE" | "SORTIE"', required: true, description: tr("\"SORTIE\" → alerte si l'objet sort du cercle. \"ENTREE\" → alerte si l'objet entre dans le cercle (zone interdite).") },
                          ]} />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si l'objet quitte le dépôt (rayon 500 m)")}</p>
                              <JsonBlock code={`"zonesCercle": [{
  "nom": "Dépôt Principal",
  "centre": {
    "type": "Point",
    "coordinates": [11.518, 3.864]
  },
  "rayonMetres": 500,
  "regles": [{ "type": "SORTIE" }]
}]`} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Alerte si l'objet entre dans une zone restreinte")}</p>
                              <JsonBlock code={`"zonesCercle": [{
  "nom": "Zone Interdite",
  "centre": {
    "type": "Point",
    "coordinates": [11.490, 3.850]
  },
  "rayonMetres": 200,
  "regles": [{ "type": "ENTREE" }]
}]`} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Zone Polygone */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">zonesPolygone[]</span>
                          <span className="text-sm font-semibold">{tr("Zone polygonale (périmètre précis)")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Définit un périmètre de forme libre via un polygone GeoJSON. Plus précis qu'un cercle pour des zones aux contours irréguliers.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Important :")}</strong>{tr(" Le premier et le dernier point du tableau doivent être identiques pour fermer le polygone (exigence GeoJSON).")}</p>
                          <FieldTable fields={[
                            { field: "nom", type: "string", required: true, description: tr("Nom lisible de la zone.") },
                            { field: "polygone", type: tr("GeoJSON Polygon"), required: true, description: tr("Objet GeoJSON Polygon. coordinates[0] = tableau de points [lng, lat], fermé (premier = dernier point).") },
                            { field: "regles[].type", type: '"ENTREE" | "SORTIE"', required: true, description: tr("Même logique que pour les zones cercle.") },
                          ]} />
                          <JsonBlock code={`"zonesPolygone": [{
  "nom": "Zone Industrielle Ouest",
  "polygone": {
    "type": "Polygon",
    "coordinates": [[
      [11.500, 3.850],
      [11.550, 3.850],
      [11.550, 3.900],
      [11.500, 3.900],
      [11.500, 3.850]  // ← même que le 1er point : polygone fermé
    ]]
  },
  "regles": [{ "type": "SORTIE" }]
}]`} />
                        </div>
                      </div>

                      {/* Trajet */}
                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">trajetPredefini</span>
                          <span className="text-sm font-semibold">{tr("Suivi d'itinéraire (déviation de trajet)")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Définit un itinéraire attendu sous forme de LineString GeoJSON. Déclenche une alerte si l'objet s'éloigne de la ligne de plus de la tolérance configurée.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Tournées de livraison, convois, véhicules de transport scolaire qui doivent suivre un itinéraire précis.")}</p>
                          <FieldTable fields={[
                            { field: "nom", type: "string", required: true, description: tr("Nom du trajet (affiché dans les alertes).") },
                            { field: "toleranceMetres", type: "number", required: true, description: tr("Distance maximale autorisée par rapport à la ligne en mètres. Au-delà → alerte déviation.") },
                            { field: "ligne", type: tr("GeoJSON LineString"), required: true, description: tr("Suite de points [longitude, latitude] définissant l'itinéraire attendu.") },
                          ]} />
                          <JsonBlock code={`"trajetPredefini": {
  "nom": "Tournée Centre-Ville A",
  "toleranceMetres": 150,
  "ligne": {
    "type": "LineString",
    "coordinates": [
      [11.500, 3.850],  // Point de départ
      [11.510, 3.860],  // Point de passage 1
      [11.525, 3.872],  // Point de passage 2
      [11.540, 3.885]   // Destination finale
    ]
  }
}`} />
                        </div>
                      </div>

                      <InfoBox variant="tip">
                        <p className="font-medium mb-1">{tr("Combiner les trois types")}</p>
                        <p className="text-xs">{tr("Un même paramètre GEOSPATIAL peut avoir simultanément des ")}<code className="font-mono bg-muted px-1 rounded">zonesCercle</code>{tr(", des ")}<code className="font-mono bg-muted px-1 rounded">zonesPolygone</code>{tr(", et un ")}<code className="font-mono bg-muted px-1 rounded">trajetPredefini</code>{tr(". Chaque contrainte est évaluée indépendamment à chaque mesure GPS reçue.")}</p>
                      </InfoBox>
                    </TabsContent>

                    {/* RULES - STRING */}
                    <TabsContent value="rule-string" className="space-y-6 focus-visible:outline-none">
                      <InfoBox>
                        <p className="font-medium mb-1">{tr("Principe des règles STRING")}</p>
                        <p className="text-xs">{tr("Pour un paramètre STRING, les règles s'expriment dans ")}<code className="font-mono bg-muted px-1 rounded">configuration{"{}"}</code>{tr(" (pas dans ")}<code className="font-mono bg-muted px-1 rounded">regles[]</code>{tr("). Deux listes définissent le comportement : les valeurs autorisées, et parmi celles-ci, celles qui déclenchent une alerte.")}</p>
                      </InfoBox>

                      <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                        <div className="px-5 py-3 bg-muted/40 border-b border-[#0F172A]/12 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">configuration</span>
                          <span className="text-sm font-semibold">{tr("Valeurs discrètes et alertes sur états critiques")}</span>
                        </div>
                        <div className="p-5 space-y-4">
                          <p className="text-sm text-muted-foreground">{tr("Définit une liste fermée d'états valides et identifie ceux qui doivent immédiatement créer une alerte. Toute valeur reçue hors de ")}<code className="font-mono text-xs bg-muted px-1 rounded">valeursAutorisees</code>{tr(" est rejetée avec une erreur de validation.")}</p>
                          <p className="text-xs text-muted-foreground"><strong>{tr("Cas d'usage :")}</strong>{tr(" Statut d'une machine (EN_MARCHE / ARRET / EN_PANNE), état d'une porte (OUVERTE / FERMEE / FORCEE), niveau d'urgence (NORMAL / ATTENTION / CRITIQUE).")}</p>
                          <FieldTable fields={[
                            { field: "valeursAutorisees", type: "string[]", required: true, description: tr("Liste exhaustive des valeurs que ce paramètre peut recevoir. Toute valeur absente de cette liste sera rejetée (400).") },
                            { field: "valeursDeclenchantes", type: "string[]", optional: true, description: tr("Sous-ensemble de valeursAutorisees. Quand une mesure contient l'une de ces valeurs, une alerte est créée immédiatement. Si absent ou vide : surveillance passive, aucune alerte.") },
                          ]} />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Machine : alerte sur panne ou surchauffe")}</p>
                              <JsonBlock code={`"configuration": {
  "valeursAutorisees": [
    "EN_MARCHE",
    "ARRET",
    "EN_PANNE",
    "SURCHAUFFE"
  ],
  "valeursDeclenchantes": [
    "EN_PANNE",
    "SURCHAUFFE"
  ]
}`} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground font-medium">{tr("Porte : alerte si forcée ou laissée ouverte")}</p>
                              <JsonBlock code={`"configuration": {
  "valeursAutorisees": [
    "OUVERTE",
    "FERMEE",
    "FORCEE"
  ],
  "valeursDeclenchantes": [
    "FORCEE"
  ]
}`} />
                            </div>
                          </div>
                          <InfoBox variant="tip">
                            <p className="font-medium mb-1">{tr("Surveillance passive")}</p>
                            <p className="text-xs">{tr("Si ")}<code className="font-mono bg-muted px-1 rounded">valeursDeclenchantes</code>{tr(" est absent ou vide, aucune alerte n'est créée automatiquement. Les mesures sont quand même enregistrées et consultables dans l'historique. Utile pour un suivi purement informatif.")}</p>
                          </InfoBox>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </TabsContent>

                {/* TAB 3: FORMATAGE DES MESURES */}
                <TabsContent value="measures" className="space-y-6 focus-visible:outline-none">
                  <p className="text-sm text-muted-foreground">
                    {tr("Lorsque vos dispositifs IoT envoient des données via ")}<code className="font-mono text-xs bg-muted px-1 rounded">POST /v1/mesures/{"{objetId}"}</code>{tr(", le type du champ ")}<code className="font-mono text-xs bg-muted px-1 rounded text-primary">valeur</code>{tr(" dépend du type de paramètre :")}
                  </p>

                  <div className="space-y-6">
                    <div className="border border-[#0F172A]/12 rounded-xl overflow-hidden bg-card">
                      <div className="p-4 bg-[#f6f7f9] border-b border-[#0F172A]/12">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">{tr("Comment formater le champ \"valeur\"")}</h4>
                      </div>
                      <div className="divide-y divide-border/50">
                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/10 text-xs">NUMERIC</Badge>
                            <span className="text-xs text-muted-foreground">{tr("Valeur numérique brute ou chaîne convertible en décimal.")}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                            <div className="bg-[#eef1f5] p-2 rounded">
                              <span className="text-muted-foreground block text-[10px] uppercase font-sans">{tr("Format Nombre")}</span>
                              &quot;valeur&quot;: 24.5
                            </div>
                            <div className="bg-[#eef1f5] p-2 rounded">
                              <span className="text-muted-foreground block text-[10px] uppercase font-sans">{tr("Format Texte")}</span>
                              &quot;valeur&quot;: &quot;24.5&quot;
                            </div>
                          </div>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/10 text-xs">STRING</Badge>
                            <span className="text-xs text-muted-foreground">{tr("Une simple chaîne de caractères représentant l'état ou le code.")}</span>
                          </div>
                          <div className="bg-[#eef1f5] p-2 rounded text-xs font-mono w-fit">
                            &quot;valeur&quot;: &quot;EN_PANNE&quot;
                          </div>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-500/10 text-[#FF6B00] hover:bg-green-500/10 text-xs">GEOSPATIAL</Badge>
                            <span className="text-xs text-muted-foreground">Coordonnées GPS. Yowfencer supporte 3 formats pour une intégration IoT flexible :</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs font-mono">
                            <div className="bg-[#eef1f5] p-2 rounded">
                              <span className="text-muted-foreground block text-[10px] uppercase font-sans">{tr("1. Objet JSON (Recommandé)")}</span>
                              &quot;valeur&quot;: &#123; &quot;lat&quot;: 3.864, &quot;lng&quot;: 11.518 &#125;
                            </div>
                            <div className="bg-[#eef1f5] p-2 rounded">
                              <span className="text-muted-foreground block text-[10px] uppercase font-sans">{tr("2. String JSON (Flexible)")}</span>
                              &quot;valeur&quot;: &quot;&#123;\&quot;lat\&quot;: 3.864, \&quot;lng\&quot;: 11.518&#125;&quot;
                            </div>
                            <div className="bg-[#eef1f5] p-2 rounded">
                              <span className="text-muted-foreground block text-[10px] uppercase font-sans">{tr("3. Chaîne \"lat,lng\" (Compact)")}</span>
                              &quot;valeur&quot;: &quot;3.864,11.518&quot;
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-2">
                <p className="text-sm font-semibold">{tr("Génération des alertes")}</p>
                <p className="text-xs text-muted-foreground">
                  {tr("Chaque fois qu'une mesure est ingérée, Yowfencer exécute le moteur de règles transactionnel. Si une règle est enfreinte, une alerte est enregistrée et immédiatement distribuée par webhook sous forme de payload JSON complet (détaillé dans la section Webhooks).")}
                </p>
              </div>

              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("instanciation")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── MESURES ───────────────────────────────────────────── */}
          {sectionActive === "mesures" && (
            <section className="space-y-6">
              <SectionHeader icon={Send} title={api.measurements.title} subtitle={api.measurements.description} />

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9] space-y-2">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono">{withoutMethod(api.measurements.endpoint)}</code>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Key className="w-3.5 h-3.5" />
                    {api.measurements.auth}
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Corps de la requête")}</p>
                      <JsonBlock code={api.measurements.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse (200 OK)")}</p>
                      <JsonBlock code={api.measurements.responseBody} />
                    </div>
                  </div>
                  <FieldTable fields={api.measurements.requestFields} />
                </div>
              </div>

              {/* Ping */}
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                  <h3 className="font-semibold text-sm">{api.measurements.ping.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{api.measurements.ping.description}</p>
                <div className="flex items-center gap-2">
                  <MethodBadge method="GET" />
                  <code className="text-sm font-mono">{withoutMethod(api.measurements.ping.endpoint)}</code>
                </div>
                <JsonBlock code={api.measurements.ping.response} />
              </div>

              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("mesure")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── MESURES BATCH ─────────────────────────────────────── */}
          {sectionActive === "mesures-batch" && (
            <section className="space-y-6">
              <SectionHeader icon={Layers} title={api.measurementsBatch.title} subtitle={api.measurementsBatch.description} />

              <InfoBox variant="tip">
                <span className="font-medium">{tr(" Limite : ")}</span>{api.measurementsBatch.limit}
              </InfoBox>

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9] space-y-2">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono">{withoutMethod(api.measurementsBatch.endpoint)}</code>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Key className="w-3.5 h-3.5" />
                    {api.measurementsBatch.auth}
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Corps de la requête")}</p>
                      <JsonBlock code={api.measurementsBatch.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse (200 OK)")}</p>
                      <JsonBlock code={api.measurementsBatch.responseBody} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                <p className="text-sm font-semibold">{tr("Avantages du mode batch")}</p>
                <ul className="space-y-2">
                  {api.measurementsBatch.benefits.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("mesureBatch")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── HISTORIQUE MESURES ────────────────────────────────── */}
          {sectionActive === "historique-mesures" && api.history && (
            <section className="space-y-6">
              <SectionHeader icon={History} title={api.history.title} subtitle={api.history.description} />
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <MethodBadge method="GET" />
                  <code className="text-sm font-mono">{withoutMethod(api.history.endpoint)}</code>
                </div>
                <p className="text-xs text-muted-foreground">{api.history.auth}</p>
              </div>
              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-3">
                <p className="text-sm font-semibold">{tr("Paramètres de requête (tous requis)")}</p>
                <FieldTable fields={api.history.queryParams.map((p: { name: string; type: string; description: string; required?: boolean }) => ({
                  field: p.name,
                  type: p.type,
                  required: p.required ?? true,
                  description: p.description,
                }))} />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Exemple de réponse")}</p>
                <JsonBlock code={api.history.responseExample} />
              </div>
              {api.history.notes && (
                <ul className="space-y-2">
                  {api.history.notes.map((note: string) => (
                    <li key={note} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      {note}
                    </li>
                  ))}
                </ul>
              )}
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("historiqueMesures")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── GÉOSPATIAL & ETA ──────────────────────────────────── */}
          {sectionActive === "geospatial" && api.geospatial && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.geospatial.title}
                subtitle={api.geospatial.description}
                endpoints={api.geospatial.endpoints}
                queryParams={api.geospatial.queryParams}
                notes={api.geospatial.notes}
              />
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">GET /position</p>
                  <JsonBlock code={api.geospatial.positionResponse} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">GET /historique</p>
                  <JsonBlock code={api.geospatial.historiqueResponse} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">GET /eta</p>
                  <JsonBlock code={api.geospatial.etaResponse} />
                </div>
              </div>
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("geoEta")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── ALERTES ───────────────────────────────────────────── */}
          {sectionActive === "alertes" && api.alerts && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.alerts.title}
                subtitle={api.alerts.description}
                endpoints={api.alerts.endpoints}
                queryParams={api.alerts.queryParams}
              />
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("alertes")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── ABONNEMENT ────────────────────────────────────────── */}
          {sectionActive === "abonnement" && api.subscription && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.subscription.title}
                subtitle={api.subscription.description}
                endpoints={api.subscription.endpoints}
                exampleBody={api.subscription.changePlanBody}
                notes={api.subscription.notes}
              />
            </section>
          )}

          {/* ── PROFIL ────────────────────────────────────────────── */}
          {sectionActive === "profil" && api.profile && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.profile.title}
                subtitle={api.profile.description}
                endpoints={api.profile.endpoints}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">PATCH /profil</p>
                  <JsonBlock code={api.profile.updateProfileBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">PATCH /profil/preferences</p>
                  <JsonBlock code={api.profile.preferencesBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /profil/changer-mot-de-passe</p>
                  <JsonBlock code={api.profile.changePasswordBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">DELETE /profil</p>
                  <JsonBlock code={api.profile.deleteAccountBody} />
                </div>
              </div>
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("profil")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── PHOTOS ────────────────────────────────────────────── */}
          {sectionActive === "photos" && api.photos && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.photos.title}
                subtitle={api.photos.description}
                endpoints={api.photos.endpoints}
              />
              {api.photos.uploadNote && (
                <InfoBox variant="tip">{api.photos.uploadNote}</InfoBox>
              )}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Exemple de réponse")}</p>
                <JsonBlock code={api.photos.responseExample} />
              </div>
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("photos")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── EXPORT & RAPPORTS ───────────────────────────────────── */}
          {sectionActive === "export-rapports" && api.exportReports && (
            <section className="space-y-6">
              <SectionHeader icon={FileDown} title={api.exportReports.title} subtitle={api.exportReports.description} />

              {api.exportReports.export && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden space-y-0">
                  <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                    <h3 className="font-semibold">{api.exportReports.export.title}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <MethodBadge method="POST" />
                      <code className="text-sm font-mono">{withoutMethod(api.exportReports.export.endpoint)}</code>
                    </div>
                  </div>
                  <div className="p-5 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Requête")}</p>
                      <JsonBlock code={api.exportReports.export.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Réponse")}</p>
                      <JsonBlock code={api.exportReports.export.responseBody} />
                    </div>
                  </div>
                </div>
              )}

              {api.exportReports.reports && (
                <div className="space-y-4">
                  <EndpointListSection
                    title={api.exportReports.reports.title}
                    subtitle={api.exportReports.description}
                    endpoints={api.exportReports.reports.endpoints}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /rapports/generer</p>
                      <JsonBlock code={api.exportReports.reports.generateBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /rapports/planifies</p>
                      <JsonBlock code={api.exportReports.reports.scheduledBody} />
                    </div>
                  </div>
                  {api.exportReports.reports.porteeValues && (
                    <InfoBox>
                      <span className="font-medium">{tr("portee : ")}</span>
                      {api.exportReports.reports.porteeValues.join(" · ")}
                    </InfoBox>
                  )}
                </div>
              )}

              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("exportRapports")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── API PLATEFORME ────────────────────────────────────── */}
          {sectionActive === "plateforme" && api.platform && (
            <section className="space-y-6">
              <EndpointListSection
                title={api.platform.title}
                subtitle={api.platform.description}
                endpoints={api.platform.endpoints}
              />
              {api.platform.auth && (
                <InfoBox variant="warning">{api.platform.auth}</InfoBox>
              )}
              {api.platform.authNote && (
                <p className="text-xs text-muted-foreground leading-relaxed">{api.platform.authNote}</p>
              )}
              {api.platform.apiKeyFlow && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-4">
                  <h4 className="font-semibold text-sm">{api.platform.apiKeyFlow.title}</h4>
                  <ol className="space-y-2">
                    {api.platform.apiKeyFlow.steps.map((step: string) => (
                      <li key={step} className="text-sm text-muted-foreground leading-relaxed">{step}</li>
                    ))}
                  </ol>
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /plateforme/cles-api — corps</p>
                      <JsonBlock code={api.platform.apiKeyFlow.createBodyExample} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("201 Created — clé affichée une seule fois")}</p>
                      <JsonBlock code={api.platform.apiKeyFlow.responseExample} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("Utilisation de la clé")}</p>
                    <CodeBlock code={api.platform.apiKeyFlow.usageExample} />
                  </div>
                  {api.platform.apiKeyFlow.notes && (
                    <ul className="space-y-2">
                      {api.platform.apiKeyFlow.notes.map((note: string) => (
                        <li key={note} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                          {note}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /plateforme/templates</p>
                  <JsonBlock code={api.platform.templateCreateBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">PATCH /plateforme/webhook</p>
                  <JsonBlock code={api.platform.webhookPatchBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">POST /plateforme/cles-api</p>
                  <JsonBlock code={api.platform.apiKeyCreateBody} />
                </div>
              </div>
              {api.platform.notes && (
                <ul className="space-y-2">
                  {api.platform.notes.map((note: string) => (
                    <li key={note} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      {note}
                    </li>
                  ))}
                </ul>
              )}
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("plateforme")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── WEBHOOKS ──────────────────────────────────────────── */}
          {sectionActive === "webhooks" && (
            <section className="space-y-6">
              <SectionHeader icon={Webhook} title={api.webhooks.title} subtitle={api.webhooks.description} />

              <InfoBox variant="warning">
                {api.webhooks.availability}
              </InfoBox>

              {"configNote" in api.webhooks && api.webhooks.configNote && (
                <InfoBox variant="tip">{api.webhooks.configNote}</InfoBox>
              )}

              <div className="space-y-3">
                <p className="text-sm font-semibold">{tr("Exemple de payload reçu")}</p>
                <JsonBlock code={api.webhooks.payloadExample} />
              </div>

              {api.webhooks.payloadFields && (
                <FieldTable
                  fields={api.webhooks.payloadFields.map((f: { field: string; description: string }) => ({
                    field: f.field,
                    description: f.description,
                  }))}
                />
              )}

              {api.webhooks.headers && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                  <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                    <h3 className="font-semibold text-sm">{api.webhooks.headers.title}</h3>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-[#eef1f5]">
                        <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Header</th>
                        <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {api.webhooks.headers.rows.map((row: { header: string; value: string }) => (
                        <tr key={row.header} className="border-b last:border-0 hover:bg-[#eef1f5] transition-colors">
                          <td className="p-3"><code className="text-xs font-mono">{row.header}</code></td>
                          <td className="p-3 text-muted-foreground text-xs">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9]">
                  <Shield className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.webhooks.security.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.webhooks.security.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{tr("En-tête de signature")}</p>
                      <JsonBlock code={api.webhooks.security.header} />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{tr("Algorithme")}</p>
                      <JsonBlock code={api.webhooks.security.algorithm} />
                    </div>
                  </div>
                  <InfoBox variant="warning">
                    <span className="font-medium">️ </span>{api.webhooks.security.note}
                  </InfoBox>
                </div>
              </div>

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-2">
                <h3 className="font-semibold text-sm">{api.webhooks.retry.title}</h3>
                <p className="text-sm text-muted-foreground">{api.webhooks.retry.description}</p>
              </div>

              {api.webhooks.deliveries && (
                <InfoBox variant="tip">
                  <span className="font-medium">{api.webhooks.deliveries.title} — </span>
                  {api.webhooks.deliveries.description}
                </InfoBox>
              )}

              <div>
                <p className="text-sm font-semibold mb-3">{tr("Vérification de la signature")}</p>
                <LangageTabs value={langage} onChange={setLangage}>
                  <TabsContent value={langage} className="mt-3">
                    <CodeBlock code={codeFor("webhookVerify")} />
                  </TabsContent>
                </LangageTabs>
              </div>
            </section>
          )}

          {/* ── ERREURS ───────────────────────────────────────────── */}
          {sectionActive === "erreurs" && (
            <section className="space-y-6">
              <SectionHeader icon={AlertTriangle} title={api.errors.title} subtitle={api.errors.description} />

              <div className="space-y-2">
                <p className="text-sm font-semibold">{tr("Format des erreurs")}</p>
                <JsonBlock code={api.errors.errorFormat} />
                {api.errors.errorFormatNote && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{api.errors.errorFormatNote}</p>
                )}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/12">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-[#eef1f5]">
                      <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground w-20">{api.errors.codeColumn}</th>
                      <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground w-40">{api.errors.meaningColumn}</th>
                      <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">{api.errors.descriptionColumn}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {api.errors.rows.map((row: { code: string; meaning: string; description: string }) => {
                      const codeNum = parseInt(row.code);
                      const color =
                        codeNum < 400 ? "text-green-600 dark:text-green-400" :
                        codeNum < 500 ? "text-amber-600 dark:text-amber-400" :
                        "text-red-600 dark:text-red-400";
                      return (
                        <tr key={row.code} className="border-b last:border-0 hover:bg-[#eef1f5] transition-colors">
                          <td className={`p-3 font-mono font-bold text-base ${color}`}>{row.code}</td>
                          <td className="p-3 font-medium text-foreground">{row.meaning}</td>
                          <td className="p-3 text-muted-foreground">{row.description}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {api.errors.codeField && (
                <div className="rounded-2xl border border-[#0F172A]/12 bg-card overflow-hidden">
                  <div className="p-5 border-b border-[#0F172A]/12 bg-[#f6f7f9] space-y-1">
                    <h3 className="font-semibold">{api.errors.codeField.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.errors.codeField.description}</p>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-[#eef1f5]">
                        <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground w-56">code</th>
                        <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">{tr("Quand elle se produit")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {api.errors.codeField.rows.map((row: { code: string; description: string }) => (
                        <tr key={row.code} className="border-b last:border-0 hover:bg-[#eef1f5] transition-colors">
                          <td className="p-3"><code className="text-xs font-mono text-primary">{row.code}</code></td>
                          <td className="p-3 text-muted-foreground">{row.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="rounded-2xl border border-[#0F172A]/12 bg-card p-5 space-y-4">
                <h3 className="font-semibold">{api.errors.rateLimiting.title}</h3>
                <p className="text-sm text-muted-foreground">{api.errors.rateLimiting.description}</p>
              </div>
            </section>
          )}

          <div className="mt-14 grid gap-4 border-t border-[#0F172A]/12 pt-8 sm:grid-cols-2">
            {previous && (
              <button type="button" onClick={() => openSection(previous.id)} className={STEP}>
                <span className="text-sm text-muted-foreground">{api.previous}</span>
                <span className="font-semibold">{previous.titre}</span>
              </button>
            )}
            {next && (
              <button type="button" onClick={() => openSection(next.id)} className={cn(STEP, "sm:col-start-2 sm:items-end sm:text-right")}>
                <span className="text-sm text-muted-foreground">{api.next}</span>
                <span className="font-semibold">{next.titre}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

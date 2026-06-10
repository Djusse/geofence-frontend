"use client";

import { useState } from "react";
import { API_CODE_EXAMPLES } from "@/lib/marketing-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import {
  Code2,
  Key,
  Send,
  Layers,
  Webhook,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Shield,
  Zap,
  UserPlus,
  ChevronRight,
} from "lucide-react";

const LANGAGES = [
  { id: "curl", label: "cURL" },
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
] as const;

type LangageId = (typeof LANGAGES)[number]["id"];

// ── Sub-components ────────────────────────────────────────────────────────────

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group rounded-xl overflow-hidden border border-border/50">
      <div className="flex items-center justify-between bg-muted/60 px-4 py-2 border-b border-border/50">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /><span className="text-green-500">Copié</span></>
          ) : (
            <><Copy className="w-3.5 h-3.5" />Copier</>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-slate-950 dark:bg-slate-900 p-4 text-xs sm:text-sm leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function JsonBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-muted/50 border border-border/50 p-4 text-xs leading-relaxed text-foreground font-mono">
      <code>{code}</code>
    </pre>
  );
}

function SectionIcon({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 shrink-0">
      <Icon className="w-5 h-5 text-primary" />
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    POST: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800",
    PUT: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    DELETE: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800",
  };
  return (
    <span className={cn("inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-md border", colors[method] ?? "bg-muted text-muted-foreground")}>
      {method}
    </span>
  );
}

function InfoBox({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "warning" | "tip" }) {
  const styles = {
    default: "bg-primary/5 border-primary/30 text-foreground",
    warning: "bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-200",
    tip: "bg-green-50 border-green-300 text-green-900 dark:bg-green-950/30 dark:border-green-800 dark:text-green-200",
  };
  return (
    <div className={cn("rounded-lg border px-4 py-3 text-sm", styles[variant])}>
      {children}
    </div>
  );
}

function FieldTable({ fields }: { fields: Array<{ field: string; type?: string; required?: boolean; optional?: boolean; default?: string; description: string }> }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border/50">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Champ</th>
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Type</th>
            <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Description</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((f, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
              <td className="p-3 font-mono text-xs text-foreground">{f.field}</td>
              <td className="p-3">
                {f.type && <span className="font-mono text-xs text-primary">{f.type}</span>}
                {f.required && <Badge variant="secondary" className="ml-1 text-xs py-0">requis</Badge>}
                {f.optional && <Badge variant="outline" className="ml-1 text-xs py-0">optionnel</Badge>}
                {f.default && <span className="ml-1 text-xs text-muted-foreground">défaut: {f.default}</span>}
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
    <div className="flex items-start gap-4 pb-6 border-b border-border/50 mb-6">
      <SectionIcon icon={Icon} />
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      </div>
    </div>
  );
}

function LangageTabs({ value, onChange, children }: { value: LangageId; onChange: (v: LangageId) => void; children: React.ReactNode }) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as LangageId)}>
      <TabsList className="bg-muted/60">
        {LANGAGES.map((l) => (
          <TabsTrigger key={l.id} value={l.id} className="text-xs font-medium">{l.label}</TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ApiDocumentationContent() {
  const api = useMarketingContent().pages.api;
  const [sectionActive, setSectionActive] = useState<string>("introduction");
  const [langage, setLangage] = useState<LangageId>("javascript");

  const codeFor = (key: string): string => {
    const ex = API_CODE_EXAMPLES[key as keyof typeof API_CODE_EXAMPLES];
    if (!ex) return "";
    return (ex as Record<string, string>)[langage] ?? "";
  };

  const SECTION_ICONS: Record<string, React.ElementType> = {
    introduction: Code2,
    authentification: Key,
    inscription: UserPlus,
    mesures: Send,
    "mesures-batch": Layers,
    objets: Zap,
    webhooks: Webhook,
    erreurs: AlertTriangle,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* ── Page header ───────────────────────────────────────────── */}
      <div className="mb-12">
        <Badge variant="secondary" className="mb-3 text-xs">{api.badge}</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">{api.title}</h1>
        <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">{api.description}</p>

        <div className="mt-6 inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary/5 border border-primary/20 text-sm">
          <Code2 className="w-4 h-4 text-primary shrink-0" />
          <span className="text-muted-foreground">URL de base :</span>
          <code className="font-mono text-foreground font-medium">{api.baseUrl}</code>
        </div>
      </div>

      {/* ── Layout: sidebar + content ──────────────────────────────── */}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">

        {/* Sidebar */}
        <nav className="lg:sticky lg:top-20 lg:self-start" aria-label={api.navLabel}>
          <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/30">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{api.navLabel}</p>
            </div>
            <div className="p-2 space-y-0.5">
              {api.sections.map((s: { id: string; titre: string }) => {
                const Icon = SECTION_ICONS[s.id] ?? Code2;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSectionActive(s.id)}
                    className={cn(
                      "w-full text-left text-sm px-3 py-2 rounded-lg flex items-center gap-2.5 transition-all duration-150",
                      sectionActive === s.id
                        ? "bg-primary text-primary-foreground font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {s.titre}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Content */}
        <div className="min-w-0">

          {/* ── INTRODUCTION ──────────────────────────────────────── */}
          {sectionActive === "introduction" && (
            <section className="space-y-6">
              <SectionHeader icon={Code2} title={api.introduction.title} subtitle={api.introduction.body} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border/50 bg-card p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{api.introduction.baseUrl}</p>
                  <code className="block text-sm font-mono text-foreground">{api.introduction.baseUrlValue}</code>
                  <p className="text-xs text-muted-foreground">{api.introduction.baseUrlNote}</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-card p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{api.introduction.format}</p>
                  <code className="block text-sm font-mono text-foreground">{api.introduction.formatValue}</code>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold">{api.introduction.pagination}</p>
                <JsonBlock code={api.introduction.paginationExample} />
              </div>
            </section>
          )}

          {/* ── AUTHENTIFICATION ──────────────────────────────────── */}
          {sectionActive === "authentification" && (
            <section className="space-y-8">
              <SectionHeader icon={Key} title={api.auth.title} subtitle={api.auth.intro} />

              {/* JWT */}
              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-border/50 bg-muted/20">
                  <Shield className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.auth.jwt.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.auth.jwt.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono text-foreground">{api.auth.jwt.endpoint}</code>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Corps de la requête</p>
                      <JsonBlock code={api.auth.jwt.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Réponse (200 OK)</p>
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
                </div>
              </div>

              {/* Clé dispositif */}
              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-border/50 bg-muted/20">
                  <Key className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.auth.deviceKey.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.auth.deviceKey.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <InfoBox variant="tip">
                    <span className="font-medium">📍 Où trouver votre clé ? </span>{api.auth.deviceKey.where}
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
          {sectionActive === "inscription" && (
            <section className="space-y-6">
              <SectionHeader icon={UserPlus} title={api.register.title} subtitle={api.register.description} />
              <div className="flex items-center gap-2">
                <MethodBadge method="POST" />
                <code className="text-sm font-mono text-foreground">{api.register.endpoint}</code>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Corps de la requête</p>
                  <JsonBlock code={api.register.requestBody} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Réponse (201 Created)</p>
                  <JsonBlock code={api.register.responseBody} />
                </div>
              </div>
              <div className="rounded-xl border border-border/50 bg-card p-5 space-y-2">
                <p className="text-sm font-semibold">Notes importantes</p>
                <ul className="space-y-2">
                  {api.register.notes.map((note: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
              <LangageTabs value={langage} onChange={setLangage}>
                <TabsContent value={langage} className="mt-3">
                  <CodeBlock code={codeFor("register")} />
                </TabsContent>
              </LangageTabs>
            </section>
          )}

          {/* ── MESURES ───────────────────────────────────────────── */}
          {sectionActive === "mesures" && (
            <section className="space-y-6">
              <SectionHeader icon={Send} title={api.measurements.title} subtitle={api.measurements.description} />

              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <div className="p-5 border-b border-border/50 bg-muted/20 space-y-2">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono">{api.measurements.endpoint}</code>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Key className="w-3.5 h-3.5" />
                    {api.measurements.auth}
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Corps de la requête</p>
                      <JsonBlock code={api.measurements.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Réponse (200 OK)</p>
                      <JsonBlock code={api.measurements.responseBody} />
                    </div>
                  </div>
                  <FieldTable fields={api.measurements.requestFields} />
                </div>
              </div>

              {/* Ping */}
              <div className="rounded-xl border border-border/50 bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <h3 className="font-semibold text-sm">{api.measurements.ping.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{api.measurements.ping.description}</p>
                <div className="flex items-center gap-2">
                  <MethodBadge method="GET" />
                  <code className="text-sm font-mono">{api.measurements.ping.endpoint}</code>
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
                <span className="font-medium">⚡ Limite : </span>{api.measurementsBatch.limit}
              </InfoBox>

              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <div className="p-5 border-b border-border/50 bg-muted/20 space-y-2">
                  <div className="flex items-center gap-2">
                    <MethodBadge method="POST" />
                    <code className="text-sm font-mono">{api.measurementsBatch.endpoint}</code>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Key className="w-3.5 h-3.5" />
                    {api.measurementsBatch.auth}
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Corps de la requête</p>
                      <JsonBlock code={api.measurementsBatch.requestBody} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Réponse (200 OK)</p>
                      <JsonBlock code={api.measurementsBatch.responseBody} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border/50 bg-card p-5 space-y-3">
                <p className="text-sm font-semibold">Avantages du mode batch</p>
                <ul className="space-y-2">
                  {api.measurementsBatch.benefits.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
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

          {/* ── OBJETS ────────────────────────────────────────────── */}
          {sectionActive === "objets" && (
            <section className="space-y-6">
              <SectionHeader icon={Zap} title={api.objects.title} subtitle={api.objects.description} />

              <div className="space-y-2">
                {api.objects.endpoints.map((ep: { method: string; path: string; description: string; auth: string }, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-card hover:bg-muted/30 transition-colors">
                    <MethodBadge method={ep.method} />
                    <code className="text-sm font-mono text-foreground grow">{ep.path}</code>
                    <span className="text-sm text-muted-foreground hidden sm:block">{ep.description}</span>
                    <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                      <Key className="w-3 h-3" />{ep.auth}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold">Paramètres de requête (GET /v1/objets)</p>
                <FieldTable fields={api.objects.queryParams} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Structure d&apos;un objet</p>
                  <JsonBlock code={api.objects.objectStructure} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Corps de création (POST)</p>
                  <JsonBlock code={api.objects.createBody} />
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3">Exemples de code</p>
                <LangageTabs value={langage} onChange={setLangage}>
                  <TabsContent value={langage} className="mt-3">
                    <CodeBlock code={codeFor("listObjets")} />
                  </TabsContent>
                </LangageTabs>
              </div>
            </section>
          )}

          {/* ── WEBHOOKS ──────────────────────────────────────────── */}
          {sectionActive === "webhooks" && (
            <section className="space-y-6">
              <SectionHeader icon={Webhook} title={api.webhooks.title} subtitle={api.webhooks.description} />

              <InfoBox variant="warning">
                {api.webhooks.availability}
              </InfoBox>

              <div className="space-y-3">
                <p className="text-sm font-semibold">Exemple de payload reçu</p>
                <JsonBlock code={api.webhooks.payloadExample} />
              </div>

              <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-border/50 bg-muted/20">
                  <Shield className="w-5 h-5 text-primary" />
                  <div>
                    <h3 className="font-semibold">{api.webhooks.security.title}</h3>
                    <p className="text-sm text-muted-foreground">{api.webhooks.security.description}</p>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">En-tête de signature</p>
                      <JsonBlock code={api.webhooks.security.header} />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">Algorithme</p>
                      <JsonBlock code={api.webhooks.security.algorithm} />
                    </div>
                  </div>
                  <InfoBox variant="warning">
                    <span className="font-medium">⚠️ </span>{api.webhooks.security.note}
                  </InfoBox>
                </div>
              </div>

              <div className="rounded-xl border border-border/50 bg-card p-5 space-y-2">
                <h3 className="font-semibold text-sm">{api.webhooks.retry.title}</h3>
                <p className="text-sm text-muted-foreground">{api.webhooks.retry.description}</p>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3">Vérification de la signature</p>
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
                <p className="text-sm font-semibold">Format des erreurs</p>
                <JsonBlock code={api.errors.errorFormat} />
              </div>

              <div className="overflow-x-auto rounded-xl border border-border/50">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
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
                        <tr key={row.code} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className={`p-3 font-mono font-bold text-base ${color}`}>{row.code}</td>
                          <td className="p-3 font-medium text-foreground">{row.meaning}</td>
                          <td className="p-3 text-muted-foreground">{row.description}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
                <h3 className="font-semibold">{api.errors.rateLimiting.title}</h3>
                <p className="text-sm text-muted-foreground">{api.errors.rateLimiting.description}</p>
                <ul className="space-y-1.5">
                  {api.errors.rateLimiting.limits.map((l: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      {l}
                    </li>
                  ))}
                </ul>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{api.errors.rateLimiting.headers}</p>
                  <JsonBlock code={api.errors.rateLimiting.headersExample} />
                </div>
              </div>
            </section>
          )}

        </div>{/* end content */}
      </div>{/* end grid */}
    </div>
  );
}

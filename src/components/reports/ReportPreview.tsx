"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RapportGenere } from "@/types/reports";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export function ReportPreview({ rapport }: { rapport: RapportGenere }) {
  const p = useAppContent().reports.preview;
  const g = useAppContent().reports.generator;
  const st = useAppContent().status.alertSeverity;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const { statistiques: s } = rapport;

  const severityLabel: Record<string, string> = {
    critical: st.critical,
    warning: st.warning,
    info: st.info,
    critique: st.critical,
    avertissement: st.warning,
  };

  return (
    <div className="space-y-4">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="size-4" aria-hidden />
            {rapport.titre}
          </CardTitle>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="outline">{g.scopes[rapport.portee]}</Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(rapport.plageDate.debut).toLocaleDateString(intl)} →{" "}
              {new Date(rapport.plageDate.fin).toLocaleDateString(intl)}
            </span>
            <span className="text-xs text-muted-foreground">
              {p.generatedOn(new Date(rapport.genereLe).toLocaleString(intl))}
            </span>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <Stat label={p.stats.measurements} value={s.nombreMesures.toLocaleString(intl)} />
        <Stat label={p.stats.alerts} value={String(s.nombreAlertes)} />
        <Stat label={p.stats.objects} value={String(s.objetsConcernes)} />
        {s.moyenne !== undefined && (
          <Stat label={p.stats.average} value={`${s.moyenne.toFixed(1)}`} />
        )}
      </div>

      {rapport.alertesResume && rapport.alertesResume.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium">{p.alertBreakdown}</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            {rapport.alertesResume.map((a) => (
              <div key={a.severite} className="text-center">
                <p className="text-xl font-bold">{a.count}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {severityLabel[a.severite] ?? a.severite}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {rapport.series && rapport.series.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {rapport.series.map((serie) => {
            const data = serie.points.map((pt) => ({
              h: new Date(pt.timestamp).toLocaleTimeString(intl, {
                hour: "2-digit",
                minute: "2-digit",
              }),
              v: pt.valeur,
            }));
            return (
              <Card key={serie.parametreId}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs">
                    {serie.parametreNom}
                    {serie.unite ? ` (${serie.unite})` : ""}
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[180px]">
                  <div className="h-full w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="h" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 9 }} />
                        <Tooltip />
                        <Bar dataKey="v" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </Card>
  );
}

export default ReportPreview;

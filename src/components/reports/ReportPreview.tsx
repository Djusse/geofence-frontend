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

const PORTEE_LABEL: Record<RapportGenere["portee"], string> = {
  objet: "Objet",
  utilisateur: "Personnel",
  plateforme: "Plateforme",
  plateforme: "Plateforme",
};

export function ReportPreview({ rapport }: { rapport: RapportGenere }) {
  const { statistiques: s } = rapport;

  return (
    <div className="space-y-4">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="size-4" aria-hidden />
            {rapport.titre}
          </CardTitle>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="outline">{PORTEE_LABEL[rapport.portee]}</Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(rapport.plageDate.debut).toLocaleDateString("fr-FR")} →{" "}
              {new Date(rapport.plageDate.fin).toLocaleDateString("fr-FR")}
            </span>
            <span className="text-xs text-muted-foreground">
              Généré le {new Date(rapport.genereLe).toLocaleString("fr-FR")}
            </span>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <Stat label="Mesures" value={s.nombreMesures.toLocaleString("fr-FR")} />
        <Stat label="Alertes" value={String(s.nombreAlertes)} />
        <Stat label="Objets" value={String(s.objetsConcernes)} />
        {s.moyenne !== undefined && (
          <Stat label="Moyenne" value={`${s.moyenne.toFixed(1)}`} />
        )}
      </div>

      {rapport.alertesResume && rapport.alertesResume.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium">Répartition des alertes</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            {rapport.alertesResume.map((a) => (
              <div key={a.severite} className="text-center">
                <p className="text-xl font-bold">{a.count}</p>
                <p className="text-xs text-muted-foreground capitalize">{a.severite}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {rapport.series && rapport.series.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {rapport.series.map((serie) => {
            const data = serie.points.map((p) => ({
              h: new Date(p.timestamp).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              v: p.valeur,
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

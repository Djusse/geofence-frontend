"use client";

import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReportPreview } from "./ReportPreview";
import reportsService from "@/lib/reports-service";
import type { PorteeRapport, RapportGenere } from "@/types/reports";
import { useAppContent } from "@/hooks/useAppContent";

const PERIODES = [
  { id: "7d", heures: 24 * 7 },
  { id: "30d", heures: 24 * 30 },
  { id: "90d", heures: 24 * 90 },
] as const;

export interface ReportGeneratorProps {
  porteesDisponibles: PorteeRapport[];
  porteeParDefaut: PorteeRapport;
}

export function ReportGenerator({
  porteesDisponibles,
  porteeParDefaut,
}: ReportGeneratorProps) {
  const g = useAppContent().reports.generator;

  const [portee, setPortee] = useState<PorteeRapport>(porteeParDefaut);
  const [periode, setPeriode] = useState("30d");
  const [titre, setTitre] = useState("");
  const [inclureStats, setInclureStats] = useState(true);
  const [inclureSeries, setInclureSeries] = useState(true);
  const [inclureAlertes, setInclureAlertes] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rapport, setRapport] = useState<RapportGenere | null>(null);

  const plageDate = (() => {
    const p = PERIODES.find((x) => x.id === periode) ?? PERIODES[1];
    const fin = new Date();
    const debut = new Date(fin.getTime() - p.heures * 3600_000);
    return { debut: debut.toISOString(), fin: fin.toISOString() };
  })();

  async function handleGenerate() {
    setIsLoading(true);
    setError(null);
    try {
      const result = await reportsService.genererRapport({
        portee,
        plageDate,
        titre: titre || undefined,
        inclureStatistiques: inclureStats,
        inclureSeries,
        inclureAlertes,
      });
      setRapport(result);
    } catch {
      setError(g.errors.generateFailed);
      setRapport(null);
    } finally {
      setIsLoading(false);
    }
  }

  function exportRapportJson() {
    if (!rapport) return;
    const payload = JSON.stringify(rapport, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-${rapport.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="size-4" aria-hidden />
            {g.title}
          </CardTitle>
          <CardDescription className="text-xs">{g.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{g.scope}</Label>
              <Select value={portee} onValueChange={(v) => v && setPortee(v as PorteeRapport)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {porteesDisponibles.map((p) => (
                    <SelectItem key={p} value={p}>
                      {g.scopes[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{g.period}</Label>
              <Select value={periode} onValueChange={(v) => v && setPeriode(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODES.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {g.periods[p.id]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rapport-titre">{g.titleOptional}</Label>
            <Input
              id="rapport-titre"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder={g.titlePlaceholder}
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={inclureStats} onCheckedChange={(v) => setInclureStats(v === true)} />
              {g.includeStats}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={inclureSeries} onCheckedChange={(v) => setInclureSeries(v === true)} />
              {g.includeCharts}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={inclureAlertes} onCheckedChange={(v) => setInclureAlertes(v === true)} />
              {g.includeAlerts}
            </label>
          </div>

          <Button onClick={() => void handleGenerate()} disabled={isLoading} className="gap-1.5">
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <FileText className="size-4" aria-hidden />
            )}
            {g.generate}
          </Button>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {rapport && (
        <>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={exportRapportJson}>
              {g.exportJson}
            </Button>
          </div>
          <ReportPreview rapport={rapport} />
        </>
      )}
    </div>
  );
}

export default ReportGenerator;

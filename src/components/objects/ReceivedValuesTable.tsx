"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nProvider";
import { tr } from "@/i18n/tr";
import { positionDe } from "@/lib/geo-measures";
import { toIntlLocale } from "@/lib/locale-format";
import type { MesureApi } from "@/lib/measurements-service";

const PAR_PAGE = 20;

/** Toutes les valeurs reçues, une ligne par envoi, même quand la valeur se répète. */
export function ReceivedValuesTable({
  mesures,
  unite,
  valeursAlerte,
}: {
  /** De la plus ancienne à la plus récente. */
  mesures: MesureApi[];
  unite?: string;
  /** États qui déclenchent une alerte ; absent pour les nombres et les positions. */
  valeursAlerte?: string[];
}) {
  const intl = toIntlLocale(useI18n().locale);
  const [visibles, setVisibles] = useState(PAR_PAGE);

  const texte = ({ valeur }: MesureApi) => {
    const nombre = typeof valeur === "number" ? valeur : null;
    if (nombre !== null) return `${nombre.toLocaleString(intl, { maximumFractionDigits: 2 })}${unite ? ` ${unite}` : ""}`;
    const position = valeursAlerte ? null : positionDe(valeur);
    return position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : String(valeur ?? "");
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{tr("Valeurs reçues")}</h3>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground text-xs">
            <tr>
              <th className="px-3 py-2 font-medium">{tr("Reçue le")}</th>
              <th className="px-3 py-2 font-medium">{tr("Valeur")}</th>
              {valeursAlerte && <th className="px-3 py-2 font-medium">{tr("Statut")}</th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {mesures.toReversed().slice(0, visibles).map((m) => (
              <tr key={m.id}>
                <td className="px-3 py-2 text-xs text-muted-foreground tabular-nums">
                  {new Date(m.timestamp).toLocaleString(intl, { dateStyle: "short", timeStyle: "medium" })}
                </td>
                <td className="px-3 py-2 text-xs font-semibold tabular-nums">{texte(m)}</td>
                {valeursAlerte && (
                  <td className="px-3 py-2">
                    {valeursAlerte.some((v) => String(m.valeur).includes(v)) ? (
                      <Badge variant="outline" className="text-[10px] bg-destructive/10 text-destructive border-destructive/20">
                        {tr("Alerte")}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">{tr("Normal")}</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mesures.length > visibles && (
        <Button variant="outline" size="sm" onClick={() => setVisibles((n) => n + PAR_PAGE)}>
          {tr("Afficher plus")}
        </Button>
      )}
    </div>
  );
}

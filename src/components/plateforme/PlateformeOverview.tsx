"use client";

import { tr } from "@/i18n/tr";
import { Building2, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Plateforme } from "@/types/objects";

export function PlateformeOverview({ plateforme }: { plateforme: Plateforme }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Building2 className="size-4 text-primary" aria-hidden />
          {plateforme.nom}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {plateforme.description && (
          <p className="text-muted-foreground">{plateforme.description}</p>
        )}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="size-4 shrink-0" aria-hidden />
          {plateforme.emailContact}
        </div>
        <Badge variant={plateforme.estActive ? "default" : "secondary"}>
          {plateforme.estActive ? tr("Plateforme active") : tr("Plateforme inactive")}
        </Badge>
      </CardContent>
    </Card>
  );
}

export default PlateformeOverview;

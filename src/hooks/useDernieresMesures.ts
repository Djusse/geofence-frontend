"use client";

import { useEffect, useState } from "react";
import measurementsService, { type MesureApi } from "@/lib/measurements-service";

const PERIODE_MS = 15_000;

/** Dernière valeur de chaque mesure d'un objet, relue toutes les 15 s tant que la page est visible. */
export function useDernieresMesures(objetId: string) {
  const [resultat, setResultat] = useState<{ objetId: string; mesures: MesureApi[] } | null>(null);

  useEffect(() => {
    let courant = true;
    const lire = () => {
      if (document.hidden) return;
      measurementsService.dernieresMesures(objetId)
        .then((mesures) => { if (courant) setResultat({ objetId, mesures }); })
        // Une lecture manquée garde les valeurs affichées ; la suivante les rafraîchira.
        .catch(() => { if (courant) setResultat((r) => (r?.objetId === objetId ? r : { objetId, mesures: [] })); });
    };
    lire();
    const minuterie = setInterval(lire, PERIODE_MS);
    document.addEventListener("visibilitychange", lire);
    return () => {
      courant = false;
      clearInterval(minuterie);
      document.removeEventListener("visibilitychange", lire);
    };
  }, [objetId]);

  const mesures = resultat?.objetId === objetId ? resultat.mesures : null;
  const derniere = mesures?.reduce<string | null>((max, m) => (!max || m.timestamp > max ? m.timestamp : max), null) ?? null;
  return { mesures, derniere };
}

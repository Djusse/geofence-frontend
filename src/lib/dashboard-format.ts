import type { AppareilInactif } from "@/types/admin";

export interface InactiviteLabels {
  never: string;
  hours: (count: number) => string;
  days: (count: number) => string;
}

export function formatInactivite(
  appareil: AppareilInactif,
  labels: InactiviteLabels
): string {
  const ref = appareil.inactifDepuis ?? appareil.derniereMesureAt;
  if (!ref) return labels.never;

  const ms = Date.now() - new Date(ref).getTime();
  if (ms < 0) return labels.hours(0);

  const hours = Math.floor(ms / 3_600_000);
  if (hours < 48) return labels.hours(hours);

  return labels.days(Math.floor(hours / 24));
}

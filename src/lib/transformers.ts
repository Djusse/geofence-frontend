/**
 * Data transformation and formatting utilities.
 * All functions are pure (no side effects).
 *
 * Requirements: 4.8, 16.2, 18.3
 */

import { intlLocale, tr } from "@/i18n/tr";

// ---------------------------------------------------------------------------
// Date / time formatting
// ---------------------------------------------------------------------------

/**
 * Formats an ISO 8601 date string for display.
 * @param date   ISO 8601 date string.
 * @param format 'court' → "12/06/2025", 'long' → "12 juin 2025 à 14:30", 'relatif' → "il y a 3 min".
 */
export function formaterDate(
  date: string,
  format: "court" | "long" | "relatif" = "long"
): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return tr("Date invalide");
  }

  if (format === "court") {
    return d.toLocaleDateString(intlLocale(), {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  if (format === "long") {
    return d.toLocaleDateString(intlLocale(), {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // relatif
  const maintenant = Date.now();
  const diffMs = maintenant - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return tr("à l'instant");
  if (diffSec < 3600) {
    const min = Math.floor(diffSec / 60);
    return tr("il y a {0} min", min);
  }
  if (diffSec < 86400) {
    const h = Math.floor(diffSec / 3600);
    return tr("il y a {0} h", h);
  }
  const jours = Math.floor(diffSec / 86400);
  if (jours === 1) return tr("hier");
  if (jours < 30) return tr("il y a {0} jours", jours);
  if (jours < 365) {
    const mois = Math.floor(jours / 30);
    return tr("il y a {0} mois", mois);
  }
  const ans = Math.floor(jours / 365);
  return ans > 1 ? tr("il y a {0} ans", ans) : tr("il y a {0} an", ans);
}

/**
 * Copie un texte dans le presse-papiers. Renvoie `false` si la copie a échoué.
 *
 * `navigator.clipboard` n'existe que sur les pages sécurisées (HTTPS ou localhost) : sur un
 * site servi en HTTP, on passe par une sélection temporaire et la commande `copy`.
 */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission refusée : on tente la méthode de repli.
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.readOnly = true;
  area.style.position = "fixed";
  area.style.opacity = "0";
  // Dans la boîte de dialogue ouverte s'il y en a une, sinon elle reprendrait le focus.
  const focused = document.activeElement as HTMLElement | null;
  (focused?.closest("[role=dialog]") ?? document.body).appendChild(area);
  area.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
    focused?.focus();
  }
}

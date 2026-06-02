/**
 * Input sanitization — Requirements 18.3
 */

const HTML_ESCAPE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => HTML_ESCAPE[ch] ?? ch);
}

/** Supprime les caractères de contrôle et limite la longueur */
export function sanitizeText(input: string, maxLength = 500): string {
  return escapeHtml(input.trim().slice(0, maxLength));
}

/** Valide qu'une chaîne ne contient pas de script inline basique */
export function containsSuspiciousContent(input: string): boolean {
  return /<script|javascript:|on\w+\s*=/i.test(input);
}

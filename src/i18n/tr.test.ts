import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import { marketingEn } from "./marketing/en";
import { marketingFr } from "./marketing/fr";
import { setActiveLocale, tr } from "./tr";
import { EN } from "./ui-en";

/** Textes passés à `tr()` ou `msg()` dans le code. */
function usedKeys(dir: string, found = new Set<string>()): Set<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) usedKeys(file, found);
    else if (/\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node) && /^(tr|msg)$/.test(node.expression.getText(source))) {
          const [first] = node.arguments;
          if (first && ts.isStringLiteralLike(first)) found.add(first.text);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
  }
  return found;
}

/** Chemins de toutes les valeurs d'un dictionnaire. */
function shape(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object") return [prefix];
  return Object.entries(value).flatMap(([key, child]) => shape(child, `${prefix}.${key}`));
}

describe("traduction", () => {
  afterEach(() => setActiveLocale("fr"));

  it("chaque texte de tr() a sa traduction anglaise", () => {
    const missing = [...usedKeys(path.resolve(__dirname, ".."))].filter((key) => !(key in EN));
    expect(missing).toEqual([]);
  });

  it("garde les mêmes {n} dans les deux langues", () => {
    const slots = (text: string) => (text.match(/\{\d+\}/g) ?? []).sort().join();
    expect(Object.entries(EN).filter(([fr, en]) => slots(fr) !== slots(en))).toEqual([]);
  });

  it("traduit et substitue les valeurs", () => {
    expect(tr("Plage {0} : au moins un seuil (minimum ou maximum) doit être activé.", 2)).toContain("Plage 2");
    setActiveLocale("en");
    expect(tr("Plage {0} : au moins un seuil (minimum ou maximum) doit être activé.", 2)).toContain("Range 2");
  });

  it("le site vitrine a les mêmes sections en français et en anglais", () => {
    const en = new Set(shape(marketingEn));
    expect(shape(marketingFr).filter((key) => !en.has(key))).toEqual([]);
  });
});

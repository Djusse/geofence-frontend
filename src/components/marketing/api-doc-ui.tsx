"use client";

import { localizeCode } from "@/i18n/code-en";
import { tr } from "@/i18n/tr";
import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

/** Groupes, dans l'ordre : commentaire, clé JSON, chaîne, mot-clé, nombre. */
const TOKEN =
  /(\/\/ [^\n]*|# [^\n]*)|("[^"\n]*"(?=\s*:))|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|(\b(?:const|await|async|import|from|return|new|public|static|void|class|def|if|else|try|except|catch|for|true|false|null|None|True|False|curl|GET|POST|PUT|PATCH|DELETE)\b)|(\b\d+(?:\.\d+)?\b)/g;

const TOKEN_CLASS = [
  "text-white/55",
  "text-[#ff9d66]",
  "text-[#b5d0ff]",
  "font-semibold text-[#ff8a4c]",
  "text-[#ffd0b3]",
];

/** Coloration légère, commune au JSON et aux langages des exemples. */
function Highlighted({ code }: { code: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    parts.push(
      code.slice(last, match.index),
      <span key={match.index} className={TOKEN_CLASS[kind]}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  parts.push(code.slice(last));
  return <code>{parts}</code>;
}

export function JsonBlock({ code: source }: { code: string }) {
  const code = localizeCode(source);
  return (
    <pre className="overflow-x-auto rounded-2xl bg-[#0F172A] p-5 font-mono text-[13px] leading-relaxed text-white/90">
      <Highlighted code={code} />
    </pre>
  );
}

export function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    POST: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800",
    PUT: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    PATCH: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    DELETE: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800",
  };
  return (
    <span
      className={cn(
        "inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-md border",
        colors[method] ?? "bg-muted text-muted-foreground"
      )}
    >
      {method}
    </span>
  );
}

export function CodeBlock({ code: source }: { code: string }) {
  const code = localizeCode(source);
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    if (!(await copyText(code))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="overflow-hidden rounded-2xl bg-[#0F172A]">
      <div className="flex items-center justify-end border-b border-white/10 px-4 py-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-white/75 transition-colors hover:text-white"
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#ff8a4c]" />
              <span className="text-[#ff8a4c]">{tr("Copié")}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              {tr("Copier")}
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-white/90">
        <Highlighted code={code} />
      </pre>
    </div>
  );
}

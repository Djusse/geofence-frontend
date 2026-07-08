"use client";

import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function JsonBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-muted/50 border border-border/50 p-4 text-xs leading-relaxed text-foreground font-mono">
      <code>{code}</code>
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

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group rounded-xl overflow-hidden border border-border/50">
      <div className="flex items-center justify-between bg-muted/60 px-4 py-2 border-b border-border/50">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
              <span className="text-green-500">Copié</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copier
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-slate-950 dark:bg-slate-900 p-4 text-xs sm:text-sm leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

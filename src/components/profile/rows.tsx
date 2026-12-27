import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

export function Bloc({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-sm font-semibold text-[#061939]">{titre}</h2>
      <div className="divide-y rounded-2xl border bg-white">{children}</div>
    </section>
  );
}

export function Ligne({ titre, detail, action, children }: {
  titre: ReactNode; detail?: ReactNode; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="px-4 py-3.5 sm:px-5">
      <div className="flex min-h-9 items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-[#061939]">{titre}</div>
          {detail && <div className="text-sm break-words text-muted-foreground">{detail}</div>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  );
}

export function BoutonModifier({ quoi, onClick }: { quoi: string; onClick: () => void }) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick} aria-label={`${tr("Modifier")} : ${quoi}`}>
      {tr("Modifier")}
    </Button>
  );
}

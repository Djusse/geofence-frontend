"use client";

import { useId, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { libelleStatutCapteur, type ResultatEssai, type StatutCapteur } from "@/lib/device-manager-service";

/** Champ de formulaire avec aide et suggestions (chemins trouvés lors d'un essai). */
export function Champ({
  label, aide, value, onChange, suggestions, requis, className, ...props
}: {
  label: string;
  aide?: ReactNode;
  value: string;
  onChange: (valeur: string) => void;
  suggestions?: string[];
  requis?: boolean;
} & Omit<React.ComponentProps<typeof Input>, "value" | "onChange">) {
  const id = useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {requis && <span className="text-destructive" aria-hidden>*</span>}
      </Label>
      <Input
        id={id}
        value={value}
        required={requis}
        onChange={(e) => onChange(e.target.value)}
        list={suggestions?.length ? `${id}-liste` : undefined}
        aria-describedby={aide ? `${id}-aide` : undefined}
        autoComplete="off"
        spellCheck={false}
        {...props}
      />
      {suggestions?.length ? (
        <datalist id={`${id}-liste`}>
          {suggestions.map((s) => <option key={s} value={s} />)}
        </datalist>
      ) : null}
      {aide && <p id={`${id}-aide`} className="text-xs text-muted-foreground">{aide}</p>}
    </div>
  );
}

const COULEURS: Record<StatutCapteur, string> = {
  stock: "bg-slate-100 text-slate-700",
  en_attente: "bg-blue-50 text-blue-700",
  actif: "bg-green-50 text-green-700",
  silencieux: "bg-amber-50 text-amber-800",
  erreur: "bg-red-50 text-red-700",
  desactive: "bg-slate-100 text-slate-500",
};

export function StatutCapteurBadge({ statut }: { statut: StatutCapteur }) {
  return <Badge className={cn("border-transparent", COULEURS[statut])}>{libelleStatutCapteur(statut)}</Badge>;
}

/** Confirmation discrète après une action réussie. */
export function Message({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
      <CheckCircle2 className="size-4 shrink-0" aria-hidden />{children}
    </p>
  );
}

export function MessageErreur({ children }: { children: ReactNode }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertTriangle className="size-4" aria-hidden />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

/** Réponse brute du fabricant après un essai, avec le verdict en une ligne. */
export function ReponseEssai({ resultat, resume }: { resultat: ResultatEssai; resume: string }) {
  if (!resultat.ok) return <MessageErreur>{resultat.erreur}</MessageErreur>;
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-2 text-sm font-medium text-green-700" role="status">
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        {resume}
      </p>
      <details className="rounded-lg border bg-muted/30">
        <summary className="cursor-pointer px-3 py-2 text-xs font-medium">{tr("Voir la réponse complète")}</summary>
        <pre className="max-h-64 overflow-auto border-t p-3 text-xs">{resultat.reponse}</pre>
      </details>
    </div>
  );
}

export function Confirmation({
  titre, description, action, onConfirm, onClose, enCours, erreur,
}: {
  titre: string;
  description: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
  enCours: boolean;
  erreur?: string | null;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && !enCours && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {erreur && <MessageErreur>{erreur}</MessageErreur>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={enCours}>{tr("Annuler")}</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={enCours}>{action}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function afficherValeur(valeur: unknown): string {
  if (valeur === null || valeur === undefined) return "—";
  return typeof valeur === "object" ? Object.values(valeur).join(", ") : String(valeur);
}

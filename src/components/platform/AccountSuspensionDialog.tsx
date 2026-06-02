"use client";

import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface AccountSuspensionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountLabel: string;
  mode: "suspendre" | "reactiver";
  onConfirm: (raison?: string) => Promise<void>;
  isLoading?: boolean;
}

export function AccountSuspensionDialog({
  open,
  onOpenChange,
  accountLabel,
  mode,
  onConfirm,
  isLoading = false,
}: AccountSuspensionDialogProps) {
  const [raison, setRaison] = useState("");

  async function handleConfirm() {
    await onConfirm(mode === "suspendre" ? raison : undefined);
    setRaison("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-amber-500" aria-hidden />
            {mode === "suspendre" ? "Suspendre le compte" : "Réactiver le compte"}
          </DialogTitle>
          <DialogDescription>
            {mode === "suspendre"
              ? `Le compte « ${accountLabel} » sera suspendu et ne pourra plus accéder à la plateforme.`
              : `Le compte « ${accountLabel} » sera réactivé.`}
          </DialogDescription>
        </DialogHeader>
        {mode === "suspendre" && (
          <div className="space-y-2 py-2">
            <Label htmlFor="raison">Raison de la suspension</Label>
            <Textarea
              id="raison"
              value={raison}
              onChange={(e) => setRaison(e.target.value)}
              placeholder="Ex. Impayé, violation des CGU…"
              required
              rows={3}
            />
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Annuler
          </Button>
          <Button
            variant={mode === "suspendre" ? "destructive" : "default"}
            onClick={() => void handleConfirm()}
            disabled={isLoading || (mode === "suspendre" && !raison.trim())}
          >
            {isLoading && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
            {mode === "suspendre" ? "Suspendre" : "Réactiver"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AccountSuspensionDialog;

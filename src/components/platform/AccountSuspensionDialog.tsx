"use client";

import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useAppContent } from "@/hooks/useAppContent";
import { normalizeError } from "@/lib/error-handler";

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
  const s = useAppContent().platform.accounts.suspension;
  const [raison, setRaison] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);

  function fermer() {
    setRaison("");
    setErreur(null);
    onOpenChange(false);
  }

  async function handleConfirm() {
    setErreur(null);
    try {
      await onConfirm(mode === "suspendre" ? raison : undefined);
    } catch (err) {
      setErreur(normalizeError(err).message);
      return;
    }
    fermer();
  }

  return (
    <Dialog open={open} onOpenChange={(value) => (value ? onOpenChange(true) : fermer())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-amber-500" aria-hidden />
            {mode === "suspendre" ? s.suspendTitle : s.reactivateTitle}
          </DialogTitle>
          <DialogDescription>
            {mode === "suspendre"
              ? s.suspendDesc(accountLabel)
              : s.reactivateDesc(accountLabel)}
          </DialogDescription>
        </DialogHeader>
        {mode === "suspendre" && (
          <div className="space-y-2 py-2">
            <Label htmlFor="raison">{s.reason}</Label>
            <Textarea
              id="raison"
              value={raison}
              onChange={(e) => setRaison(e.target.value)}
              placeholder={s.reasonPlaceholder}
              required
              rows={3}
            />
          </div>
        )}
        {erreur && (
          <p role="alert" className="text-sm text-destructive">
            {erreur}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={fermer} disabled={isLoading}>
            {s.cancel}
          </Button>
          <Button
            variant={mode === "suspendre" ? "destructive" : "default"}
            onClick={() => void handleConfirm()}
            disabled={isLoading || (mode === "suspendre" && !raison.trim())}
          >
            {isLoading && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
            {mode === "suspendre" ? s.confirmSuspend : s.confirmReactivate}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AccountSuspensionDialog;

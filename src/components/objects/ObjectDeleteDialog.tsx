"use client";

/**
 * ObjectDeleteDialog — Confirmation dialog before permanently deleting an object.
 *
 * Requirements: 3.8, 16.4
 */

import { useState } from "react";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ObjectDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  objectName: string;
  onConfirm: () => Promise<void>;
  isLoading?: boolean;
}

export function ObjectDeleteDialog({
  open,
  onOpenChange,
  objectName,
  onConfirm,
  isLoading = false,
}: ObjectDeleteDialogProps) {
  const [confirmText, setConfirmText] = useState("");
  const isConfirmed = confirmText.trim() === objectName.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/15">
              <AlertTriangle className="size-5 text-destructive" />
            </div>
            <DialogTitle className="text-base">Supprimer l&apos;objet</DialogTitle>
          </div>
          <DialogDescription className="text-sm leading-relaxed">
            Cette action est <strong>irréversible</strong>. L&apos;objet{" "}
            <span className="font-semibold text-foreground">&quot;{objectName}&quot;</span>, tous
            ses paramètres, mesures et alertes associés seront définitivement supprimés.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <p className="text-sm text-muted-foreground">
            Pour confirmer, tapez le nom de l&apos;objet ci-dessous :
          </p>
          <Input
            id="confirm-delete"
            placeholder={objectName}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={isLoading}
            aria-label="Nom de l'objet pour confirmation"
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setConfirmText("");
            }}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={!isConfirmed || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 mr-1.5 animate-spin" />
                Suppression…
              </>
            ) : (
              <>
                <Trash2 className="size-4 mr-1.5" />
                Supprimer définitivement
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ObjectDeleteDialog;

"use client";

/**
 * Confirmation dialog before API key regeneration.
 * Requirements: 7.5, 13.2
 */

import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ApiKeyRegenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  isLoading?: boolean;
}

export function ApiKeyRegenerateDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
}: ApiKeyRegenerateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-amber-500" aria-hidden />
            Régénérer la clé API ?
          </DialogTitle>
          <DialogDescription>
            L&apos;ancienne clé sera immédiatement invalidée. Tous les appareils
            utilisant l&apos;ancienne clé cesseront d&apos;envoyer des mesures
            jusqu&apos;à mise à jour de leur configuration.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={() => void onConfirm()}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin mr-2" aria-hidden />
                Régénération…
              </>
            ) : (
              "Régénérer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ApiKeyRegenerateDialog;

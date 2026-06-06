"use client";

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
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";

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
  const d = useAppContent().objects.deleteDialog;
  const { t } = useI18n();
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
            <DialogTitle className="text-base">{d.title}</DialogTitle>
          </div>
          <DialogDescription className="text-sm leading-relaxed">
            {d.description(objectName)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <p className="text-sm text-muted-foreground">{d.confirmHint}</p>
          <Input
            id="confirm-delete"
            placeholder={objectName}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={isLoading}
            aria-label={d.confirmAria}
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
            {t.common.cancel}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={!isConfirmed || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 mr-1.5 animate-spin" />
                {d.deleting}
              </>
            ) : (
              <>
                <Trash2 className="size-4 mr-1.5" />
                {d.deleteForever}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ObjectDeleteDialog;

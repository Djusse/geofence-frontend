"use client";
/* eslint-disable react-hooks/set-state-in-effect */

/**
 * ObjectForm — form for creating or editing a monitored object.
 *
 * Supports free-form creation for Individual users and template-based
 * creation for Plateforme members.
 *
 * Requirements: 3.2, 3.3, 3.4, 3.7, 10.3
 */

import { useState, useEffect } from "react";
import { X, Loader2, Save, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import type { ObjectPhoto } from "@/types/object-photo";
import { ObjectPhotosUpload } from "./ObjectPhotosUpload";

// ---------------------------------------------------------------------------
// Predefined object types for free-form creation
// ---------------------------------------------------------------------------

const TYPES_OBJETS = [
  "Agriculture",
  "BTP / Construction",
  "Énergie",
  "Environnement",
  "Industrie",
  "Logistique & Transport",
  "Santé",
  "Sécurité",
  "Smart City",
  "Technologie",
  "Autre",
];

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormData {
  nom: string;
  description: string;
  type: string;
  typePersonnalise: string;
}

interface ErreurFormulaire {
  [key: string]: string | undefined;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface ObjectFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** If provided, the form is in "edit" mode pre-filled with the object's data. */
  object?: MonitoredObject | null;
  onSubmit: (data: { nom: string; description: string; type: string }) => Promise<void>;
  isLoading?: boolean;
  photos?: ObjectPhoto[];
  photosLoading?: boolean;
  onUploadPhotos?: (files: File[]) => Promise<void>;
  onDeletePhoto?: (photoId: string) => Promise<void>;
}

export function ObjectForm({
  open,
  onOpenChange,
  object,
  onSubmit,
  isLoading = false,
  photos = [],
  photosLoading = false,
  onUploadPhotos,
  onDeletePhoto,
}: ObjectFormProps) {
  const isEditing = !!object;

  const [form, setForm] = useState<FormData>({
    nom: "",
    description: "",
    type: TYPES_OBJETS[0],
    typePersonnalise: "",
  });
  const [errors, setErrors] = useState<ErreurFormulaire>({});
  const [showCustomType, setShowCustomType] = useState(false);

  // Pre-fill when editing
  useEffect(() => {
    if (object) {
      const typeKnown = TYPES_OBJETS.includes(object.type);
      setForm({
        nom: object.name,
        description: object.description ?? "",
        type: typeKnown ? object.type : "Autre",
        typePersonnalise: typeKnown ? "" : object.type,
      });
      setShowCustomType(!typeKnown);
    } else {
      setForm({ nom: "", description: "", type: TYPES_OBJETS[0], typePersonnalise: "" });
      setShowCustomType(false);
    }
    setErrors({});
  }, [object, open]);

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  function validate(): boolean {
    const e: ErreurFormulaire = {};
    if (!form.nom.trim()) e.nom = "Le nom de l\u0027objet est requis.";
    else if (form.nom.trim().length > 100) e.nom = "Le nom ne peut pas dépasser 100 caractères.";

    if (showCustomType && !form.typePersonnalise.trim()) {
      e.type = "Veuillez saisir un type personnalisé.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    const type = showCustomType ? form.typePersonnalise.trim() : form.type;

    await onSubmit({
      nom: form.nom.trim(),
      description: form.description.trim(),
      type,
    });
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {isEditing ? "Modifier l\u0027objet" : "Créer un nouvel objet"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Mettez à jour les informations de base de cet objet."
              : "Définissez le nom, le type et la description de l\u0027objet à surveiller."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
          {/* Nom */}
          <div className="space-y-1.5">
            <Label htmlFor="obj-nom">
              Nom <span className="text-destructive">*</span>
            </Label>
            <Input
              id="obj-nom"
              placeholder="Ex. Camion de livraison B-480"
              value={form.nom}
              onChange={(e) => setForm((prev) => ({ ...prev, nom: e.target.value }))}
              aria-invalid={!!errors.nom}
              aria-describedby={errors.nom ? "obj-nom-error" : undefined}
              disabled={isLoading}
              maxLength={100}
            />
            <div className="flex justify-between items-center">
              {errors.nom ? (
                <p id="obj-nom-error" className="text-xs text-destructive">
                  {errors.nom}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-muted-foreground ml-auto">
                {form.nom.length}/100
              </span>
            </div>
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <Label htmlFor="obj-type">Type</Label>
            <select
              id="obj-type"
              value={form.type}
              onChange={(e) => {
                const val = e.target.value;
                setForm((prev) => ({ ...prev, type: val }));
                setShowCustomType(val === "Autre");
              }}
              disabled={isLoading}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
            >
              {TYPES_OBJETS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {showCustomType && (
              <Input
                id="obj-type-custom"
                placeholder="Saisir un type personnalisé…"
                value={form.typePersonnalise}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, typePersonnalise: e.target.value }))
                }
                aria-invalid={!!errors.type}
                aria-describedby={errors.type ? "obj-type-error" : undefined}
                disabled={isLoading}
                className="mt-2"
              />
            )}
            {errors.type && (
              <p id="obj-type-error" className="text-xs text-destructive">
                {errors.type}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="obj-desc">Description</Label>
            <Textarea
              id="obj-desc"
              placeholder="Décrivez brièvement l\u0027objet à surveiller…"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              disabled={isLoading}
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">
              {form.description.length}/500
            </p>
          </div>

          {isEditing && object && onUploadPhotos && onDeletePhoto && (
            <ObjectPhotosUpload
              objectId={object.id}
              photos={photos}
              isLoading={photosLoading}
              compact
              onUpload={onUploadPhotos}
              onDelete={onDeletePhoto}
            />
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              <X className="size-4 mr-1.5" />
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-4 mr-1.5 animate-spin" />
                  {isEditing ? "Enregistrement…" : "Création…"}
                </>
              ) : isEditing ? (
                <>
                  <Save className="size-4 mr-1.5" />
                  Enregistrer
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 mr-1.5" />
                  Créer l&apos;objet
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ObjectForm;

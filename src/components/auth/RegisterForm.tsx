"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, CheckCircle2, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthRainbowButton } from "@/components/auth/AuthRainbowButton";
import { useAuth } from "@/hooks/useAuth";
import authService from "@/lib/auth-service";
import { AUTH_CARD } from "@/lib/auth-ui";
import { cn } from "@/lib/utils";
import { PlanSelectionStep } from "@/components/auth/PlanSelectionStep";
import type {
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
} from "@/types/auth";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TypeCompte = "particulier" | "plateforme";
type Etape = 1 | 2 | 3 | 4;

interface ErreurFormulaire {
  [key: string]: string | undefined;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SECTEURS = [
  "Agriculture",
  "BTP / Construction",
  "Commerce & Distribution",
  "Énergie & Utilities",
  "Industrie & Manufacture",
  "Logistique & Transport",
  "Santé",
  "Services",
  "Technologie",
  "Autre",
];

function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "L'adresse e-mail est requise.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Veuillez saisir une adresse e-mail valide.";
}

function validateMotDePasse(mdp: string): string | undefined {
  if (!mdp) return "Le mot de passe est requis.";
  if (mdp.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (!/[A-Z]/.test(mdp)) return "Le mot de passe doit contenir au moins une majuscule.";
  if (!/[0-9]/.test(mdp)) return "Le mot de passe doit contenir au moins un chiffre.";
}

function validateConfirmation(mdp: string, confirm: string): string | undefined {
  if (!confirm) return "La confirmation du mot de passe est requise.";
  if (mdp !== confirm) return "Les mots de passe ne correspondent pas.";
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function IndicateurEtapes({ etape }: { etape: Etape }) {
  const etapes = [
    { num: 1, label: "Type" },
    { num: 2, label: "Plan" },
    { num: 3, label: "Infos" },
    { num: 4, label: "E-mail" },
  ];

  return (
    <div className="flex items-center justify-center gap-2 mb-2" aria-label="Progression de l'inscription">
      {etapes.map((e, i) => (
        <div key={e.num} className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all",
                etape >= e.num
                  ? "bg-gradient-to-br from-[#2fd5aa] to-[#157a62] text-white shadow-sm"
                  : "bg-slate-100 text-slate-400"
              )}
              aria-current={etape === e.num ? "step" : undefined}
            >
              {etape > e.num ? <CheckCircle2 className="size-4" /> : e.num}
            </div>
            <span className="text-[10px] font-medium text-slate-500 hidden sm:block">{e.label}</span>
          </div>
          {i < etapes.length - 1 && (
            <div
              className={cn(
                "h-px w-8 transition-colors",
                etape > e.num ? "bg-[#1fa882]/60" : "bg-slate-200"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 1 — Account type selection
// ---------------------------------------------------------------------------

const COMPARAISON_PARTICULIER = [
  "Objets libres sans template",
  "Alertes par e-mail",
  "Configuration autonome",
];

const COMPARAISON_PLATEFORME = [
  "Templates d'objets standardisés",
  "Webhooks et clés API org.",
  "Statistiques multi-utilisateurs",
];

function EtapeTypeCompte({
  typeCompte,
  onSelect,
}: {
  typeCompte: TypeCompte | null;
  onSelect: (type: TypeCompte) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground text-center">
        Choisissez le type de compte qui correspond à votre usage.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelect("particulier")}
          className={cn(
            "flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1fa882]/40 min-h-[44px] touch-manipulation",
            typeCompte === "particulier"
              ? "border-[#1fa882] bg-[#1fa882]/5 shadow-md shadow-[#1fa882]/10"
              : "border-slate-200 bg-white hover:border-[#1fa882]/40 hover:bg-slate-50"
          )}
          aria-pressed={typeCompte === "particulier"}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1fa882]/10 text-[#157a62]">
              <User className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-neutral-900">Particulier</p>
              <p className="text-xs text-slate-500">Usage personnel, monitoring direct</p>
            </div>
          </div>
          <ul className="space-y-1 pl-1 text-xs text-slate-600">
            {COMPARAISON_PARTICULIER.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3 shrink-0 text-[#157a62]" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </button>

        <button
          type="button"
          onClick={() => onSelect("plateforme")}
          className={cn(
            "flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1fa882]/40 min-h-[44px] touch-manipulation",
            typeCompte === "plateforme"
              ? "border-[#1fa882] bg-[#1fa882]/5 shadow-md shadow-[#1fa882]/10"
              : "border-slate-200 bg-white hover:border-[#1fa882]/40 hover:bg-slate-50"
          )}
          aria-pressed={typeCompte === "plateforme"}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1fa882]/10 text-[#157a62]">
              <Building2 className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-neutral-900">Plateforme</p>
              <p className="text-xs text-slate-500">Entreprise, équipe, intégration API</p>
            </div>
          </div>
          <ul className="space-y-1 pl-1 text-xs text-slate-600">
            {COMPARAISON_PLATEFORME.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3 shrink-0 text-[#157a62]" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Vous hésitez ? Les particuliers créent des objets librement ; les plateformes
        standardisent le monitoring via des templates.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Password field with toggle
// ---------------------------------------------------------------------------

function ChampMotDePasse({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder="••••••••"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
          className="pr-9"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          tabIndex={0}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — Particulier form
// ---------------------------------------------------------------------------

interface FormParticulier {
  prenom: string;
  nom: string;
  email: string;
  motDePasse: string;
  confirmation: string;
  cgu: boolean;
}

function EtapeFormulaireParticulier({
  data,
  onChange,
  errors,
  isLoading,
}: {
  data: FormParticulier;
  onChange: (patch: Partial<FormParticulier>) => void;
  errors: ErreurFormulaire;
  isLoading: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prenom">Prénom</Label>
          <Input
            id="prenom"
            type="text"
            autoComplete="given-name"
            placeholder="Jean"
            value={data.prenom}
            onChange={(e) => onChange({ prenom: e.target.value })}
            aria-invalid={!!errors.prenom}
            aria-describedby={errors.prenom ? "prenom-error" : undefined}
            disabled={isLoading}
          />
          {errors.prenom && (
            <p id="prenom-error" className="text-xs text-destructive">{errors.prenom}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nom">Nom</Label>
          <Input
            id="nom"
            type="text"
            autoComplete="family-name"
            placeholder="Dupont"
            value={data.nom}
            onChange={(e) => onChange({ nom: e.target.value })}
            aria-invalid={!!errors.nom}
            aria-describedby={errors.nom ? "nom-error" : undefined}
            disabled={isLoading}
          />
          {errors.nom && (
            <p id="nom-error" className="text-xs text-destructive">{errors.nom}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email-p">Adresse e-mail</Label>
        <Input
          id="email-p"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.com"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-p-error" : undefined}
          disabled={isLoading}
        />
        {errors.email && (
          <p id="email-p-error" className="text-xs text-destructive">{errors.email}</p>
        )}
      </div>

      <ChampMotDePasse
        id="mdp-p"
        label="Mot de passe"
        value={data.motDePasse}
        onChange={(v) => onChange({ motDePasse: v })}
        error={errors.motDePasse}
        autoComplete="new-password"
        disabled={isLoading}
      />
      <ChampMotDePasse
        id="confirm-p"
        label="Confirmer le mot de passe"
        value={data.confirmation}
        onChange={(v) => onChange({ confirmation: v })}
        error={errors.confirmation}
        autoComplete="new-password"
        disabled={isLoading}
      />

      <div className="flex items-start gap-2 mt-1">
        <Checkbox
          id="cgu-p"
          checked={data.cgu}
          onCheckedChange={(checked) => onChange({ cgu: checked === true })}
          disabled={isLoading}
          aria-invalid={!!errors.cgu}
        />
        <label htmlFor="cgu-p" className="text-sm leading-snug cursor-pointer select-none">
          J&apos;accepte les{" "}
          <Link href="/cgu" className="underline underline-offset-2 hover:text-foreground" target="_blank">
            Conditions Générales d&apos;Utilisation
          </Link>
        </label>
      </div>
      {errors.cgu && (
        <p className="text-xs text-destructive -mt-1">{errors.cgu}</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — Plateforme form
// ---------------------------------------------------------------------------

interface FormPlateforme {
  nomPlateforme: string;
  secteurActivite: string;
  prenomAdmin: string;
  nomAdmin: string;
  email: string;
  motDePasse: string;
  confirmation: string;
  cgu: boolean;
}

function EtapeFormulairePlateforme({
  data,
  onChange,
  errors,
  isLoading,
}: {
  data: FormPlateforme;
  onChange: (patch: Partial<FormPlateforme>) => void;
  errors: ErreurFormulaire;
  isLoading: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nomOrg">Nom de l&apos;plateforme</Label>
        <Input
          id="nomOrg"
          type="text"
          autoComplete="plateforme"
          placeholder="Acme SAS"
          value={data.nomPlateforme}
          onChange={(e) => onChange({ nomPlateforme: e.target.value })}
          aria-invalid={!!errors.nomPlateforme}
          aria-describedby={errors.nomPlateforme ? "nomOrg-error" : undefined}
          disabled={isLoading}
        />
        {errors.nomPlateforme && (
          <p id="nomOrg-error" className="text-xs text-destructive">{errors.nomPlateforme}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="secteur">Secteur d&apos;activité</Label>
        <select
          id="secteur"
          value={data.secteurActivite}
          onChange={(e) => onChange({ secteurActivite: e.target.value })}
          disabled={isLoading}
          aria-invalid={!!errors.secteurActivite}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <option value="">Sélectionner un secteur…</option>
          {SECTEURS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {errors.secteurActivite && (
          <p className="text-xs text-destructive">{errors.secteurActivite}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prenomAdmin">Prénom (admin)</Label>
          <Input
            id="prenomAdmin"
            type="text"
            autoComplete="given-name"
            placeholder="Jean"
            value={data.prenomAdmin}
            onChange={(e) => onChange({ prenomAdmin: e.target.value })}
            aria-invalid={!!errors.prenomAdmin}
            disabled={isLoading}
          />
          {errors.prenomAdmin && (
            <p className="text-xs text-destructive">{errors.prenomAdmin}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nomAdmin">Nom (admin)</Label>
          <Input
            id="nomAdmin"
            type="text"
            autoComplete="family-name"
            placeholder="Dupont"
            value={data.nomAdmin}
            onChange={(e) => onChange({ nomAdmin: e.target.value })}
            aria-invalid={!!errors.nomAdmin}
            disabled={isLoading}
          />
          {errors.nomAdmin && (
            <p className="text-xs text-destructive">{errors.nomAdmin}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email-o">Adresse e-mail</Label>
        <Input
          id="email-o"
          type="email"
          autoComplete="email"
          placeholder="admin@acme.com"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-o-error" : undefined}
          disabled={isLoading}
        />
        {errors.email && (
          <p id="email-o-error" className="text-xs text-destructive">{errors.email}</p>
        )}
      </div>

      <ChampMotDePasse
        id="mdp-o"
        label="Mot de passe"
        value={data.motDePasse}
        onChange={(v) => onChange({ motDePasse: v })}
        error={errors.motDePasse}
        autoComplete="new-password"
        disabled={isLoading}
      />
      <ChampMotDePasse
        id="confirm-o"
        label="Confirmer le mot de passe"
        value={data.confirmation}
        onChange={(v) => onChange({ confirmation: v })}
        error={errors.confirmation}
        autoComplete="new-password"
        disabled={isLoading}
      />

      <div className="flex items-start gap-2 mt-1">
        <Checkbox
          id="cgu-o"
          checked={data.cgu}
          onCheckedChange={(checked) => onChange({ cgu: checked === true })}
          disabled={isLoading}
          aria-invalid={!!errors.cgu}
        />
        <label htmlFor="cgu-o" className="text-sm leading-snug cursor-pointer select-none">
          J&apos;accepte les{" "}
          <Link href="/cgu" className="underline underline-offset-2 hover:text-foreground" target="_blank">
            Conditions Générales d&apos;Utilisation
          </Link>
        </label>
      </div>
      {errors.cgu && (
        <p className="text-xs text-destructive -mt-1">{errors.cgu}</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 3 — Success
// ---------------------------------------------------------------------------

function EtapeSucces({
  email,
  onRenvoyer,
  renvoiEnCours,
  messageRenvoi,
}: {
  email: string;
  onRenvoyer: () => void;
  renvoiEnCours: boolean;
  messageRenvoi?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1fa882]/10 text-[#157a62]">
        <CheckCircle2 className="size-8" />
      </div>
      <div>
        <p className="text-base font-bold text-neutral-900">Compte créé avec succès !</p>
        <p className="mt-1 text-sm text-slate-600">
          Un e-mail de vérification a été envoyé à{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </p>
      </div>
      <p className="text-sm text-muted-foreground max-w-xs">
        Cliquez sur le lien dans l&apos;e-mail pour activer votre compte avant de vous
        connecter.
      </p>
      {messageRenvoi && (
        <p className="text-xs text-primary" role="status">
          {messageRenvoi}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRenvoyer}
        disabled={renvoiEnCours}
        className="min-h-[44px]"
      >
        {renvoiEnCours ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Envoi…
          </>
        ) : (
          "Renvoyer l'e-mail de vérification"
        )}
      </Button>
      <p className="text-xs text-muted-foreground">
        Vous ne trouvez pas l&apos;e-mail ? Vérifiez votre dossier spam.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main RegisterForm component
// ---------------------------------------------------------------------------

const DEFAULT_PARTICULIER: FormParticulier = {
  prenom: "",
  nom: "",
  email: "",
  motDePasse: "",
  confirmation: "",
  cgu: false,
};

const DEFAULT_PLATEFORME: FormPlateforme = {
  nomPlateforme: "",
  secteurActivite: "",
  prenomAdmin: "",
  nomAdmin: "",
  email: "",
  motDePasse: "",
  confirmation: "",
  cgu: false,
};

export function RegisterForm() {
  const { register, isLoading, clearError } = useAuth();

  const [etape, setEtape] = useState<Etape>(1);
  const [typeCompte, setTypeCompte] = useState<TypeCompte | null>(null);
  const [particulier, setParticulier] = useState<FormParticulier>(DEFAULT_PARTICULIER);
  const [plateforme, setPlateforme] = useState<FormPlateforme>(DEFAULT_PLATEFORME);
  const [errors, setErrors] = useState<ErreurFormulaire>({});
  const [emailConfirmation, setEmailConfirmation] = useState("");
  const [planId, setPlanId] = useState<string | null>(null);
  const [renvoiEnCours, setRenvoiEnCours] = useState(false);
  const [messageRenvoi, setMessageRenvoi] = useState<string>();

  // ---- Validation step 1 --------------------------------------------------

  function validerEtape1(): boolean {
    if (!typeCompte) {
      setErrors({ typeCompte: "Veuillez sélectionner un type de compte." });
      return false;
    }
    setErrors({});
    return true;
  }

  function validerEtape2(): boolean {
    if (!planId) {
      setErrors({ planId: "Veuillez sélectionner un plan d'abonnement." });
      return false;
    }
    setErrors({});
    return true;
  }

  // ---- Validation step 2 — particulier ------------------------------------

  function validerParticulier(): boolean {
    const e: ErreurFormulaire = {};
    if (!particulier.prenom.trim()) e.prenom = "Le prénom est requis.";
    if (!particulier.nom.trim()) e.nom = "Le nom est requis.";
    const emailErr = validateEmail(particulier.email);
    if (emailErr) e.email = emailErr;
    const mdpErr = validateMotDePasse(particulier.motDePasse);
    if (mdpErr) e.motDePasse = mdpErr;
    const confirmErr = validateConfirmation(particulier.motDePasse, particulier.confirmation);
    if (confirmErr) e.confirmation = confirmErr;
    if (!particulier.cgu) e.cgu = "Vous devez accepter les CGU pour continuer.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ---- Validation step 2 — plateforme -----------------------------------

  function validerPlateforme(): boolean {
    const e: ErreurFormulaire = {};
    if (!plateforme.nomPlateforme.trim()) e.nomPlateforme = "Le nom de l'plateforme est requis.";
    if (!plateforme.secteurActivite) e.secteurActivite = "Veuillez sélectionner un secteur.";
    if (!plateforme.prenomAdmin.trim()) e.prenomAdmin = "Le prénom est requis.";
    if (!plateforme.nomAdmin.trim()) e.nomAdmin = "Le nom est requis.";
    const emailErr = validateEmail(plateforme.email);
    if (emailErr) e.email = emailErr;
    const mdpErr = validateMotDePasse(plateforme.motDePasse);
    if (mdpErr) e.motDePasse = mdpErr;
    const confirmErr = validateConfirmation(plateforme.motDePasse, plateforme.confirmation);
    if (confirmErr) e.confirmation = confirmErr;
    if (!plateforme.cgu) e.cgu = "Vous devez accepter les CGU pour continuer.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ---- Navigation ---------------------------------------------------------

  function handleTypeSelect(type: TypeCompte) {
    setTypeCompte(type);
    setErrors({});
  }

  function handleSuivant() {
    if (etape === 1 && validerEtape1()) {
      setPlanId(null);
      setEtape(2);
    } else if (etape === 2 && validerEtape2()) {
      setEtape(3);
    }
  }

  function handleRetour() {
    setErrors({});
    if (etape === 3) setEtape(2);
    else if (etape === 2) setEtape(1);
  }

  async function handleRenvoyerVerification() {
    if (!emailConfirmation) return;
    setRenvoiEnCours(true);
    setMessageRenvoi(undefined);
    try {
      const res = await authService.resendVerificationEmail({
        email: emailConfirmation,
      });
      setMessageRenvoi(res.message || "E-mail renvoyé avec succès.");
    } catch (err) {
      const e = err as { message?: string };
      setMessageRenvoi(e.message ?? "Échec de l'envoi.");
    } finally {
      setRenvoiEnCours(false);
    }
  }

  // ---- Submit -------------------------------------------------------------

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearError();

    if (typeCompte === "particulier") {
      if (!validerParticulier()) return;

      const payload: RequeteInscriptionParticulier = {
        prenom: particulier.prenom.trim(),
        nom: particulier.nom.trim(),
        email: particulier.email.trim(),
        motDePasse: particulier.motDePasse,
        confirmationMotDePasse: particulier.confirmation,
        acceptationCGU: particulier.cgu,
        planId: planId ?? "plan-starter",
      };

      const result = await register(payload);
      if (result && "error" in result && result.error) {
        const p = result.payload as { message?: string } | undefined;
        setErrors({ global: p?.message ?? "Une erreur est survenue lors de l'inscription." });
        return;
      }
      setEmailConfirmation(particulier.email.trim());
    } else if (typeCompte === "plateforme") {
      if (!validerPlateforme()) return;

      const payload: RequeteInscriptionPlateforme = {
        nomPlateforme: plateforme.nomPlateforme.trim(),
        secteurActivite: plateforme.secteurActivite,
        prenomAdmin: plateforme.prenomAdmin.trim(),
        nomAdmin: plateforme.nomAdmin.trim(),
        email: plateforme.email.trim(),
        motDePasse: plateforme.motDePasse,
        confirmationMotDePasse: plateforme.confirmation,
        acceptationCGU: plateforme.cgu,
        planId: planId ?? "plan-starter",
      };

      const result = await register(payload);
      if (result && "error" in result && result.error) {
        const p = result.payload as { message?: string } | undefined;
        setErrors({ global: p?.message ?? "Une erreur est survenue lors de l'inscription." });
        return;
      }
      setEmailConfirmation(plateforme.email.trim());
    }

    setEtape(4);
  }

  // ---- Render -------------------------------------------------------------

  const titreEtape3 =
    typeCompte === "particulier"
      ? "Informations personnelles"
      : "Informations de l'plateforme";

  return (
    <div className={cn(AUTH_CARD, "mx-auto")}>
      <div className="mb-6 space-y-2 text-center">
        <IndicateurEtapes etape={etape} />
        <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl">
          {etape === 1 && "Créer un compte"}
          {etape === 2 && "Choisir un plan"}
          {etape === 3 && titreEtape3}
          {etape === 4 && "Vérifiez votre e-mail"}
        </h2>
        {etape === 1 && (
          <p className="text-sm text-slate-600">Sélectionnez le type de compte</p>
        )}
      </div>

      <div>
        {etape === 1 && (
          <div className="flex flex-col gap-4">
            <EtapeTypeCompte typeCompte={typeCompte} onSelect={handleTypeSelect} />
            {errors.typeCompte && (
              <p className="text-xs text-destructive text-center">{errors.typeCompte}</p>
            )}
            <AuthRainbowButton onClick={handleSuivant} disabled={!typeCompte} className="min-h-[44px]">
              Suivant
            </AuthRainbowButton>
          </div>
        )}

        {etape === 2 && typeCompte && (
          <div className="flex flex-col gap-4">
            <PlanSelectionStep
              typeCompte={typeCompte}
              planSelectionne={planId}
              onSelect={(id) => {
                setPlanId(id);
                setErrors({});
              }}
            />
            {errors.planId && (
              <p className="text-xs text-destructive text-center">{errors.planId}</p>
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="min-h-[44px] flex-1 border-slate-300"
                onClick={handleRetour}
              >
                Retour
              </Button>
              <AuthRainbowButton
                onClick={handleSuivant}
                disabled={!planId}
                className="min-h-[44px] flex-1"
              >
                Suivant
              </AuthRainbowButton>
            </div>
          </div>
        )}

        {etape === 3 && (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {errors.global && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {errors.global}
              </div>
            )}

            {typeCompte === "particulier" ? (
              <EtapeFormulaireParticulier
                data={particulier}
                onChange={(patch) => setParticulier((prev) => ({ ...prev, ...patch }))}
                errors={errors}
                isLoading={isLoading}
              />
            ) : (
              <EtapeFormulairePlateforme
                data={plateforme}
                onChange={(patch) => setPlateforme((prev) => ({ ...prev, ...patch }))}
                errors={errors}
                isLoading={isLoading}
              />
            )}

            <div className="mt-1 flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 border-slate-300"
                onClick={handleRetour}
                disabled={isLoading}
              >
                Retour
              </Button>
              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "flex-1 rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] shadow-[0_0_15px_rgba(47,213,170,0.15)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                )}
              >
                <span className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0d111d] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#161a27]">
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Inscription…
                    </>
                  ) : (
                    "Créer le compte"
                  )}
                </span>
              </button>
            </div>
          </form>
        )}

        {etape === 4 && (
          <EtapeSucces
            email={emailConfirmation}
            onRenvoyer={handleRenvoyerVerification}
            renvoiEnCours={renvoiEnCours}
            messageRenvoi={messageRenvoi}
          />
        )}
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6">
        {etape === 4 ? (
          <div className="flex flex-col items-center gap-2">
            <Link
              href={`/verify-email?email=${encodeURIComponent(emailConfirmation)}`}
              className="text-sm font-semibold text-[#157a62] underline-offset-4 hover:underline"
            >
              Page de vérification
            </Link>
            <Link
              href="/login"
              className="text-sm text-slate-500 underline-offset-4 hover:underline"
            >
              Aller à la connexion
            </Link>
          </div>
        ) : (
          <p className="text-center text-sm text-slate-600">
            Déjà un compte ?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#157a62] underline-offset-4 hover:underline"
            >
              Se connecter
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default RegisterForm;

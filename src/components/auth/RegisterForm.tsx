"use client";

import { tr } from "@/i18n/tr";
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
import {
  AUTH_ACCENT_BG,
  AUTH_ACCENT_RING,
  AUTH_ACCENT_TEXT,
  AUTH_CARD,
  AUTH_CTA,
  AUTH_HOVER_BORDER,
  AUTH_LINK,
  AUTH_SELECTED,
  AUTH_STEP_ACTIVE,
  AUTH_STEP_LINE,
} from "@/lib/auth-ui";
import { cn } from "@/lib/utils";
import { PlanSelectionStep } from "@/components/auth/PlanSelectionStep";
import { useI18n } from "@/contexts/I18nProvider";
import type { Messages } from "@/i18n/locales/fr";
import type {
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
} from "@/types/auth";

type RegisterMessages = Messages["auth"]["register"];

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

const SECTEUR_KEYS = [
  "agriculture",
  "btp",
  "commerce",
  "energie",
  "industrie",
  "logistique",
  "sante",
  "services",
  "technologie",
  "autre",
] as const;

type SecteurKey = (typeof SECTEUR_KEYS)[number];

function validateEmailField(
  email: string,
  er: RegisterMessages["errors"]
): string | undefined {
  if (!email.trim()) return er.emailRequired;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return er.emailInvalid;
}

function validatePasswordField(
  mdp: string,
  er: RegisterMessages["errors"]
): string | undefined {
  if (!mdp) return er.passwordRequired;
  if (mdp.length < 8) return er.passwordMinLength;
  if (!/[A-Z]/.test(mdp)) return er.passwordUppercase;
  if (!/[0-9]/.test(mdp)) return er.passwordDigit;
}

function validateConfirmationField(
  mdp: string,
  confirm: string,
  er: RegisterMessages["errors"]
): string | undefined {
  if (!confirm) return er.confirmRequired;
  if (mdp !== confirm) return er.confirmMismatch;
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function IndicateurEtapes({ etape, r }: { etape: Etape; r: RegisterMessages }) {
  const etapes = [
    { num: 1, label: r.steps.type },
    { num: 2, label: r.steps.plan },
    { num: 3, label: r.steps.info },
    { num: 4, label: r.steps.email },
  ];

  return (
    <div
      className="flex items-center justify-center gap-2 mb-2"
      aria-label={r.stepProgressAria}
    >
      {etapes.map((e, i) => (
        <div key={e.num} className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all",
                etape >= e.num
                  ? AUTH_STEP_ACTIVE
                  : "bg-[#f5f5f6] text-[#061939]/40"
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
                etape > e.num ? AUTH_STEP_LINE : "bg-[#eaeaec]"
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

function EtapeTypeCompte({
  typeCompte,
  onSelect,
  r,
}: {
  typeCompte: TypeCompte | null;
  onSelect: (type: TypeCompte) => void;
  r: RegisterMessages;
}) {
  const at = r.accountType;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground text-center">{at.subtitle}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelect("particulier")}
          className={cn(
            "flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all",
            "focus-visible:outline-none focus-visible:ring-2 min-h-[44px] touch-manipulation",
            AUTH_ACCENT_RING,
            typeCompte === "particulier"
              ? AUTH_SELECTED
              : "border-[#eaeaec] bg-white",
            AUTH_HOVER_BORDER
          )}
          aria-pressed={typeCompte === "particulier"}
        >
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", AUTH_ACCENT_BG, AUTH_ACCENT_TEXT)}>
              <User className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-neutral-900">
                {at.particulier.title}
              </p>
              <p className="text-xs text-slate-500">{at.particulier.subtitle}</p>
            </div>
          </div>
          <ul className="space-y-1 pl-1 text-xs text-slate-600">
            {at.particulier.bullets.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className={cn("size-3 shrink-0", AUTH_ACCENT_TEXT)} aria-hidden />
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
            "focus-visible:outline-none focus-visible:ring-2 min-h-[44px] touch-manipulation",
            AUTH_ACCENT_RING,
            typeCompte === "plateforme"
              ? AUTH_SELECTED
              : "border-[#eaeaec] bg-white",
            AUTH_HOVER_BORDER
          )}
          aria-pressed={typeCompte === "plateforme"}
        >
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", AUTH_ACCENT_BG, AUTH_ACCENT_TEXT)}>
              <Building2 className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-neutral-900">
                {at.plateforme.title}
              </p>
              <p className="text-xs text-slate-500">{at.plateforme.subtitle}</p>
            </div>
          </div>
          <ul className="space-y-1 pl-1 text-xs text-slate-600">
            {at.plateforme.bullets.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className={cn("size-3 shrink-0", AUTH_ACCENT_TEXT)} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </button>
      </div>
      <p className="text-xs text-muted-foreground text-center">{at.hint}</p>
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
  showLabel,
  hideLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
  disabled?: boolean;
  showLabel: string;
  hideLabel: string;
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
          aria-label={visible ? hideLabel : showLabel}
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
  r,
}: {
  data: FormParticulier;
  onChange: (patch: Partial<FormParticulier>) => void;
  errors: ErreurFormulaire;
  isLoading: boolean;
  r: RegisterMessages;
}) {
  const f = r.fields;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prenom">{f.firstName}</Label>
          <Input
            id="prenom"
            type="text"
            autoComplete="given-name"
            placeholder={tr("Jean")}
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
          <Label htmlFor="nom">{f.lastName}</Label>
          <Input
            id="nom"
            type="text"
            autoComplete="family-name"
            placeholder={tr("Dupont")}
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
        <Label htmlFor="email-p">{f.email}</Label>
        <Input
          id="email-p"
          type="email"
          autoComplete="email"
          placeholder={f.emailPlaceholder}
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
        label={f.password}
        value={data.motDePasse}
        onChange={(v) => onChange({ motDePasse: v })}
        error={errors.motDePasse}
        autoComplete="new-password"
        disabled={isLoading}
        showLabel={r.showPassword}
        hideLabel={r.hidePassword}
      />
      <ChampMotDePasse
        id="confirm-p"
        label={f.confirmPassword}
        value={data.confirmation}
        onChange={(v) => onChange({ confirmation: v })}
        error={errors.confirmation}
        autoComplete="new-password"
        disabled={isLoading}
        showLabel={r.showPassword}
        hideLabel={r.hidePassword}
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
          {r.cgu.prefix}{" "}
          <Link href="/cgu" className="underline underline-offset-2 hover:text-foreground" target="_blank">
            {r.cgu.link}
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
  r,
}: {
  data: FormPlateforme;
  onChange: (patch: Partial<FormPlateforme>) => void;
  errors: ErreurFormulaire;
  isLoading: boolean;
  r: RegisterMessages;
}) {
  const f = r.fields;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nomOrg">{f.platformName}</Label>
        <Input
          id="nomOrg"
          type="text"
          autoComplete="organization"
          placeholder={f.platformNamePlaceholder}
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
        <Label htmlFor="secteur">{f.sector}</Label>
        <select
          id="secteur"
          value={data.secteurActivite}
          onChange={(e) => onChange({ secteurActivite: e.target.value })}
          disabled={isLoading}
          aria-invalid={!!errors.secteurActivite}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <option value="">{f.selectSector}</option>
          {SECTEUR_KEYS.map((key) => (
            <option key={key} value={key}>
              {r.sectors[key as SecteurKey]}
            </option>
          ))}
        </select>
        {errors.secteurActivite && (
          <p className="text-xs text-destructive">{errors.secteurActivite}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prenomAdmin">{f.adminFirstName}</Label>
          <Input
            id="prenomAdmin"
            type="text"
            autoComplete="given-name"
            placeholder={tr("Jean")}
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
          <Label htmlFor="nomAdmin">{f.adminLastName}</Label>
          <Input
            id="nomAdmin"
            type="text"
            autoComplete="family-name"
            placeholder={tr("Dupont")}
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
        <Label htmlFor="email-o">{f.email}</Label>
        <Input
          id="email-o"
          type="email"
          autoComplete="email"
          placeholder={f.adminEmailPlaceholder}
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
        label={f.password}
        value={data.motDePasse}
        onChange={(v) => onChange({ motDePasse: v })}
        error={errors.motDePasse}
        autoComplete="new-password"
        disabled={isLoading}
        showLabel={r.showPassword}
        hideLabel={r.hidePassword}
      />
      <ChampMotDePasse
        id="confirm-o"
        label={f.confirmPassword}
        value={data.confirmation}
        onChange={(v) => onChange({ confirmation: v })}
        error={errors.confirmation}
        autoComplete="new-password"
        disabled={isLoading}
        showLabel={r.showPassword}
        hideLabel={r.hidePassword}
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
          {r.cgu.prefix}{" "}
          <Link href="/cgu" className="underline underline-offset-2 hover:text-foreground" target="_blank">
            {r.cgu.link}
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
  r,
}: {
  email: string;
  onRenvoyer: () => void;
  renvoiEnCours: boolean;
  messageRenvoi?: string;
  r: RegisterMessages;
}) {
  const s = r.success;
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div className={cn("flex h-14 w-14 items-center justify-center rounded-2xl", AUTH_ACCENT_BG, AUTH_ACCENT_TEXT)}>
        <CheckCircle2 className="size-8" />
      </div>
      <div>
        <p className="text-base font-bold text-neutral-900">{s.title}</p>
        <p className="mt-1 text-sm text-slate-600">{s.emailSent(email)}</p>
      </div>
      <p className="text-sm text-muted-foreground max-w-xs">{s.activateHint}</p>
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
            {r.buttons.resending}
          </>
        ) : (
          r.buttons.resend
        )}
      </Button>
      <p className="text-xs text-muted-foreground">{s.spamHint}</p>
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
  const { t } = useI18n();
  const r = t.auth.register;
  const er = r.errors;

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
      setErrors({ typeCompte: er.accountTypeRequired });
      return false;
    }
    setErrors({});
    return true;
  }

  function validerEtape2(): boolean {
    if (!planId) {
      setErrors({ planId: er.planRequired });
      return false;
    }
    setErrors({});
    return true;
  }

  function validerParticulier(): boolean {
    const e: ErreurFormulaire = {};
    if (!particulier.prenom.trim()) e.prenom = er.firstNameRequired;
    if (!particulier.nom.trim()) e.nom = er.lastNameRequired;
    const emailErr = validateEmailField(particulier.email, er);
    if (emailErr) e.email = emailErr;
    const mdpErr = validatePasswordField(particulier.motDePasse, er);
    if (mdpErr) e.motDePasse = mdpErr;
    const confirmErr = validateConfirmationField(
      particulier.motDePasse,
      particulier.confirmation,
      er
    );
    if (confirmErr) e.confirmation = confirmErr;
    if (!particulier.cgu) e.cgu = er.cguRequired;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validerPlateforme(): boolean {
    const e: ErreurFormulaire = {};
    if (!plateforme.nomPlateforme.trim()) e.nomPlateforme = er.platformNameRequired;
    if (!plateforme.secteurActivite) e.secteurActivite = er.sectorRequired;
    if (!plateforme.prenomAdmin.trim()) e.prenomAdmin = er.firstNameRequired;
    if (!plateforme.nomAdmin.trim()) e.nomAdmin = er.lastNameRequired;
    const emailErr = validateEmailField(plateforme.email, er);
    if (emailErr) e.email = emailErr;
    const mdpErr = validatePasswordField(plateforme.motDePasse, er);
    if (mdpErr) e.motDePasse = mdpErr;
    const confirmErr = validateConfirmationField(
      plateforme.motDePasse,
      plateforme.confirmation,
      er
    );
    if (confirmErr) e.confirmation = confirmErr;
    if (!plateforme.cgu) e.cgu = er.cguRequired;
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
      setMessageRenvoi(res.message || r.success.resendSuccess);
    } catch (err) {
      const e = err as { message?: string };
      setMessageRenvoi(e.message ?? r.success.resendFailed);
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
        setErrors({ global: p?.message ?? er.global });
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
        setErrors({ global: p?.message ?? er.global });
        return;
      }
      setEmailConfirmation(plateforme.email.trim());
    }

    setEtape(4);
  }

  const titreEtape3 =
    typeCompte === "particulier"
      ? r.infoStep.personalTitle
      : r.infoStep.platformTitle;

  return (
    <div className={cn(AUTH_CARD, "mx-auto")}>
      <div className="mb-6 space-y-2 text-center">
        <IndicateurEtapes etape={etape} r={r} />
        <h2 className="text-xl font-bold text-[#061939] sm:text-2xl">
          {etape === 1 && r.title}
          {etape === 2 && r.planStep.title}
          {etape === 3 && titreEtape3}
          {etape === 4 && r.verifyStep.title}
        </h2>
        {etape === 1 && (
          <p className="text-sm text-[#061939]/65">{r.planStep.subtitle}</p>
        )}
      </div>

      <div>
        {etape === 1 && (
          <div className="flex flex-col gap-4">
            <EtapeTypeCompte typeCompte={typeCompte} onSelect={handleTypeSelect} r={r} />
            {errors.typeCompte && (
              <p className="text-xs text-destructive text-center">{errors.typeCompte}</p>
            )}
            <AuthRainbowButton onClick={handleSuivant} disabled={!typeCompte} className="min-h-[44px]">
              {r.buttons.next}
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
                {r.buttons.back}
              </Button>
              <AuthRainbowButton
                onClick={handleSuivant}
                disabled={!planId}
                className="min-h-[44px] flex-1"
              >
                {r.buttons.next}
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
                r={r}
              />
            ) : (
              <EtapeFormulairePlateforme
                data={plateforme}
                onChange={(patch) => setPlateforme((prev) => ({ ...prev, ...patch }))}
                errors={errors}
                isLoading={isLoading}
                r={r}
              />
            )}

            <div className="mt-1 flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 border-[#d4d4d8]"
                onClick={handleRetour}
                disabled={isLoading}
              >
                {r.buttons.back}
              </Button>
              <button type="submit" disabled={isLoading} className={cn(AUTH_CTA, "flex-1")}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {r.buttons.submitting}
                  </>
                ) : (
                  r.buttons.create
                )}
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
            r={r}
          />
        )}
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-[#eaeaec] pt-6">
        {etape === 4 ? (
          <div className="flex flex-col items-center gap-2">
            <Link
              href={`/verify-email?email=${encodeURIComponent(emailConfirmation)}`}
              className={cn("text-sm font-semibold underline-offset-4 hover:underline", AUTH_LINK)}
            >
              {r.footer.verificationPage}
            </Link>
            <Link
              href="/login"
              className="text-sm text-slate-500 underline-offset-4 hover:underline"
            >
              {r.footer.goToLogin}
            </Link>
          </div>
        ) : (
          <p className="text-center text-sm text-slate-600">
            {r.footer.hasAccount}{" "}
            <Link
              href="/login"
              className={cn("font-semibold underline-offset-4 hover:underline", AUTH_LINK)}
            >
              {r.footer.login}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default RegisterForm;

"use client";

/**
 * ObjectSetupWizard — créer un objet en deux écrans :
 *  1. son nom et l'appareil qui le suit (téléphone ou capteur) ;
 *  2. ce qu'il faut surveiller. Avec un capteur, les mesures sont déjà là.
 */

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, ChevronLeft, Cpu, Loader2, Smartphone, X } from "lucide-react";
import { tr } from "@/i18n/tr";
import { MessageErreur } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useObjectPhotos } from "@/hooks/useObjectPhotos";
import { useObjects } from "@/hooks/useObjects";
import { useSubscription } from "@/hooks/useSubscription";
import { messageErreur } from "@/lib/device-manager-service";
import { objetSurveilleVersMonitoredObject } from "@/lib/object-transformers";
import objectsService from "@/lib/objects-service";
import { cn } from "@/lib/utils";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import type { Parametre, TypeParametre } from "@/types/objects";
import { MeasureList } from "./measure/MeasureList";
import { MeasurePicker } from "./measure/MeasurePicker";
import { ParameterForm } from "./ParameterForm";

type Suivi = "telephone" | "capteur";

export function ObjectSetupWizard({ onCreated }: {
  /** L'objet est créé : la page ne doit plus remplacer l'assistant, même si le plan est désormais complet. */
  onCreated: () => void;
}) {
  const router = useRouter();
  const { addNewObject, updateExistingObject } = useObjects();
  const { uploadPhotos } = useObjectPhotos();
  const { abonnement, recharger } = useSubscription();

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [suivi, setSuivi] = useState<Suivi>("telephone");
  const [code, setCode] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [avis, setAvis] = useState<string | null>(null);

  const [objet, setObjet] = useState<MonitoredObject | null>(null);
  const [edition, setEdition] = useState<Parametre | null>(null);
  const [choix, setChoix] = useState<{ type: TypeParametre; capteur: string | null } | null>(null);
  const [formOuvert, setFormOuvert] = useState(false);

  const apercu = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => { if (apercu) URL.revokeObjectURL(apercu); }, [apercu]);

  const mesures = objet?.parametres ?? [];
  const maximum = abonnement?.limites.maxParametresParObjet ?? -1;
  const complet = maximum !== -1 && mesures.length >= maximum;

  function enregistrerObjet(maj: MonitoredObject) {
    setObjet(maj);
    updateExistingObject(maj);
  }

  async function creer(e: React.FormEvent) {
    e.preventDefault();
    const nomPropre = nom.trim();
    if (nomPropre.length < 3) return setErreur(tr("Donnez un nom d'au moins 3 caractères."));
    if (suivi === "capteur" && !code.trim()) return setErreur(tr("Saisissez le code inscrit sur le capteur."));
    setEnCours(true);
    setErreur(null);
    try {
      const cree = objetSurveilleVersMonitoredObject(await objectsService.creerObjet({
        nom: nomPropre,
        description: description?.trim() || undefined,
        type: "Particulier",
        typeAppareil: suivi === "capteur" ? "hardware_sensor" : "mobile_app",
        cleActivation: suivi === "capteur" ? code.trim() : undefined,
      }));
      onCreated();
      addNewObject(cree);
      void recharger();
      // L'objet existe : la suite ne doit plus jamais ramener à cet écran.
      const [parametres] = await Promise.all([
        suivi === "capteur"
          ? objectsService.listerParametres(cree.id, true).catch(() => cree.parametres ?? [])
          : [],
        photo && uploadPhotos(cree.id, [photo])
          .catch(() => setAvis(tr("La photo n'a pas pu être envoyée. Vous pourrez l'ajouter depuis la page de l'objet."))),
      ]);
      enregistrerObjet({ ...cree, parametres });
    } catch (err) {
      setErreur(messageErreur(err, tr("Impossible de créer l'objet. Vérifiez votre connexion et réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  async function enregistrerMesure(payload: Partial<Parametre>) {
    const p = payload as Parameters<typeof objectsService.creerParametre>[1];
    const parametres = edition
      ? await objectsService.modifierParametre(objet!.id, edition.id, p).then((maj) => mesures.map((m) => (m.id === maj.id ? maj : m)))
      : [...mesures, await objectsService.creerParametre(objet!.id, p)];
    enregistrerObjet({ ...objet!, parametres, updatedAt: new Date().toISOString() });
    setFormOuvert(false);
  }

  async function supprimerMesure(id: string) {
    await objectsService.supprimerParametre(objet!.id, id);
    enregistrerObjet({ ...objet!, parametres: mesures.filter((m) => m.id !== id), updatedAt: new Date().toISOString() });
  }

  function regler(p: Parametre) {
    setEdition(p);
    setChoix(null);
    setFormOuvert(true);
  }

  if (!objet) {
    return (
      <Cadre etape={1} titre={tr("Nouvel objet")}>
        <form onSubmit={(e) => void creer(e)} noValidate className="space-y-7">
          <div className="flex items-start gap-4">
            <div className="relative shrink-0">
              <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed text-muted-foreground transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-[#061939]/40">
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={enCours}
                  aria-label={tr("Ajouter une photo")}
                  onChange={(e) => { setPhoto(e.target.files?.[0] ?? null); e.target.value = ""; }} />
                {apercu
                  ? <Image src={apercu} alt="" width={80} height={80} unoptimized className="size-full object-cover" />
                  : <><Camera className="size-5" aria-hidden /><span className="text-xs">{tr("Photo")}</span></>}
              </label>
              {photo && (
                <button type="button" onClick={() => setPhoto(null)} aria-label={tr("Retirer la photo")}
                  className="absolute -right-2 -top-2 rounded-full border bg-white p-1 text-muted-foreground shadow-sm hover:text-destructive">
                  <X className="size-3.5" aria-hidden />
                </button>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <Label htmlFor="objet-nom">{tr("Comment s'appelle-t-il ?")}</Label>
              <Input id="objet-nom" className="h-11 text-base" maxLength={100} autoFocus autoComplete="off" value={nom} disabled={enCours}
                placeholder={tr("Ex : Mon scooter")} onChange={(e) => { setNom(e.target.value); setErreur(null); }} />
              {description === null && (
                <button type="button" onClick={() => setDescription("")}
                  className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                  {tr("Ajouter une description")}
                </button>
              )}
            </div>
          </div>

          {description !== null && (
            <div className="space-y-1.5">
              <Label htmlFor="objet-description">{tr("Description")}</Label>
              <Textarea id="objet-description" rows={2} maxLength={500} autoFocus value={description} disabled={enCours}
                onChange={(e) => setDescription(e.target.value)} />
            </div>
          )}

          <fieldset className="space-y-2" disabled={enCours}>
            <legend className="mb-2 text-sm font-medium">{tr("Avec quoi le suivre ?")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <CarteSuivi icone={Smartphone} titre={tr("Un téléphone")} texte={tr("Laissé avec l'objet, il envoie sa position, sa vitesse…")}
                actif={suivi === "telephone"} onClick={() => { setSuivi("telephone"); setErreur(null); }} />
              <CarteSuivi icone={Cpu} titre={tr("Un capteur")} texte={tr("Boîtier livré avec un code d'activation.")}
                actif={suivi === "capteur"} onClick={() => { setSuivi("capteur"); setErreur(null); }} />
            </div>
            {suivi === "capteur" && (
              <div className="space-y-1.5 pt-2">
                <Label htmlFor="objet-code">{tr("Code inscrit sur le capteur")}</Label>
                <Input id="objet-code" className="h-11 font-mono uppercase placeholder:normal-case" placeholder="YF-XXXX-XXXX-XXXX" value={code}
                  autoComplete="off" spellCheck={false} onChange={(e) => { setCode(e.target.value); setErreur(null); }} />
              </div>
            )}
          </fieldset>

          {erreur && <MessageErreur>{erreur}</MessageErreur>}
          <Button type="submit" size="lg" disabled={enCours} className="h-11 w-full text-base">
            {enCours ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {enCours ? tr("Création…") : tr("Continuer")}
            {!enCours && <ArrowRight aria-hidden />}
          </Button>
        </form>
      </Cadre>
    );
  }

  const capteur = suivi === "capteur";
  return (
    <Cadre etape={2} titre={capteur ? tr("{0} est suivi", objet.name) : tr("Que voulez-vous surveiller ?")}
      sousTitre={capteur ? tr("Voici ce que mesure votre capteur. Réglez ce qui doit vous alerter.")
        : tr("Choisissez une ou plusieurs mesures. Vous pourrez en changer plus tard.")}>
      <div className="space-y-5">
        {avis && <p className="rounded-lg bg-muted px-3 py-2 text-sm">{avis}</p>}
        {mesures.length > 0 && (
          <MeasureList mesures={mesures} onModifier={regler} onSupprimer={capteur ? undefined : supprimerMesure} />
        )}
        {capteur && mesures.length === 0 && (
          <p className="text-sm text-muted-foreground">{tr("Les mesures apparaîtront dès le premier envoi du capteur.")}</p>
        )}
        {!capteur && !complet && (
          <MeasurePicker existants={mesures}
            onChoisir={(type, id) => { setEdition(null); setChoix({ type, capteur: id }); setFormOuvert(true); }} />
        )}
        {!capteur && maximum !== -1 && mesures.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {tr("{0} sur {1} mesures comprises dans votre plan.", mesures.length, maximum)}{" "}
            {complet && <Link href="/abonnement" className="font-medium text-[#061939] underline underline-offset-2">{tr("Voir les plans")}</Link>}
          </p>
        )}

        <Button type="button" size="lg" className="h-11 w-full text-base" variant={capteur || mesures.length ? "default" : "outline"}
          onClick={() => router.push(`/objects/${objet.id}?tab=${capteur ? "parameters" : "device"}&setup=done`)}>
          {capteur ? tr("Terminer") : mesures.length ? tr("Connecter mon téléphone") : tr("Passer cette étape")}
          <ArrowRight aria-hidden />
        </Button>
      </div>

      <ParameterForm open={formOuvert} onOpenChange={setFormOuvert} objectId={objet.id} phone={!capteur}
        initialData={edition ?? undefined} initialChoice={choix ?? undefined} onSubmit={enregistrerMesure} />
    </Cadre>
  );
}

function Cadre({ etape, titre, sousTitre, children }: {
  etape: 1 | 2; titre: string; sousTitre?: string; children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <Link href="/objects" className="inline-flex items-center hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden />{tr("Mes objets")}
        </Link>
        <span className="flex items-center gap-2">
          {tr("Étape {0} sur 2", etape)}
          <span className="flex gap-1" aria-hidden>
            {[1, 2].map((n) => <span key={n} className={cn("h-1.5 w-6 rounded-full", n <= etape ? "bg-[#f35704]" : "bg-border")} />)}
          </span>
        </span>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#061939]">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-muted-foreground">{sousTitre}</p>}
      </div>
      {children}
    </div>
  );
}

function CarteSuivi({ icone: Icone, titre, texte, actif, onClick }: {
  icone: typeof Cpu; titre: string; texte: string; actif: boolean; onClick: () => void;
}) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
        actif ? "border-[#061939] bg-[#061939]/[0.03] ring-1 ring-[#061939]" : "bg-white hover:border-[#061939]/40",
      )}>
      <Icone className={cn("mt-0.5 size-5 shrink-0", actif ? "text-[#f35704]" : "text-muted-foreground")} aria-hidden />
      <span>
        <span className="block text-sm font-semibold text-[#061939]">{titre}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{texte}</span>
      </span>
    </button>
  );
}

export default ObjectSetupWizard;

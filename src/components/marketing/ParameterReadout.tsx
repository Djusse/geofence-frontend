/** Hérite de la couleur du texte : lisible sur fond clair comme sur fond bleu nuit. */
const INK = "currentColor";
const ORANGE = "#FF6B00";

/**
 * Illustration d'un type de paramètre. L'orange marque uniquement la mesure
 * qui déclenche la règle.
 */
export function ParameterReadout({ type }: { type: string }) {
  return (
    <svg viewBox="0 0 520 300" className="block h-auto w-full" fill="none" aria-hidden>
      {type === "geospatial" ? <Zone /> : type === "string" ? <States /> : <Curve />}
    </svg>
  );
}

function Curve() {
  return (
    <>
      <path d="M30 60H490M30 130H490M30 200H490M30 270H490" stroke={INK} strokeOpacity="0.12" />
      <path d="M30 104H490" stroke={ORANGE} strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
      <path
        d="M30 214C70 208 92 232 132 222S196 176 232 186S292 206 322 172S368 116 398 74S456 96 490 118"
        stroke={INK} strokeWidth="3.5" strokeLinecap="round"
      />
      <circle cx="398" cy="74" r="20" fill={ORANGE} fillOpacity="0.18" />
      <circle cx="398" cy="74" r="9" fill={ORANGE} stroke="#fff" strokeWidth="3.5" />
    </>
  );
}

function Zone() {
  return (
    <>
      <circle cx="180" cy="158" r="92" fill={INK} fillOpacity="0.08" stroke={INK} strokeWidth="2.5" />
      <path d="M330 62L462 96L446 226L346 250L300 160Z" fill={INK} fillOpacity="0.08" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M96 196C140 120 190 210 228 156S268 72 286 56" stroke={INK} strokeOpacity="0.4" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx="96" cy="196" r="7" fill={INK} stroke="#fff" strokeWidth="3" />
      <circle cx="286" cy="56" r="20" fill={ORANGE} fillOpacity="0.18" />
      <circle cx="286" cy="56" r="9" fill={ORANGE} stroke="#fff" strokeWidth="3.5" />
    </>
  );
}

function States() {
  return (
    <>
      {[70, 130, 190].map((y) => (
        <rect key={y} x="30" y={y} width="460" height="28" rx="14" fill={INK} fillOpacity="0.08" />
      ))}
      <rect x="30" y="70" width="130" height="28" rx="14" fill={INK} />
      <rect x="160" y="130" width="92" height="28" rx="14" fill={INK} fillOpacity="0.55" />
      <rect x="252" y="70" width="118" height="28" rx="14" fill={INK} />
      <rect x="370" y="190" width="76" height="28" rx="14" fill={ORANGE} />
      <path d="M160 98V130M252 130V98M370 98V190" stroke={INK} strokeOpacity="0.3" strokeWidth="2" />
    </>
  );
}

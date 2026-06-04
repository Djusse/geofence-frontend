export const HERO_PARAMETERS = [
  { id: "temperature", src: "/parametre/temperature.svg", label: "Température" },
  { id: "pression", src: "/parametre/pression.svg", label: "Pression" },
  { id: "vitesse", src: "/parametre/vitesse.svg", label: "Vitesse" },
  { id: "position", src: "/parametre/position.svg", label: "Position" },
  { id: "eau", src: "/parametre/eau.svg", label: "Eau" },
  { id: "essence", src: "/parametre/essence.svg", label: "Essence" },
  { id: "oxygene", src: "/parametre/oxygene.svg", label: "Oxygène" },
  { id: "baterie", src: "/parametre/baterie.svg", label: "Batterie" },
] as const;

export type HeroParameter = (typeof HERO_PARAMETERS)[number];

export type HeroRotatingWord = "objet" | "paramètre" | "endroit";

export const HERO_ROTATING_WORDS: readonly HeroRotatingWord[] = [
  "objet",
  "paramètre",
  "endroit",
];

export function getConstellationParameters(word: HeroRotatingWord): HeroParameter[] {
  switch (word) {
    case "objet":
      return HERO_PARAMETERS.filter((p) => p.id === "baterie" || p.id === "position");
    case "endroit":
      return HERO_PARAMETERS.filter((p) => p.id === "position" || p.id === "vitesse");
    case "paramètre":
      return [...HERO_PARAMETERS];
  }
}

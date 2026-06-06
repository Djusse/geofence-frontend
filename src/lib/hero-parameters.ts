/** Palette hero — nuances d'orange proches du brand #f35704 */
export const HERO_PARAMETERS = [
  {
    id: "temperature",
    src: "/parametre/temperature.svg",
    label: "Température",
    color: "#f35704",
    bg: "#fde8dc",
  },
  {
    id: "pression",
    src: "/parametre/pression.svg",
    label: "Pression",
    color: "#e04e03",
    bg: "#fde8dc",
  },
  {
    id: "vitesse",
    src: "/parametre/vitesse.svg",
    label: "Vitesse",
    color: "#f97316",
    bg: "#fff5f0",
  },
  {
    id: "position",
    src: "/parametre/position.svg",
    label: "Position",
    color: "#ea580c",
    bg: "#ffedd5",
  },
  {
    id: "eau",
    src: "/parametre/eau.svg",
    label: "Eau",
    color: "#fb7c2c",
    bg: "#fff5f0",
  },
  {
    id: "essence",
    src: "/parametre/essence.svg",
    label: "Essence",
    color: "#ff6b1a",
    bg: "#fde8dc",
  },
  {
    id: "oxygene",
    src: "/parametre/oxygene.svg",
    label: "Oxygène",
    color: "#f59e0b",
    bg: "#fff7ed",
  },
  {
    id: "baterie",
    src: "/parametre/baterie.svg",
    label: "Batterie",
    color: "#d94d04",
    bg: "#fde8dc",
  },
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

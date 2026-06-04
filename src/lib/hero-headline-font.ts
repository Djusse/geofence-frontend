import { Anton } from "next/font/google";

/** Repli web proche d'Impact lorsque la police système est absente (Linux, etc.) */
export const heroHeadlineFont = Anton({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hero-fallback",
});

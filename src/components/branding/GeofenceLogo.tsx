import Link from "next/link";
import { cn } from "@/lib/utils";

export type GeofenceLogoTint = "default" | "night" | "orange";

interface GeofenceLogoIconProps {
  className?: string;
  /**
   * "orange" = fond sombre (footer) → variante à hexagone blanc.
   * Toute autre valeur → logo bicolore bleu nuit / orange pour fond clair.
   */
  tint?: GeofenceLogoTint;
}

export function GeofenceLogoIcon({ className, tint = "default" }: GeofenceLogoIconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tint === "orange" ? "/logo-on-dark.svg" : "/logo.svg"}
      alt=""
      aria-hidden
      className={cn("shrink-0 object-contain", className)}
    />
  );
}

interface GeofenceLogoProps {
  href?: string;
  showText?: boolean;
  iconClassName?: string;
  iconTint?: GeofenceLogoTint;
  textClassName?: string;
  className?: string;
}

export function GeofenceLogo({
  href = "/",
  showText = true,
  iconClassName,
  iconTint = "default",
  textClassName,
  className,
}: GeofenceLogoProps) {
  const content = (
    <>
      <GeofenceLogoIcon
        tint={iconTint}
        className={cn(
          "size-[2.1rem] transition-transform duration-300 group-hover:scale-110",
          iconClassName
        )}
      />
      {showText && (
        <span
          className={cn(
            "text-xl font-extrabold tracking-tight leading-none select-none",
            textClassName
          )}
        >
          Yowfencer
        </span>
      )}
    </>
  );

  const classes = cn("group flex items-center gap-2 shrink-0", className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}

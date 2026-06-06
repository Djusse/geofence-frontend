import Link from "next/link";
import { cn } from "@/lib/utils";

export type GeofenceLogoTint = "default" | "night" | "orange";

const LOGO_TINT_CLASS: Record<Exclude<GeofenceLogoTint, "default">, string> = {
  night: "gf-logo-tint--night",
  orange: "gf-logo-tint--orange",
};

interface GeofenceLogoIconProps {
  className?: string;
  /** Teinte du pictogramme — orange (#f35704) ou bleu nuit (#061939) */
  tint?: GeofenceLogoTint;
}

export function GeofenceLogoIcon({ className, tint = "default" }: GeofenceLogoIconProps) {
  if (tint === "night" || tint === "orange") {
    return (
      <span
        aria-hidden
        className={cn("gf-logo-tint shrink-0", LOGO_TINT_CLASS[tint], className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0d111d] p-1",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt=""
        aria-hidden
        className="size-full object-contain"
      />
    </span>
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
          Geofence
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

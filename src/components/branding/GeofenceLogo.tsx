import Link from "next/link";
import { cn } from "@/lib/utils";

interface GeofenceLogoIconProps {
  className?: string;
}

export function GeofenceLogoIcon({ className }: GeofenceLogoIconProps) {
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
  textClassName?: string;
  className?: string;
}

export function GeofenceLogo({
  href = "/",
  showText = true,
  iconClassName,
  textClassName,
  className,
}: GeofenceLogoProps) {
  const content = (
    <>
      <GeofenceLogoIcon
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

import { AuthLanguageSwitcher } from "@/components/auth/AuthLanguageSwitcher";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";
import { GF_AUTH } from "@/lib/auth-ui";
import { GF_MARKETING } from "@/lib/marketing-theme";
import { cn } from "@/lib/utils";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "gf-auth-shell relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-4 py-12",
        GF_MARKETING,
        GF_AUTH
      )}
    >
      <div className="gf-auth-orange-tint absolute inset-0 z-0" aria-hidden />

      <AuthLanguageSwitcher />

      <GeofenceLogo
        href="/"
        className="relative z-10 mb-8"
        iconTint="night"
        iconClassName="size-14"
        textClassName="text-[1.75rem] text-[#061939]"
      />
      <div className="relative z-10 w-full max-w-lg">{children}</div>
    </div>
  );
}

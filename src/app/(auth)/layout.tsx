import { GeofenceLogo } from "@/components/branding/GeofenceLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-4 py-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0 bg-center bg-no-repeat opacity-[0.14] blur-[4px]"
          style={{
            backgroundImage: "url(/planisphere.svg)",
            backgroundSize: "contain",
          }}
        />
      </div>

      <GeofenceLogo href="/" className="relative mb-8" textClassName="text-neutral-900" />
      <div className="relative w-full max-w-lg">{children}</div>
    </div>
  );
}

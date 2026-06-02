import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-muted/60 px-4 py-12">
      <div className="w-full max-w-lg">{children}</div>
    </div>
  );
}

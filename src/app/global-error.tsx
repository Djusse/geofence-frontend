"use client";

import { tr } from "@/i18n/tr";
import { useEffect } from "react";
import { logClientError } from "@/lib/error-handler";

export default function RootGlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logClientError(error, error.digest);
  }, [error]);

  return (
    <html lang="fr">
      <body className="min-h-screen flex items-center justify-center p-6 font-sans">
        <div className="text-center max-w-md">
          <h1 className="text-xl font-bold mb-2">{tr("Erreur critique")}</h1>
          <p className="text-sm text-gray-600 mb-4">
            {tr("L'application a rencontré un problème grave. Veuillez recharger la page.")}
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
          >
            {tr("Recharger")}
          </button>
        </div>
      </body>
    </html>
  );
}

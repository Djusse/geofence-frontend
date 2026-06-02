"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useI18n } from "@/contexts/I18nProvider";

export function OfflineIndicator() {
  const { t } = useI18n();
  const [horsLigne, setHorsLigne] = useState(false);

  useEffect(() => {
    const maj = () => setHorsLigne(!navigator.onLine);
    maj();
    window.addEventListener("online", maj);
    window.addEventListener("offline", maj);
    return () => {
      window.removeEventListener("online", maj);
      window.removeEventListener("offline", maj);
    };
  }, []);

  if (!horsLigne) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-100 shadow-lg sm:left-auto sm:right-4 sm:max-w-sm"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      <span>{t.common.offline}</span>
    </div>
  );
}

export default OfflineIndicator;

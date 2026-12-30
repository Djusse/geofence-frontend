"use client";

import { useState, useSyncExternalStore } from "react";
import { AlertTriangle, X } from "lucide-react";
import { detectCapabilities } from "@/lib/feature-detection";
import { useI18n } from "@/contexts/I18nProvider";
import { Button } from "@/components/ui/button";

const DISMISS_KEY = "geofence_browser_warn_dismissed";

const noSubscription = () => () => {};

function shouldWarn(): boolean {
  if (localStorage.getItem(DISMISS_KEY)) return false;
  return !detectCapabilities().isSupportedBrowser;
}

export function BrowserCompatBanner() {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(false);
  const warn = useSyncExternalStore(noSubscription, shouldWarn, () => false);

  if (!warn || dismissed) return null;

  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-950 dark:text-amber-100"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertTriangle className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{t.browser.unsupported}</span>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          localStorage.setItem(DISMISS_KEY, "1");
          setDismissed(true);
        }}
        aria-label={t.common.close}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}

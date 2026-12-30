"use client";

import React, { useState } from "react";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OfflineIndicator } from "@/components/layout/OfflineIndicator";
import { ServiceWorkerRegistration } from "@/components/layout/ServiceWorkerRegistration";
import { BrowserCompatBanner } from "@/components/layout/BrowserCompatBanner";
import { I18nProvider } from "@/contexts/I18nProvider";
import { LocalizedTitle } from "@/components/layout/LocalizedTitle";
import { LanguagePreferenceSync } from "@/components/layout/LanguagePreferenceSync";
import { ConfirmProvider } from "@/contexts/ConfirmProvider";
import { GlobalErrorBoundary } from "@/components/errors/GlobalErrorBoundary";
import { AuthBootstrap } from "@/components/auth/AuthBootstrap";
import { store } from "@/store";

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  // Creating QueryClient inside a useState hook to avoid sharing it across users if SSR happens
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
            retry: (failureCount, error: unknown) => {
              // Custom retry logic: don't retry on client errors (4xx)
              const err = error as { status?: number } | null | undefined;
              if (err?.status && err.status >= 400 && err.status < 500) {
                return false;
              }
              return failureCount < 3;
            },
          },
        },
      })
  );

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthBootstrap>
          <I18nProvider>
          <ConfirmProvider>
            <TooltipProvider>
              <GlobalErrorBoundary>
                <LocalizedTitle />
                <LanguagePreferenceSync />
                <ServiceWorkerRegistration />
                <BrowserCompatBanner />
                {children}
                <OfflineIndicator />
              </GlobalErrorBoundary>
            </TooltipProvider>
          </ConfirmProvider>
        </I18nProvider>
        </AuthBootstrap>
      </QueryClientProvider>
    </Provider>
  );
}

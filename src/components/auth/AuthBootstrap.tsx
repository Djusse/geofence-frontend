"use client";

/**
 * Restores auth session from stored JWT on app boot.
 */

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/store";
import { initializeAuthThunk } from "@/store/slices/authSlice";

interface AuthBootstrapProps {
  children: React.ReactNode;
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const dispatch = useAppDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        await dispatch(initializeAuthThunk()).unwrap();
      } catch {
        // Session invalide — état réinitialisé par le thunk.
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}

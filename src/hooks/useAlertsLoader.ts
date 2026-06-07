"use client";

/**
 * Loads alerts from /v1/alertes into Redux.
 */

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import alertsService from "@/lib/alerts-service";
import {
  setAlerts,
  setLoading as setAlertsLoading,
  setError as setAlertsError,
} from "@/store/slices/alertsSlice";

export function useAlertsLoader(enabled = true) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.estAuthentifie);

  const loadAlerts = useCallback(async () => {
    dispatch(setAlertsLoading(true));
    dispatch(setAlertsError(null));
    try {
      const response = await alertsService.listerAlertes({}, 1, 100);
      dispatch(setAlerts(response.elements));
    } catch (err) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Impossible de charger les alertes.";
      dispatch(setAlertsError(message));
    } finally {
      dispatch(setAlertsLoading(false));
    }
  }, [dispatch]);

  useEffect(() => {
    if (enabled && isAuthenticated) {
      void loadAlerts();
    }
  }, [enabled, isAuthenticated, loadAlerts]);

  return { loadAlerts };
}

"use client";

/**
 * Loads alerts from /v1/alertes into Redux.
 * Optionally filtered by objetId to load only alerts for a specific object.
 */

import { tr } from "@/i18n/tr";
import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import alertsService from "@/lib/alerts-service";
import {
  setAlerts,
  addAlert,
  setLoading as setAlertsLoading,
  setError as setAlertsError,
} from "@/store/slices/alertsSlice";
import type { Alert } from "@/store/slices/alertsSlice";

export function useAlertsLoader(enabled = true, objetId?: string) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.estAuthentifie);
  const existingItems = useAppSelector((state) => state.alerts.items);

  const loadAlerts = useCallback(async () => {
    dispatch(setAlertsLoading(true));
    dispatch(setAlertsError(null));
    try {
      const response = await alertsService.listerAlertes(
        objetId ? { objetId } : {},
        1,
        100
      );

      if (objetId) {
        // Merge: replace alerts for this object, keep others
        const otherAlerts = existingItems.filter((a: Alert) => a.objectId !== objetId);
        dispatch(setAlerts([...otherAlerts, ...response.elements]));
      } else {
        dispatch(setAlerts(response.elements));
      }
    } catch (err) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : tr("Impossible de charger les alertes.");
      dispatch(setAlertsError(message));
    } finally {
      dispatch(setAlertsLoading(false));
    }
  }, [dispatch, objetId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (enabled && isAuthenticated) {
      void loadAlerts();
    }
  }, [enabled, isAuthenticated, loadAlerts]);

  return { loadAlerts };
}

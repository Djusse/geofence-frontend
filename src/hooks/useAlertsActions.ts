"use client";

/**
 * Alert mutations synced with /v1/alertes.
 */

import { useCallback } from "react";
import { useAppDispatch } from "@/store";
import alertsService from "@/lib/alerts-service";
import {
  markAlertAsRead,
  markAllAlertsAsRead,
  markAlertsAsReadBulk,
  removeAlert,
  removeAlertsBulk,
} from "@/store/slices/alertsSlice";

export function useAlertsActions() {
  const dispatch = useAppDispatch();

  const markRead = useCallback(
    async (alerteId: string) => {
      await alertsService.marquerLue(alerteId);
      dispatch(markAlertAsRead(alerteId));
    },
    [dispatch]
  );

  const markAllRead = useCallback(async () => {
    await alertsService.marquerToutesLues();
    dispatch(markAllAlertsAsRead());
  }, [dispatch]);

  const markReadBulk = useCallback(
    async (alerteIds: string[]) => {
      await Promise.all(alerteIds.map((id) => alertsService.marquerLue(id)));
      dispatch(markAlertsAsReadBulk(alerteIds));
    },
    [dispatch]
  );

  const deleteAlert = useCallback(
    async (alerteId: string) => {
      await alertsService.supprimerAlerte(alerteId);
      dispatch(removeAlert(alerteId));
    },
    [dispatch]
  );

  const deleteBulk = useCallback(
    async (alerteIds: string[]) => {
      await Promise.all(alerteIds.map((id) => alertsService.supprimerAlerte(id)));
      dispatch(removeAlertsBulk(alerteIds));
    },
    [dispatch]
  );

  return {
    markRead,
    markAllRead,
    markReadBulk,
    deleteAlert,
    deleteBulk,
  };
}

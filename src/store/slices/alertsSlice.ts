import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { USE_MOCKS } from "@/lib/api-client";

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertType = "threshold" | "zone" | "value" | "device";

export interface Alert {
  id: string;
  parameterId: string;
  objectId: string;
  userId: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  data: Record<string, unknown>;
  isRead: boolean;
  triggeredAt: string;
  resolvedAt?: string;
}

export interface AlertFilters {
  objectId?: string;
  parameterId?: string;
  severity?: AlertSeverity;
  type?: AlertType;
  isRead?: boolean;
  startDate?: string;
  endDate?: string;
}

interface AlertsState {
  items: Alert[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  filters: AlertFilters;
}

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

const mockAlerts: Alert[] = [
  {
    id: "alert-1",
    parameterId: "param-1-1",
    objectId: "obj-1",
    userId: "user-1",
    type: "threshold",
    severity: "critical",
    message: "La Température Compartiment (8.5 °C) dépasse le seuil critique maximum (4.0 °C).",
    data: { value: 8.5, threshold: 4.0, unit: "°C" },
    isRead: false,
    triggeredAt: hoursAgo(2),
  },
  {
    id: "alert-2",
    parameterId: "param-2-1",
    objectId: "obj-2",
    userId: "user-1",
    type: "threshold",
    severity: "warning",
    message: "Le Niveau de Vibration (58.2 Hz) approche du seuil d'avertissement maximum (60.0 Hz).",
    data: { value: 58.2, threshold: 60.0, unit: "Hz" },
    isRead: true,
    triggeredAt: hoursAgo(5),
    resolvedAt: hoursAgo(4),
  },
  {
    id: "alert-3",
    parameterId: "param-1-2",
    objectId: "obj-1",
    userId: "user-1",
    type: "zone",
    severity: "info",
    message: "Le Camion B-480 est sorti de la zone Entrepôt Rungis.",
    data: { zone: "Entrepôt Rungis", event: "SORTIE", coordinates: [2.3522, 48.7589] },
    isRead: false,
    triggeredAt: hoursAgo(8),
  },
  {
    id: "alert-4",
    parameterId: "param-1-1",
    objectId: "obj-1",
    userId: "user-1",
    type: "threshold",
    severity: "critical",
    message: "La Température Compartiment (10.1 °C) dépasse largement le seuil critique (4.0 °C).",
    data: { value: 10.1, threshold: 4.0, unit: "°C" },
    isRead: true,
    triggeredAt: daysAgo(1),
    resolvedAt: daysAgo(1),
  },
  {
    id: "alert-5",
    parameterId: "param-3-1",
    objectId: "obj-3",
    userId: "user-1",
    type: "threshold",
    severity: "warning",
    message: "Humidité du Sol (28 %) en dessous du seuil minimal recommandé (35 %).",
    data: { value: 28, threshold: 35, unit: "%" },
    isRead: true,
    triggeredAt: daysAgo(2),
  },
  {
    id: "alert-6",
    parameterId: "param-4-1",
    objectId: "obj-4",
    userId: "user-1",
    type: "threshold",
    severity: "critical",
    message: "Température Ambiante Entrepôt (-12 °C) au-dessus du seuil critique (-15 °C).",
    data: { value: -12, threshold: -15, unit: "°C" },
    isRead: false,
    triggeredAt: daysAgo(2),
  },
  {
    id: "alert-7",
    parameterId: "param-2-1",
    objectId: "obj-2",
    userId: "user-1",
    type: "threshold",
    severity: "critical",
    message: "Niveau de Vibration critique (72 Hz) — risque de dommage mécanique.",
    data: { value: 72, threshold: 60, unit: "Hz" },
    isRead: true,
    triggeredAt: daysAgo(3),
    resolvedAt: daysAgo(3),
  },
  {
    id: "alert-8",
    parameterId: "param-1-2",
    objectId: "obj-1",
    userId: "user-1",
    type: "zone",
    severity: "info",
    message: "Camion B-480 entré dans la zone Entrepôt Rungis.",
    data: { zone: "Entrepôt Rungis", event: "ENTRÉE" },
    isRead: true,
    triggeredAt: daysAgo(3),
  },
  {
    id: "alert-9",
    parameterId: "param-3-1",
    objectId: "obj-3",
    userId: "user-1",
    type: "device",
    severity: "warning",
    message: "L'appareil Sonde Humidité Soil IoT n'a envoyé aucune mesure depuis 4 heures.",
    data: { lastSeen: daysAgo(4) },
    isRead: false,
    triggeredAt: daysAgo(4),
  },
  {
    id: "alert-10",
    parameterId: "param-4-1",
    objectId: "obj-4",
    userId: "user-1",
    type: "threshold",
    severity: "warning",
    message: "Température Ambiante Entrepôt (-13.5 °C) proche du seuil critique (-15 °C).",
    data: { value: -13.5, threshold: -15, unit: "°C" },
    isRead: true,
    triggeredAt: daysAgo(5),
    resolvedAt: daysAgo(5),
  },
];


const initialState: AlertsState = {
  items: USE_MOCKS ? mockAlerts : [],
  unreadCount: USE_MOCKS ? mockAlerts.filter((a) => !a.isRead).length : 0,
  isLoading: false,
  error: null,
  filters: {},
};

const alertsSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    setAlerts: (state, action: PayloadAction<Alert[]>) => {
      state.items = action.payload;
      state.unreadCount = action.payload.filter((alert) => !alert.isRead).length;
      state.error = null;
    },
    addAlert: (state, action: PayloadAction<Alert>) => {
      state.items.unshift(action.payload);
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },
    markAlertAsRead: (state, action: PayloadAction<string>) => {
      const alert = state.items.find((a) => a.id === action.payload);
      if (alert && !alert.isRead) {
        alert.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAlertsAsRead: (state) => {
      state.items.forEach((alert) => {
        alert.isRead = true;
      });
      state.unreadCount = 0;
    },
    removeAlert: (state, action: PayloadAction<string>) => {
      const alert = state.items.find((a) => a.id === action.payload);
      if (alert && !alert.isRead) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.items = state.items.filter((a) => a.id !== action.payload);
    },
    markAlertsAsReadBulk: (state, action: PayloadAction<string[]>) => {
      const ids = new Set(action.payload);
      state.items.forEach((alert) => {
        if (ids.has(alert.id) && !alert.isRead) {
          alert.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      });
    },
    removeAlertsBulk: (state, action: PayloadAction<string[]>) => {
      const ids = new Set(action.payload);
      const removedUnread = state.items.filter(
        (a) => ids.has(a.id) && !a.isRead
      ).length;
      state.unreadCount = Math.max(0, state.unreadCount - removedUnread);
      state.items = state.items.filter((a) => !ids.has(a.id));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setFilters: (state, action: PayloadAction<AlertFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
  },
});

export const {
  setAlerts,
  addAlert,
  markAlertAsRead,
  markAllAlertsAsRead,
  markAlertsAsReadBulk,
  removeAlert,
  removeAlertsBulk,
  setLoading,
  setError,
  setFilters,
  clearFilters,
} = alertsSlice.actions;

export default alertsSlice.reducer;

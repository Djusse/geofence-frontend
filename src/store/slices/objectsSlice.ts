import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { USE_MOCKS } from "@/lib/api-client";
import {
  TypeParametre,
  StatutAppareil,
  TypeRegleAlerte,
  DeviceKind,
} from "@/types/objects";
import type { Parametre, Appareil } from "@/types/objects";
import type { ObjectPhoto } from "@/types/object-photo";
import { TypeRegleZone, ActionRegleZone } from "@/types/geospatial";

export interface MonitoredObject {
  id: string;
  name: string;
  description?: string;
  type: string;
  userId: string;
  plateformeId?: string;
  status: "active" | "inactive" | "warning";
  createdAt: string;
  updatedAt: string;
  lastMeasurementAt?: string;
  parametres?: Parametre[];
  appareils?: Appareil[];
  /** Photos (chargées via API upload) */
  photos?: ObjectPhoto[];
}

export interface ObjectFilters {
  search?: string;
  type?: string;
  status?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface ObjectsState {
  items: MonitoredObject[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;
  pagination: Pagination;
  filters: ObjectFilters;
}

const mockObjects: MonitoredObject[] = [
  {
    id: "obj-1",
    name: "Camion de Livraison B-480",
    description: "Camion frigorifique pour la livraison de produits frais en Île-de-France.",
    type: "Logistique",
    userId: "user-1",
    status: "warning",
    createdAt: "2026-05-20T08:00:00Z",
    updatedAt: "2026-05-25T14:30:00Z",
    lastMeasurementAt: "2026-05-25T14:30:00Z",
    parametres: [
      {
        id: "param-1-1",
        objetId: "obj-1",
        nom: "Température Compartiment",
        description: "Température interne de la cuve réfrigérée",
        type: TypeParametre.NUMERIQUE,
        estActif: true,
        unite: "°C",
        regles: [
          {
            type: TypeRegleAlerte.SEUIL_SIMPLE,
            id: "rule-1-1",
            parametreId: "param-1-1",
            direction: "max",
            valeur: 4.0,
            severite: "critique",
            estActif: true,
            createdAt: "2026-05-20T08:00:00Z",
            updatedAt: "2026-05-20T08:00:00Z",
          }
        ],
        createdAt: "2026-05-20T08:00:00Z",
        updatedAt: "2026-05-20T08:00:00Z",
      },
      {
        id: "param-1-2",
        objetId: "obj-1",
        nom: "Position GPS",
        description: "Coordonnées géographiques en temps réel",
        type: TypeParametre.GEOSPATIAL,
        estActif: true,
        configuration: {
          zonesCercle: [
            {
              id: "zone-1-1",
              nom: "Entrepôt Rungis",
              centre: {
                type: "Point",
                coordinates: [2.3522, 48.7589],
              },
              rayonMetres: 300,
              regles: [
                {
                  type: TypeRegleZone.SORTIE,
                  action: ActionRegleZone.ALERTE,
                  severite: "info"
                }
              ],
              estActive: true,
              createdAt: "2026-05-20T08:00:00Z",
              updatedAt: "2026-05-20T08:00:00Z",
            }
          ],
          zonesPolygone: [],
        },
        createdAt: "2026-05-20T08:00:00Z",
        updatedAt: "2026-05-20T08:00:00Z",
      }
    ],
    appareils: [
      {
        id: "dev-1",
        objetId: "obj-1",
        nom: "Tracker GPS-Froid v4",
        typeAppareil: DeviceKind.HARDWARE_SENSOR,
        transmissionIntervalSeconds: 300,
        cleApi: "gf_key_camion_b480_xyz789",
        statut: StatutAppareil.ACTIF,
        derniereMesureAt: "2026-05-25T14:30:00Z",
        createdAt: "2026-05-20T08:00:00Z",
        updatedAt: "2026-05-20T08:00:00Z",
      }
    ]
  },
  {
    id: "obj-2",
    name: "Générateur Principal Usine",
    description: "Générateur de secours électrique pour la chaîne de production 2.",
    type: "Industrie",
    userId: "user-1",
    status: "active",
    createdAt: "2026-05-18T10:00:00Z",
    updatedAt: "2026-05-25T14:28:00Z",
    lastMeasurementAt: "2026-05-25T14:28:00Z",
    parametres: [
      {
        id: "param-2-1",
        objetId: "obj-2",
        nom: "Niveau de Vibration",
        description: "Mesure de la vibration de l'arbre principal",
        type: TypeParametre.NUMERIQUE,
        estActif: true,
        unite: "Hz",
        regles: [
          {
            type: TypeRegleAlerte.SEUIL_SIMPLE,
            id: "rule-2-1",
            parametreId: "param-2-1",
            direction: "max",
            valeur: 60.0,
            severite: "avertissement",
            estActif: true,
            createdAt: "2026-05-18T10:00:00Z",
            updatedAt: "2026-05-18T10:00:00Z",
          }
        ],
        createdAt: "2026-05-18T10:00:00Z",
        updatedAt: "2026-05-18T10:00:00Z",
      }
    ],
    appareils: [
      {
        id: "dev-2",
        objetId: "obj-2",
        nom: "Sensor Vibration IoT-Pro",
        typeAppareil: DeviceKind.HARDWARE_SENSOR,
        transmissionIntervalSeconds: 120,
        cleApi: "gf_key_gen_main_vibr456",
        statut: StatutAppareil.ACTIF,
        derniereMesureAt: "2026-05-25T14:28:00Z",
        createdAt: "2026-05-18T10:00:00Z",
        updatedAt: "2026-05-18T10:00:00Z",
      }
    ]
  },
  {
    id: "obj-3",
    name: "Zone Agricole Alpha",
    description: "Sonde d'humidité du sol sur la parcelle Nord (blé).",
    type: "Agriculture",
    userId: "user-1",
    status: "inactive",
    createdAt: "2026-05-15T07:00:00Z",
    updatedAt: "2026-05-24T18:00:00Z",
    lastMeasurementAt: "2026-05-24T18:00:00Z",
    parametres: [
      {
        id: "param-3-1",
        objetId: "obj-3",
        nom: "Humidité du Sol",
        description: "Pourcentage d'humidité à 15cm de profondeur",
        type: TypeParametre.NUMERIQUE,
        estActif: true,
        unite: "%",
        regles: [],
        createdAt: "2026-05-15T07:00:00Z",
        updatedAt: "2026-05-15T07:00:00Z",
      }
    ],
    appareils: [
      {
        id: "dev-3",
        objetId: "obj-3",
        nom: "Sonde Humidité Soil IoT",
        typeAppareil: DeviceKind.HARDWARE_SENSOR,
        transmissionIntervalSeconds: 3600,
        cleApi: "gf_key_soil_alpha_abc123",
        statut: StatutAppareil.INACTIF,
        derniereMesureAt: "2026-05-24T18:00:00Z",
        createdAt: "2026-05-15T07:00:00Z",
        updatedAt: "2026-05-24T18:00:00Z",
      }
    ]
  },
  {
    id: "obj-4",
    name: "Entrepôt Central Froid",
    description: "Température ambiante de l'entrepôt logistique frigorifique principal.",
    type: "Logistique",
    userId: "user-1",
    status: "active",
    createdAt: "2026-05-10T09:00:00Z",
    updatedAt: "2026-05-25T14:32:00Z",
    lastMeasurementAt: "2026-05-25T14:32:00Z",
    parametres: [
      {
        id: "param-4-1",
        objetId: "obj-4",
        nom: "Température Ambiante",
        description: "Thermomètre d'ambiance centrale",
        type: TypeParametre.NUMERIQUE,
        estActif: true,
        unite: "°C",
        regles: [
          {
            type: TypeRegleAlerte.SEUIL_SIMPLE,
            id: "rule-4-1",
            parametreId: "param-4-1",
            direction: "max",
            valeur: -15.0,
            severite: "critique",
            estActif: true,
            createdAt: "2026-05-10T09:00:00Z",
            updatedAt: "2026-05-10T09:00:00Z",
          }
        ],
        createdAt: "2026-05-10T09:00:00Z",
        updatedAt: "2026-05-10T09:00:00Z",
      }
    ],
    appareils: [
      {
        id: "dev-4",
        objetId: "obj-4",
        nom: "Thermomètre WiFi-Pro",
        typeAppareil: DeviceKind.HARDWARE_SENSOR,
        transmissionIntervalSeconds: 600,
        cleApi: "gf_key_temp_warehouse_key777",
        statut: StatutAppareil.ACTIF,
        derniereMesureAt: "2026-05-25T14:32:00Z",
        createdAt: "2026-05-10T09:00:00Z",
        updatedAt: "2026-05-10T09:00:00Z",
      }
    ]
  }
];

const initialState: ObjectsState = {
  items: USE_MOCKS ? mockObjects : [],
  selectedId: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: USE_MOCKS ? mockObjects.length : 0,
    totalPages: USE_MOCKS ? 1 : 0,
    hasNext: false,
    hasPrev: false,
  },
  filters: {},
};

const objectsSlice = createSlice({
  name: "objects",
  initialState,
  reducers: {
    setObjects: (state, action: PayloadAction<MonitoredObject[]>) => {
      state.items = action.payload;
      state.error = null;
    },
    addObject: (state, action: PayloadAction<MonitoredObject>) => {
      const exists = state.items.some((o) => o.id === action.payload.id);
      if (!exists) {
        state.items.unshift(action.payload);
        state.pagination.total = state.items.length;
      }
    },
    updateObject: (state, action: PayloadAction<MonitoredObject>) => {
      const index = state.items.findIndex((obj) => obj.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    removeObject: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((obj) => obj.id !== action.payload);
      state.pagination.total = state.items.length;
      if (state.selectedId === action.payload) {
        state.selectedId = null;
      }
    },
    setSelectedObject: (state, action: PayloadAction<string | null>) => {
      state.selectedId = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPagination: (state, action: PayloadAction<Pagination>) => {
      state.pagination = action.payload;
    },
    setFilters: (state, action: PayloadAction<ObjectFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
  },
});

export const {
  setObjects,
  addObject,
  updateObject,
  removeObject,
  setSelectedObject,
  setLoading,
  setError,
  setPagination,
  setFilters,
  clearFilters,
} = objectsSlice.actions;

export default objectsSlice.reducer;

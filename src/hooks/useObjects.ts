/**
 * useObjects — hook for monitored object state and actions.
 *
 * Reads from the Redux objects slice and provides typed helpers
 * for filtering, selection, and backend CRUD via /v1/objets.
 */

"use client";

import { tr } from "@/i18n/tr";
import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import objectsService from "@/lib/objects-service";
import {
  objetSurveilleVersMonitoredObject,
  monitoredObjectVersRequeteModifier,
  uiStatutVersApi,
} from "@/lib/object-transformers";
import {
  setObjects,
  addObject,
  updateObject,
  removeObject,
  setSelectedObject,
  setFilters,
  clearFilters,
  setLoading,
  setError,
  setPagination,
  type MonitoredObject,
  type ObjectFilters,
} from "@/store/slices/objectsSlice";

export function useObjects() {
  const dispatch = useAppDispatch();

  const rawItems = useAppSelector((state) => state.objects.items);
  const items = useMemo(() => {
    const map = new Map<string, MonitoredObject>();
    rawItems.forEach(o => map.set(o.id, o));
    return Array.from(map.values());
  }, [rawItems]);
  const selectedId = useAppSelector((state) => state.objects.selectedId);
  const isLoading = useAppSelector((state) => state.objects.isLoading);
  const error = useAppSelector((state) => state.objects.error);
  const pagination = useAppSelector((state) => state.objects.pagination);
  const filters = useAppSelector((state) => state.objects.filters);

  const selectedObject = useMemo(
    () => items.find((obj) => obj.id === selectedId) ?? null,
    [items, selectedId]
  );

  const activeCount = useMemo(
    () => items.filter((obj) => obj.status === "active").length,
    [items]
  );

  const inactiveCount = useMemo(
    () => items.filter((obj) => obj.status === "inactive").length,
    [items]
  );

  const warningCount = useMemo(
    () => items.filter((obj) => obj.status === "warning").length,
    [items]
  );

  const filteredItems = useMemo(() => {
    let result = items;

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (obj) =>
          obj.name.toLowerCase().includes(q) ||
          obj.description?.toLowerCase().includes(q) ||
          obj.type.toLowerCase().includes(q)
      );
    }

    if (filters.status) {
      result = result.filter((obj) => obj.status === filters.status);
    }

    if (filters.type) {
      result = result.filter((obj) => obj.type === filters.type);
    }

    return result;
  }, [items, filters]);

  const loadObjects = useCallback(async () => {
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      const response = await objectsService.listerObjets(
        {
          recherche: filters.search,
          statut: uiStatutVersApi(filters.status as MonitoredObject["status"]),
          type: filters.type,
        },
        {
          page: pagination.page,
          limite: pagination.limit,
        }
      );
      dispatch(
        setObjects(response.elements.map(objetSurveilleVersMonitoredObject))
      );
      dispatch(
        setPagination({
          page: response.page,
          limit: response.limite,
          total: response.total,
          totalPages: response.totalPages,
          hasNext: response.aSuivant,
          hasPrev: response.aPrecedent,
        })
      );
    } catch (err) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : tr("Impossible de charger les objets.");
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch, filters.search, filters.status, filters.type, pagination.limit, pagination.page]);

  const loadObjectById = useCallback(
    async (id: string): Promise<MonitoredObject | null> => {
      dispatch(setLoading(true));
      dispatch(setError(null));
      try {
        const objet = await objectsService.obtenirObjet(id);
        const mapped = objetSurveilleVersMonitoredObject(objet);
        const existing = items.find((item) => item.id === id);
        if (existing) {
          dispatch(updateObject(mapped));
        } else {
          dispatch(addObject(mapped));
        }
        return mapped;
      } catch (err) {
        const message =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: string }).message)
            : tr("Objet introuvable.");
        dispatch(setError(message));
        return null;
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch, items]
  );

  const persistObject = useCallback(
    async (obj: MonitoredObject): Promise<MonitoredObject> => {
      const updated = await objectsService.modifierObjet(
        obj.id,
        monitoredObjectVersRequeteModifier(obj)
      );
      const mapped = objetSurveilleVersMonitoredObject(updated);
      dispatch(updateObject(mapped));
      return mapped;
    },
    [dispatch]
  );

  const removeObjectFromApi = useCallback(
    async (id: string): Promise<void> => {
      await objectsService.supprimerObjet(id);
      dispatch(removeObject(id));
    },
    [dispatch]
  );

  const selectObject = useCallback(
    (id: string | null) => dispatch(setSelectedObject(id)),
    [dispatch]
  );

  const setAllObjects = useCallback(
    (objects: MonitoredObject[]) => dispatch(setObjects(objects)),
    [dispatch]
  );

  const addNewObject = useCallback(
    (obj: MonitoredObject) => dispatch(addObject(obj)),
    [dispatch]
  );

  const updateExistingObject = useCallback(
    (obj: MonitoredObject) => dispatch(updateObject(obj)),
    [dispatch]
  );

  const deleteObject = useCallback(
    (id: string) => dispatch(removeObject(id)),
    [dispatch]
  );

  const updateFilters = useCallback(
    (f: ObjectFilters) => dispatch(setFilters(f)),
    [dispatch]
  );

  const resetFilters = useCallback(
    () => dispatch(clearFilters()),
    [dispatch]
  );

  return {
    items,
    filteredItems,
    selectedId,
    selectedObject,
    isLoading,
    error,
    pagination,
    filters,
    activeCount,
    inactiveCount,
    warningCount,
    total: items.length,
    selectObject,
    setAllObjects,
    addNewObject,
    updateExistingObject,
    deleteObject,
    updateFilters,
    resetFilters,
    loadObjects,
    loadObjectById,
    persistObject,
    removeObjectFromApi,
  };
}

export default useObjects;

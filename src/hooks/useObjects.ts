/**
 * useObjects — hook for monitored object state and actions.
 *
 * Reads from the Redux objects slice and provides typed helpers
 * for filtering, selection, and derived computed values.
 *
 * Requirements: 3.1, 3.2, 3.7, 3.8
 */

"use client";

import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  setObjects,
  addObject,
  updateObject,
  removeObject,
  setSelectedObject,
  setFilters,
  clearFilters,
  type MonitoredObject,
  type ObjectFilters,
} from "@/store/slices/objectsSlice";

export function useObjects() {
  const dispatch = useAppDispatch();

  // ---- State selectors ------------------------------------------------------
  const items = useAppSelector((state) => state.objects.items);
  const selectedId = useAppSelector((state) => state.objects.selectedId);
  const isLoading = useAppSelector((state) => state.objects.isLoading);
  const error = useAppSelector((state) => state.objects.error);
  const pagination = useAppSelector((state) => state.objects.pagination);
  const filters = useAppSelector((state) => state.objects.filters);

  // ---- Derived values -------------------------------------------------------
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

  /** Client-side filtered items (search + status). */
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

  // ---- Actions --------------------------------------------------------------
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
    // State
    items,
    filteredItems,
    selectedId,
    selectedObject,
    isLoading,
    error,
    pagination,
    filters,
    // Derived
    activeCount,
    inactiveCount,
    warningCount,
    total: items.length,
    // Actions
    selectObject,
    setAllObjects,
    addNewObject,
    updateExistingObject,
    deleteObject,
    updateFilters,
    resetFilters,
  };
}

export default useObjects;

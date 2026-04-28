import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  deleteAll as dbDeleteAll,
  deleteItem as dbDeleteItem,
  getAllItems,
  insertItem,
  markStatus as dbMarkStatus,
  updateItem as dbUpdateItem,
  type FoodItem,
  type FoodItemStatus,
  type NewFoodItem,
} from "@/database/foodService";

type FoodContextValue = {
  items: FoodItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addItem: (item: NewFoodItem) => Promise<void>;
  updateItem: (id: number, patch: Partial<NewFoodItem>) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  setStatus: (id: number, status: FoodItemStatus) => Promise<void>;
  deleteAll: () => Promise<void>;
};

const FoodContext = createContext<FoodContextValue | null>(null);

export function FoodProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const rows = await getAllItems();
      setItems(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load items");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (item: NewFoodItem) => {
      await insertItem(item);
      await refresh();
    },
    [refresh],
  );

  const updateItem = useCallback(
    async (id: number, patch: Partial<NewFoodItem>) => {
      await dbUpdateItem(id, patch);
      await refresh();
    },
    [refresh],
  );

  const removeItem = useCallback(
    async (id: number) => {
      await dbDeleteItem(id);
      await refresh();
    },
    [refresh],
  );

  const setStatus = useCallback(
    async (id: number, status: FoodItemStatus) => {
      await dbMarkStatus(id, status);
      await refresh();
    },
    [refresh],
  );

  const deleteAll = useCallback(async () => {
    await dbDeleteAll();
    await refresh();
  }, [refresh]);

  const value = useMemo<FoodContextValue>(
    () => ({
      items,
      loading,
      error,
      refresh,
      addItem,
      updateItem,
      removeItem,
      setStatus,
      deleteAll,
    }),
    [items, loading, error, refresh, addItem, updateItem, removeItem, setStatus, deleteAll],
  );

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>;
}

export function useFood(): FoodContextValue {
  const ctx = useContext(FoodContext);
  if (!ctx) {
    throw new Error("useFood must be used inside FoodProvider");
  }
  return ctx;
}

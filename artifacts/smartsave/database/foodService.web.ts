import AsyncStorage from "@react-native-async-storage/async-storage";

import type { FoodItem, FoodItemStatus, NewFoodItem } from "./foodService";

export type { FoodItem, FoodItemStatus, NewFoodItem };

const STORAGE_KEY = "@smartsave/food_items";
const COUNTER_KEY = "@smartsave/food_items_counter";

async function readAll(): Promise<FoodItem[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as FoodItem[];
    return parsed;
  } catch {
    return [];
  }
}

async function writeAll(items: FoodItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

async function nextId(): Promise<number> {
  const raw = await AsyncStorage.getItem(COUNTER_KEY);
  const next = (raw ? Number(raw) : 0) + 1;
  await AsyncStorage.setItem(COUNTER_KEY, String(next));
  return next;
}

function sortItems(items: FoodItem[]): FoodItem[] {
  return [...items].sort((a, b) => {
    if (a.expiryDate < b.expiryDate) return -1;
    if (a.expiryDate > b.expiryDate) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function getAllItems(): Promise<FoodItem[]> {
  const items = await readAll();
  return sortItems(items);
}

export async function insertItem(item: NewFoodItem): Promise<number> {
  const items = await readAll();
  const id = await nextId();
  const newItem: FoodItem = {
    id,
    name: item.name,
    category: item.category,
    purchaseDate: item.purchaseDate,
    expiryDate: item.expiryDate,
    imageUri: item.imageUri ?? null,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  items.push(newItem);
  await writeAll(items);
  return id;
}

export async function updateItem(
  id: number,
  patch: Partial<NewFoodItem & { status: FoodItemStatus }>,
): Promise<void> {
  const items = await readAll();
  const idx = items.findIndex((it) => it.id === id);
  if (idx < 0) return;
  const current = items[idx]!;
  items[idx] = {
    ...current,
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.category !== undefined ? { category: patch.category } : {}),
    ...(patch.purchaseDate !== undefined
      ? { purchaseDate: patch.purchaseDate }
      : {}),
    ...(patch.expiryDate !== undefined ? { expiryDate: patch.expiryDate } : {}),
    ...(patch.imageUri !== undefined ? { imageUri: patch.imageUri } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
  };
  await writeAll(items);
}

export async function deleteItem(id: number): Promise<void> {
  const items = await readAll();
  await writeAll(items.filter((it) => it.id !== id));
}

export async function deleteAll(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  await AsyncStorage.removeItem(COUNTER_KEY);
}

export async function markStatus(
  id: number,
  status: FoodItemStatus,
): Promise<void> {
  await updateItem(id, { status });
}

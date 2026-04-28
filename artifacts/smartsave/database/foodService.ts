import { getDb } from "./db";

export type FoodItemStatus = "active" | "consumed" | "wasted";

export type FoodItem = {
  id: number;
  name: string;
  category: string;
  purchaseDate: string;
  expiryDate: string;
  imageUri: string | null;
  status: FoodItemStatus;
  createdAt: string;
};

export type NewFoodItem = {
  name: string;
  category: string;
  purchaseDate: string;
  expiryDate: string;
  imageUri?: string | null;
};

export async function getAllItems(): Promise<FoodItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<FoodItem>(
    "SELECT * FROM food_items ORDER BY expiryDate ASC, createdAt DESC",
  );
  return rows;
}

export async function insertItem(item: NewFoodItem): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO food_items (name, category, purchaseDate, expiryDate, imageUri, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      item.name,
      item.category,
      item.purchaseDate,
      item.expiryDate,
      item.imageUri ?? null,
      "active",
    ],
  );
  return result.lastInsertRowId;
}

export async function updateItem(
  id: number,
  patch: Partial<NewFoodItem & { status: FoodItemStatus }>,
): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    values.push(v as string | number | null);
  }
  if (fields.length === 0) return;
  values.push(id);
  await db.runAsync(
    `UPDATE food_items SET ${fields.join(", ")} WHERE id = ?`,
    values,
  );
}

export async function deleteItem(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM food_items WHERE id = ?", [id]);
}

export async function deleteAll(): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM food_items");
}

export async function markStatus(
  id: number,
  status: FoodItemStatus,
): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE food_items SET status = ? WHERE id = ?", [
    status,
    id,
  ]);
}

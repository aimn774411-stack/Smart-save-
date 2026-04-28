import type { ComponentProps } from "react";
import type { Feather } from "@expo/vector-icons";

export type CategoryId =
  | "produce"
  | "dairy"
  | "meat"
  | "bakery"
  | "pantry"
  | "beverages"
  | "frozen"
  | "other";

export type FeatherIconName = ComponentProps<typeof Feather>["name"];

export type Category = {
  id: CategoryId;
  label: string;
  icon: FeatherIconName;
  color: string;
  background: string;
};

export const CATEGORIES: Category[] = [
  { id: "produce",   label: "Produce",   icon: "feather",        color: "#2ea66f", background: "#e6f4ee" },
  { id: "dairy",     label: "Dairy",     icon: "droplet",        color: "#3b82f6", background: "#e4eefd" },
  { id: "meat",      label: "Meat",      icon: "circle",         color: "#e0533d", background: "#fbe5e1" },
  { id: "bakery",    label: "Bakery",    icon: "disc",           color: "#b27a2f", background: "#f6ebd9" },
  { id: "pantry",    label: "Pantry",    icon: "package",        color: "#7a4f9b", background: "#ede2f7" },
  { id: "beverages", label: "Beverages", icon: "coffee",         color: "#0c8a6f", background: "#dff1ea" },
  { id: "frozen",    label: "Frozen",    icon: "cloud-snow",     color: "#0ea5e9", background: "#dff1fb" },
  { id: "other",     label: "Other",     icon: "more-horizontal", color: "#6b7c78", background: "#eef2f0" },
];

export function getCategory(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]!;
}

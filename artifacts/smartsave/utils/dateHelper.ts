export function todayISO(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split("T")[0]!;
}

export function toISO(date: Date): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split("T")[0]!;
}

export function daysUntil(expiryISO: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryISO);
  expiry.setHours(0, 0, 0, 0);
  const ms = expiry.getTime() - today.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export type ExpiryStatus = "expired" | "urgent" | "soon" | "fresh";

export function getStatus(expiryISO: string): ExpiryStatus {
  const days = daysUntil(expiryISO);
  if (days < 0) return "expired";
  if (days <= 1) return "urgent";
  if (days <= 3) return "soon";
  return "fresh";
}

export function formatRelative(expiryISO: string): string {
  const d = daysUntil(expiryISO);
  if (d < 0) return `Expired ${Math.abs(d)}d ago`;
  if (d === 0) return "Expires today";
  if (d === 1) return "Expires tomorrow";
  return `${d} days left`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

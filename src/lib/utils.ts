import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function seedFromName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 70;
  }
  return hash + 1;
}

export function isWithinLastDays(iso: string, days: number) {
  return Date.now() - new Date(iso).getTime() < days * 24 * 60 * 60 * 1000;
}

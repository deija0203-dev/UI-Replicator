import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Parse Indonesian currency format (e.g., "12.000" -> 12000, "1.000.000" -> 1000000)
export function parseCurrency(value: any): number {
  if (value === null || value === undefined || value === "") return 0;
  // If already a number, return it
  if (typeof value === "number") return isNaN(value) ? 0 : value;
  // Convert to string and strip thousand separators (periods in Indonesian format)
  const str = String(value).replace(/\./g, "").replace(/,/g, "");
  const num = parseInt(str, 10);
  return isNaN(num) ? 0 : num;
}

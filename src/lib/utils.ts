import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toBase36(num: number): string {
  return num.toString(36);
}

export function fromBase36(str: string): number {
  return parseInt(str, 36)
}
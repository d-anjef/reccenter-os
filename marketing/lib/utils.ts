// marketing/lib/utils.ts

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind classes intelligently.
 * Used in components like: cn("p-4", isActive && "bg-blue-500")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format Nepali Rupee
 */
export function formatNPR(amount: number): string {
  return `NPR ${amount.toLocaleString('en-NP')}`
}
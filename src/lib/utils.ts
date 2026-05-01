import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Truncate a search-param feedback string to a safe display length.
 * Returns `undefined` when the input is `undefined`.
 */
export function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}

/**
 * Convert a snake_case role key (e.g. "workspace_owner") into a
 * human-readable label ("Workspace Owner").
 */
export function formatRoleLabel(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines conditional class names and resolves Tailwind CSS conflicts.
 * @param {...import('clsx').ClassValue} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Deterministic reference date matching "Session 2026–2027 · Mar 2026"
 * so SSR and client hydration produce identical deadline countdowns.
 */
export const SESSION_REFERENCE_DATE = '2026-03-15';

/**
 * Formats an ISO date string (YYYY-MM-DD) into a concise editorial label (e.g., "Apr 5, 2026").
 * @param {string | null | undefined} dateStr
 * @returns {string}
 */
export function formatShortDate(dateStr) {
  if (!dateStr) return 'No date';
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Formats an ISO date string into month + day (e.g., "Apr 5").
 * @param {string | null | undefined} dateStr
 * @returns {string}
 */
export function formatMonthDay(dateStr) {
  if (!dateStr) return 'TBD';
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Computes deterministic days remaining from SESSION_REFERENCE_DATE to deadlineStr.
 * @param {string | null | undefined} deadlineStr
 * @param {string} [referenceDateStr]
 * @returns {number}
 */
export function computeDaysRemaining(deadlineStr, referenceDateStr = SESSION_REFERENCE_DATE) {
  if (!deadlineStr) return 30;
  const target = new Date(`${deadlineStr.slice(0, 10)}T00:00:00Z`);
  const ref = new Date(`${referenceDateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(target.getTime()) || Number.isNaN(ref.getTime())) return 30;
  return Math.round((target.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Generates a short deterministic-friendly unique ID for client-side records.
 * @param {string} prefix
 * @returns {string}
 */
export function createId(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

/**
 * Deep clones plain JSON-serializable state structures cleanly.
 * @template T
 * @param {T} value
 * @returns {T}
 */
export function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Normalizes a keyword/skill string for deterministic case-insensitive matching.
 * @param {string} value
 * @returns {string}
 */
export function normalizeToken(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

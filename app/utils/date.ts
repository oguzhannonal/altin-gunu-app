import { addDays, addMonths, getDaysInMonth, format, setDate } from 'date-fns'
import { tr } from 'date-fns/locale'
import type { Frequency } from './types'

/**
 * Get the number of days in a given month
 */
export function getDaysInMonthForYearMonth(year: number, month: number): number {
  // month is 1-based, but Date uses 0-based month
  return getDaysInMonth(new Date(year, month - 1))
}

/**
 * Clamp a day to the valid range for a given month/year
 */
export function clampDay(day: number, year: number, month: number): number {
  const maxDays = getDaysInMonthForYearMonth(year, month)
  return Math.min(Math.max(1, day), maxDays)
}

/**
 * Create a date from year, month (1-12), day, clamping the day if needed
 * Sets to noon local time to avoid DST issues
 */
export function makeDate(year: number, month: number, day: number): Date {
  const clampedDay = clampDay(day, year, month)
  // Use noon to avoid DST edge cases
  return new Date(year, month - 1, clampedDay, 12, 0, 0, 0)
}

/**
 * Add interval to a date based on frequency
 */
export function addInterval(date: Date, frequency: Frequency, intervals: number): Date {
  switch (frequency) {
    case 'weekly':
      return addDays(date, 7 * intervals)
    case 'biweekly':
      return addDays(date, 14 * intervals)
    case 'monthly': {
      const originalDay = date.getDate()
      const newDate = addMonths(date, intervals)
      // Clamp to the last day of the new month if the original day doesn't exist
      const maxDays = getDaysInMonth(newDate)
      if (originalDay > maxDays) {
        return setDate(newDate, maxDays)
      }
      return newDate
    }
  }
}

/**
 * Format date to ISO string (YYYY-MM-DD)
 */
export function toISO(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/**
 * Format date for display in Turkish
 */
export function formatDateTR(dateISO: string): string {
  const date = new Date(dateISO + 'T12:00:00')
  return format(date, 'd MMMM yyyy', { locale: tr })
}

/**
 * Format date for display with day of week in Turkish
 */
export function formatDateWithDayTR(dateISO: string): string {
  const date = new Date(dateISO + 'T12:00:00')
  return format(date, 'EEEE, d MMMM yyyy', { locale: tr })
}

/**
 * Get year range for dropdown (current year -1 to +5)
 */
export function getYearRange(): number[] {
  const currentYear = new Date().getFullYear()
  const years: number[] = []
  for (let y = currentYear - 1; y <= currentYear + 5; y++) {
    years.push(y)
  }
  return years
}

/**
 * Get days array for a specific month
 */
export function getDaysArray(year: number, month: number): number[] {
  const maxDays = getDaysInMonthForYearMonth(year, month)
  return Array.from({ length: maxDays }, (_, i) => i + 1)
}

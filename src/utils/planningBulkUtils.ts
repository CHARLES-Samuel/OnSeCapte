import type { AvailabilityStatus, UserDayAvailability } from '../models/Group';
import { getDaysInMonthGrid, type CalendarDayInfo } from './dateUtils';
import { DAY_SLOTS, normalizeSlotsAvailability } from './timeSlotUtils';

export type BulkSelectionStatus = AvailabilityStatus | 'mixed';

export interface CalendarWeekRow {
  weekNumber: number;
  days: (CalendarDayInfo | null)[];
  validDays: CalendarDayInfo[];
}

/**
 * Calcule le numéro de semaine ISO-8601 (1 à 53) pour une date locale donnée.
 */
export function getISOWeekNumber(date: Date): number {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Construit les lignes hebdomadaires (Lundi à Dimanche) d'un mois donné.
 * Chaque ligne contient exactement 7 emplacements et le numéro de semaine ISO correspondant.
 */
export function buildMonthWeeks(year: number, month: number): CalendarWeekRow[] {
  const grid = getDaysInMonthGrid(year, month);
  const remainder = grid.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      grid.push(null);
    }
  }

  const weeks: CalendarWeekRow[] = [];
  for (let i = 0; i < grid.length; i += 7) {
    const days = grid.slice(i, i + 7);
    const validDays = days.filter((d): d is CalendarDayInfo => d !== null);
    if (validDays.length === 0) continue;

    weeks.push({
      weekNumber: getISOWeekNumber(validDays[0].date),
      days,
      validDays,
    });
  }

  return weeks;
}

/**
 * Filtre les dates modifiables (aujourd'hui ou futures).
 */
export function getEditableDateStrs(dateStrs: string[], todayDateStr: string): string[] {
  return dateStrs.filter((dateStr) => dateStr >= todayDateStr);
}

/**
 * Détermine le statut consolidé d'un ensemble de jours (semaine ou colonne de jour de semaine).
 * Retourne 'available', 'maybe' ou 'unavailable' si tous les créneaux de tous les jours partagent ce statut,
 * sinon 'mixed'.
 */
export function getBulkSelectionStatus(
  dateStrs: string[],
  dates: Record<string, UserDayAvailability>
): BulkSelectionStatus {
  if (dateStrs.length === 0) return 'unavailable';

  let allAvailable = true;
  let allMaybe = true;
  let allUnavailable = true;

  for (const dateStr of dateStrs) {
    const slots = normalizeSlotsAvailability(dates[dateStr]);
    for (const slot of DAY_SLOTS) {
      const status = slots[slot];
      if (status !== 'available') allAvailable = false;
      if (status !== 'maybe') allMaybe = false;
      if (status !== 'unavailable') allUnavailable = false;
    }
  }

  if (allAvailable) return 'available';
  if (allMaybe) return 'maybe';
  if (allUnavailable) return 'unavailable';
  return 'mixed';
}

/**
 * Calcule le prochain statut lors d'un clic sur un sélecteur de masse (semaine ou jour de semaine).
 * Cycle : Indispo / Mixte -> Dispo -> À confirmer -> Indispo.
 */
export function getNextBulkStatus(
  dateStrs: string[],
  dates: Record<string, UserDayAvailability>
): AvailabilityStatus {
  const current = getBulkSelectionStatus(dateStrs, dates);
  if (current === 'available') return 'maybe';
  if (current === 'maybe') return 'unavailable';
  return 'available';
}

/**
 * Applique une bascule de disponibilité en masse sur un ensemble de dates en ignorant les jours passés.
 * Retourne null s'il n'y a aucune date modifiable.
 */
export function applyBulkAvailability(
  currentDates: Record<string, UserDayAvailability>,
  targetDateStrs: string[],
  todayDateStr: string
): Record<string, UserDayAvailability> | null {
  const editableDateStrs = getEditableDateStrs(targetDateStrs, todayDateStr);
  if (editableDateStrs.length === 0) return null;

  const nextStatus = getNextBulkStatus(editableDateStrs, currentDates);
  const newDates: Record<string, UserDayAvailability> = { ...currentDates };

  for (const dateStr of editableDateStrs) {
    newDates[dateStr] = {
      morning: nextStatus,
      afternoon: nextStatus,
      evening: nextStatus,
    };
  }

  return newDates;
}

/**
 * Formate la plage de dates d'une semaine affichée dans le mois (ex: "5 oct. – 11 oct.").
 */
export function formatWeekRangeFr(validDays: CalendarDayInfo[]): string {
  if (validDays.length === 0) return '';
  const fmt = (date: Date) =>
    date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  const first = validDays[0].date;
  const last = validDays[validDays.length - 1].date;
  if (validDays.length === 1) return fmt(first);
  return `${fmt(first)} – ${fmt(last)}`;
}


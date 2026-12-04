import { describe, it, expect } from 'vitest';
import type { UserDayAvailability } from '../models/Group';
import {
  getISOWeekNumber,
  buildMonthWeeks,
  getBulkSelectionStatus,
  getNextBulkStatus,
  applyBulkAvailability,
  formatWeekRangeFr,
} from './planningBulkUtils';

describe('planningBulkUtils', () => {
  describe('getISOWeekNumber', () => {
    it('computes accurate ISO-8601 week numbers including year boundaries', () => {
      expect(getISOWeekNumber(new Date(2025, 11, 29))).toBe(1); // Lun 29 déc 2025 -> S1 2026
      expect(getISOWeekNumber(new Date(2026, 0, 1))).toBe(1);   // Jeu 1 jan 2026 -> S1
      expect(getISOWeekNumber(new Date(2026, 9, 1))).toBe(40);  // Jeu 1 oct 2026 -> S40
      expect(getISOWeekNumber(new Date(2026, 9, 5))).toBe(41);  // Lun 5 oct 2026 -> S41
      expect(getISOWeekNumber(new Date(2026, 11, 31))).toBe(53);// Jeu 31 déc 2026 -> S53
      expect(getISOWeekNumber(new Date(2027, 0, 1))).toBe(53);  // Ven 1 jan 2027 -> S53 2026
    });
  });

  describe('buildMonthWeeks', () => {
    it('groups October 2026 into 5 Monday-to-Sunday rows of 7 cells with ISO week numbers', () => {
      const weeks = buildMonthWeeks(2026, 9); // Octobre 2026 (index 9)

      expect(weeks).toHaveLength(5);
      expect(weeks.map((w) => w.weekNumber)).toEqual([40, 41, 42, 43, 44]);

      weeks.forEach((w) => {
        expect(w.days).toHaveLength(7);
      });

      // 1er octobre 2026 est un jeudi -> 3 cases vides (Lun, Mar, Mer)
      expect(weeks[0].days.slice(0, 3)).toEqual([null, null, null]);
      expect(weeks[0].validDays.map((d) => d.dateStr)).toEqual([
        '2026-10-01',
        '2026-10-02',
        '2026-10-03',
        '2026-10-04',
      ]);

      // Dernière semaine : 26 au 31 octobre (samedi) -> 1 case vide (Dim)
      expect(weeks[4].days[6]).toBeNull();
      expect(weeks[4].validDays.map((d) => d.dateStr)).toEqual([
        '2026-10-26',
        '2026-10-27',
        '2026-10-28',
        '2026-10-29',
        '2026-10-30',
        '2026-10-31',
      ]);
    });
  });

  describe('getBulkSelectionStatus & getNextBulkStatus', () => {
    const weekDates = ['2026-10-05', '2026-10-06', '2026-10-07'];

    it('detects unavailable when empty and cycles to available', () => {
      expect(getBulkSelectionStatus(weekDates, {})).toBe('unavailable');
      expect(getNextBulkStatus(weekDates, {})).toBe('available');
    });

    it('detects available across both slot objects and legacy string values and cycles to maybe', () => {
      const dates: Record<string, UserDayAvailability> = {
        '2026-10-05': 'available',
        '2026-10-06': { morning: 'available', afternoon: 'available', evening: 'available' },
        '2026-10-07': { morning: 'available', afternoon: 'available', evening: 'available' },
      };
      expect(getBulkSelectionStatus(weekDates, dates)).toBe('available');
      expect(getNextBulkStatus(weekDates, dates)).toBe('maybe');
    });

    it('detects maybe and cycles to unavailable', () => {
      const dates: Record<string, UserDayAvailability> = {
        '2026-10-05': { morning: 'maybe', afternoon: 'maybe', evening: 'maybe' },
        '2026-10-06': { morning: 'maybe', afternoon: 'maybe', evening: 'maybe' },
        '2026-10-07': { morning: 'maybe', afternoon: 'maybe', evening: 'maybe' },
      };
      expect(getBulkSelectionStatus(weekDates, dates)).toBe('maybe');
      expect(getNextBulkStatus(weekDates, dates)).toBe('unavailable');
    });

    it('treats partially filled weeks or partial day slots as mixed and upgrades to available', () => {
      const partialDayDates: Record<string, UserDayAvailability> = {
        '2026-10-05': { morning: 'available', afternoon: 'unavailable', evening: 'unavailable' },
      };
      expect(getBulkSelectionStatus(weekDates, partialDayDates)).toBe('mixed');
      expect(getNextBulkStatus(weekDates, partialDayDates)).toBe('available');
    });
  });

  describe('applyBulkAvailability', () => {
    const fullWeek = [
      '2026-10-05',
      '2026-10-06',
      '2026-10-07',
      '2026-10-08',
      '2026-10-09',
      '2026-10-10',
      '2026-10-11',
    ];

    it('cycles an entire future week through available -> maybe -> unavailable while preserving other dates', () => {
      const initial: Record<string, UserDayAvailability> = {
        '2026-10-20': { morning: 'available', afternoon: 'unavailable', evening: 'available' },
      };

      const step1 = applyBulkAvailability(initial, fullWeek, '2026-10-01');
      expect(step1).not.toBeNull();
      fullWeek.forEach((d) => {
        expect(step1?.[d]).toEqual({
          morning: 'available',
          afternoon: 'available',
          evening: 'available',
        });
      });
      expect(step1?.['2026-10-20']).toEqual(initial['2026-10-20']);

      const step2 = applyBulkAvailability(step1!, fullWeek, '2026-10-01');
      fullWeek.forEach((d) => {
        expect(step2?.[d]).toEqual({
          morning: 'maybe',
          afternoon: 'maybe',
          evening: 'maybe',
        });
      });

      const step3 = applyBulkAvailability(step2!, fullWeek, '2026-10-01');
      fullWeek.forEach((d) => {
        expect(step3?.[d]).toEqual({
          morning: 'unavailable',
          afternoon: 'unavailable',
          evening: 'unavailable',
        });
      });
    });

    it('only modifies today and future days for a partially past week', () => {
      const initial: Record<string, UserDayAvailability> = {
        '2026-10-05': { morning: 'unavailable', afternoon: 'unavailable', evening: 'unavailable' },
      };

      const updated = applyBulkAvailability(initial, fullWeek, '2026-10-08');
      expect(updated).not.toBeNull();

      // Jours passés (5, 6, 7) intacts
      expect(updated?.['2026-10-05']).toEqual(initial['2026-10-05']);
      expect(updated?.['2026-10-06']).toBeUndefined();
      expect(updated?.['2026-10-07']).toBeUndefined();

      // Aujourd'hui et jours futurs (8, 9, 10, 11) remplis
      ['2026-10-08', '2026-10-09', '2026-10-10', '2026-10-11'].forEach((d) => {
        expect(updated?.[d]).toEqual({
          morning: 'available',
          afternoon: 'available',
          evening: 'available',
        });
      });
    });

    it('returns null when every target date is in the past', () => {
      const result = applyBulkAvailability({}, ['2026-10-01', '2026-10-02'], '2026-10-08');
      expect(result).toBeNull();
    });
  });

  describe('formatWeekRangeFr', () => {
    it('formats multi-day and single-day week ranges cleanly', () => {
      const weeks = buildMonthWeeks(2026, 9);
      const range = formatWeekRangeFr(weeks[1].validDays); // 5 oct - 11 oct
      expect(range).toContain('5');
      expect(range).toContain('11');
      expect(range).toContain('–');

      const single = formatWeekRangeFr([weeks[0].validDays[0]]);
      expect(single).toContain('1');
      expect(single).not.toContain('–');
    });
  });
});


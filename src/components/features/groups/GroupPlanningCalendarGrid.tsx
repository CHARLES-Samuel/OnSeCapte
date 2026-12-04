import React from 'react';
import type { GroupPlanning, UserDayAvailability, DaySlot } from '../../../models/Group';
import type { Event } from '../../../models/Event';
import { GroupPlanningDayCell } from './GroupPlanningDayCell';
import { GroupPlanningWeekButton } from './GroupPlanningWeekButton';
import {
  getEditableDateStrs,
  getBulkSelectionStatus,
  formatWeekRangeFr,
  type CalendarWeekRow,
  type BulkSelectionStatus,
} from '../../../utils/planningBulkUtils';

const WEEK_DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const getWeekdayHeaderClasses = (status: BulkSelectionStatus, isDisabled: boolean): string => {
  if (isDisabled) {
    return 'bg-slate-950/30 border-slate-900/50 text-slate-600 opacity-45 cursor-not-allowed';
  }
  if (status === 'available') {
    return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer active:scale-95';
  }
  if (status === 'maybe') {
    return 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25 cursor-pointer active:scale-95';
  }
  return 'bg-slate-900/40 border-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer active:scale-95';
};

interface GroupPlanningCalendarGridProps {
  monthWeeks: CalendarWeekRow[];
  displayDates: Record<string, UserDayAvailability>;
  todayDateStr: string;
  eventsByDate: Map<string, Event[]>;
  showEvents: boolean;
  groupId: string;
  plannings: GroupPlanning[];
  totalMembers: number;
  onToggleSlot: (dateStr: string, slot: DaySlot) => void;
  onToggleAllDay: (dateStr: string) => void;
  onBulkToggle: (dateStrs: string[]) => void;
  onOpenDayModal: (dateStr: string) => void;
}

export const GroupPlanningCalendarGrid: React.FC<GroupPlanningCalendarGridProps> = ({
  monthWeeks,
  displayDates,
  todayDateStr,
  eventsByDate,
  showEvents,
  groupId,
  plannings,
  totalMembers,
  onToggleSlot,
  onToggleAllDay,
  onBulkToggle,
  onOpenDayModal,
}) => {
  const allValidDays = monthWeeks.flatMap((week) => week.validDays);

  return (
    <div className="grid grid-cols-[26px_repeat(7,minmax(0,1fr))] sm:grid-cols-[46px_repeat(7,minmax(0,1fr))] gap-1 sm:gap-2.5">
      {/* Coin supérieur gauche : intitulé colonne Semaine */}
      <div
        className="flex items-center justify-center text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wider select-none"
        aria-hidden="true"
      >
        <span className="sm:hidden">S</span>
        <span className="hidden sm:inline">Sem.</span>
      </div>

      {/* En-têtes des jours de la semaine */}
      {WEEK_DAYS.map((day, idx) => {
        const jsDay = idx === 6 ? 0 : idx + 1;
        const matchingDateStrs = allValidDays
          .filter((d) => d.dayOfWeek === jsDay)
          .map((d) => d.dateStr);
        const editableDateStrs = getEditableDateStrs(matchingDateStrs, todayDateStr);
        const isDisabled = editableDateStrs.length === 0;
        const status = getBulkSelectionStatus(editableDateStrs, displayDates);

        return (
          <button
            key={day}
            type="button"
            disabled={isDisabled}
            onClick={() => onBulkToggle(matchingDateStrs)}
            title={`Basculer tous les ${day} de ce mois`}
            aria-label={`Basculer tous les ${day} de ce mois`}
            className={`text-center text-[11px] sm:text-xs font-bold uppercase tracking-wider py-1.5 sm:py-2 transition rounded-lg border select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 ${getWeekdayHeaderClasses(
              status,
              isDisabled
            )}`}
          >
            {day}
          </button>
        );
      })}

      {/* Lignes hebdomadaires : bouton Semaine + 7 jours */}
      {monthWeeks.map((week) => {
        const weekDateStrs = week.validDays.map((d) => d.dateStr);
        const editableWeekDateStrs = getEditableDateStrs(weekDateStrs, todayDateStr);
        const isWeekDisabled = editableWeekDateStrs.length === 0;
        const weekStatus = getBulkSelectionStatus(editableWeekDateStrs, displayDates);

        return (
          <React.Fragment key={`week-${week.weekNumber}-${weekDateStrs[0]}`}>
            <GroupPlanningWeekButton
              weekNumber={week.weekNumber}
              dateRangeLabel={formatWeekRangeFr(week.validDays)}
              status={weekStatus}
              isDisabled={isWeekDisabled}
              onClick={() => onBulkToggle(weekDateStrs)}
            />

            {week.days.map((dayObj, dayIdx) => {
              if (!dayObj) {
                return (
                  <div
                    key={`empty-${week.weekNumber}-${dayIdx}`}
                    className="p-1 sm:p-2 rounded-xl"
                  />
                );
              }
              const dateStr = dayObj.dateStr;
              const isPast = dateStr < todayDateStr;
              const isToday = dateStr === todayDateStr;
              const dayEvents = eventsByDate.get(dateStr) || [];

              return (
                <GroupPlanningDayCell
                  key={dateStr}
                  date={dayObj.date}
                  dateStr={dateStr}
                  userAvailability={displayDates[dateStr]}
                  isPast={isPast}
                  isToday={isToday}
                  events={dayEvents}
                  showEvents={showEvents}
                  groupId={groupId}
                  plannings={plannings}
                  totalMembers={totalMembers}
                  onToggleSlot={onToggleSlot}
                  onToggleAllDay={onToggleAllDay}
                  onOpenDayModal={onOpenDayModal}
                />
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};


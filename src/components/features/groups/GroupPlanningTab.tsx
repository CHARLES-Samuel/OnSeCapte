import React, { useState, useMemo } from 'react';
import type { GroupPlanning, AvailabilityStatus, MemberProfile, UserDayAvailability, DaySlot } from '../../../models/Group';
import type { Event } from '../../../models/Event';

import { GroupPlanningHeader } from './GroupPlanningHeader';
import { GroupPlanningCalendarGrid } from './GroupPlanningCalendarGrid';
import { GroupPlanningLegend } from './GroupPlanningLegend';
import { DayEventsModal } from '../events/DayEventsModal';
import { usePlanningDraft } from '../../../hooks/usePlanningDraft';
import { groupEventsByDate } from '../../../utils/calendarEventUtils';
import { getTodayDateStr } from '../../../utils/dateUtils';
import { normalizeSlotsAvailability, aggregateDayStatus } from '../../../utils/timeSlotUtils';
import { buildMonthWeeks, applyBulkAvailability } from '../../../utils/planningBulkUtils';

interface GroupPlanningTabProps {
  groupId: string;
  currentUserId: string;
  plannings: GroupPlanning[];
  onUpdatePlanning: (userId: string, dates: Record<string, UserDayAvailability>) => Promise<boolean>;
  events?: Event[];
  totalMembers?: number;
  memberProfiles?: Record<string, MemberProfile>;
}

const toggleSingleStatus = (currentStatus: AvailabilityStatus | undefined): AvailabilityStatus => {
  if (!currentStatus || currentStatus === 'unavailable') return 'available';
  if (currentStatus === 'available') return 'maybe';
  return 'unavailable';
};

export const GroupPlanningTab: React.FC<GroupPlanningTabProps> = ({
  groupId,
  currentUserId,
  plannings,
  onUpdatePlanning,
  events = [],
  totalMembers = 0,
}) => {
  const { displayDates, isSaving, hasPendingChanges, saveDates } = usePlanningDraft({
    plannings,
    currentUserId,
    onUpdatePlanning,
  });

  const [showEvents, setShowEvents] = useState(true);
  const [hidePastEvents, setHidePastEvents] = useState(false);
  const [modalDateStr, setModalDateStr] = useState<string | null>(null);
  const todayDateStr = useMemo(() => getTodayDateStr(), []);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const monthWeeks = useMemo(
    () => buildMonthWeeks(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth]
  );

  const handleToggleSlot = (dateStr: string, slot: DaySlot) => {
    const slots = normalizeSlotsAvailability(displayDates[dateStr]);
    const nextStatus = toggleSingleStatus(slots[slot]);
    saveDates({
      ...displayDates,
      [dateStr]: { ...slots, [slot]: nextStatus },
    });
  };

  const handleToggleAllDay = (dateStr: string) => {
    const slots = normalizeSlotsAvailability(displayDates[dateStr]);
    const nextStatus = toggleSingleStatus(aggregateDayStatus(slots));
    saveDates({
      ...displayDates,
      [dateStr]: { morning: nextStatus, afternoon: nextStatus, evening: nextStatus },
    });
  };

  const handleBulkToggle = (targetDateStrs: string[]) => {
    const nextDates = applyBulkAvailability(displayDates, targetDateStrs, todayDateStr);
    if (nextDates) {
      saveDates(nextDates);
    }
  };

  const eventsByDate = useMemo(
    () => groupEventsByDate(events, { hidePast: hidePastEvents }),
    [events, hidePastEvents]
  );

  const isPrevDisabled = useMemo(() => {
    const now = new Date();
    return currentMonth.getFullYear() === now.getFullYear() && currentMonth.getMonth() === now.getMonth();
  }, [currentMonth]);

  const isNextDisabled = useMemo(() => {
    const now = new Date();
    now.setMonth(now.getMonth() + 3);
    return currentMonth.getFullYear() === now.getFullYear() && currentMonth.getMonth() === now.getMonth();
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-2.5 sm:p-6 shadow-xl backdrop-blur-sm">
        <GroupPlanningHeader
          monthLabel={monthLabel}
          isSaving={isSaving}
          hasPendingChanges={hasPendingChanges}
          onPrevMonth={() => setCurrentMonth((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1))}
          onNextMonth={() => setCurrentMonth((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1))}
          isPrevDisabled={isPrevDisabled}
          isNextDisabled={isNextDisabled}
          showEvents={showEvents}
          onToggleShowEvents={() => setShowEvents((prev) => !prev)}
          hidePastEvents={hidePastEvents}
          onToggleHidePastEvents={() => setHidePastEvents((prev) => !prev)}
        />

        <GroupPlanningCalendarGrid
          monthWeeks={monthWeeks}
          displayDates={displayDates}
          todayDateStr={todayDateStr}
          eventsByDate={eventsByDate}
          showEvents={showEvents}
          groupId={groupId}
          plannings={plannings}
          totalMembers={totalMembers}
          onToggleSlot={handleToggleSlot}
          onToggleAllDay={handleToggleAllDay}
          onBulkToggle={handleBulkToggle}
          onOpenDayModal={(d) => setModalDateStr(d)}
        />

        <GroupPlanningLegend showEvents={showEvents} />

        {modalDateStr && (
          <DayEventsModal
            isOpen={Boolean(modalDateStr)}
            onClose={() => setModalDateStr(null)}
            dateStr={modalDateStr}
            events={eventsByDate.get(modalDateStr) || []}
            groupId={groupId}
            userAvailability={displayDates[modalDateStr]}
            onUpdateAvailability={(d, newSlots) => {
              saveDates({ ...displayDates, [d]: newSlots });
            }}
            plannings={plannings}
            totalMembers={totalMembers}
            isPast={modalDateStr < todayDateStr}
          />
        )}
      </div>
    </div>
  );
};

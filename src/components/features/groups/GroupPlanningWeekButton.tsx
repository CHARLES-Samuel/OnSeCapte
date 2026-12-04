import React from 'react';
import { ChevronsRight } from 'lucide-react';
import type { BulkSelectionStatus } from '../../../utils/planningBulkUtils';

interface GroupPlanningWeekButtonProps {
  weekNumber: number;
  dateRangeLabel: string;
  status: BulkSelectionStatus;
  isDisabled: boolean;
  onClick: () => void;
}

export const GroupPlanningWeekButton: React.FC<GroupPlanningWeekButtonProps> = ({
  weekNumber,
  dateRangeLabel,
  status,
  isDisabled,
  onClick,
}) => {
  const getStatusClasses = () => {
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

  const label = isDisabled
    ? `Semaine ${weekNumber} passée (${dateRangeLabel})`
    : `Basculer toute la semaine ${weekNumber} (${dateRangeLabel})`;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      data-testid={`planning-week-${weekNumber}`}
      title={label}
      aria-label={label}
      className={`group flex flex-col items-center justify-center gap-0.5 sm:gap-1 rounded-xl border transition-all select-none min-h-[70px] sm:min-h-[112px] px-0.5 sm:px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 ${getStatusClasses()}`}
    >
      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-tighter sm:tracking-wider">
        S{weekNumber}
      </span>
      {!isDisabled && (
        <ChevronsRight
          className="hidden sm:block w-3.5 h-3.5 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
          aria-hidden="true"
        />
      )}
    </button>
  );
};


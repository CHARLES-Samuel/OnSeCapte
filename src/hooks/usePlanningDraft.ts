import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import type { GroupPlanning, UserDayAvailability } from '../models/Group';

const EMPTY_PLANNING: Record<string, UserDayAvailability> = {};

interface UsePlanningDraftOptions {
  plannings: GroupPlanning[];
  currentUserId: string;
  onUpdatePlanning: (userId: string, dates: Record<string, UserDayAvailability>) => Promise<boolean>;
}

/**
 * Gère l'état optimiste et la sauvegarde automatique débouncée du planning d'un utilisateur.
 */
export function usePlanningDraft({
  plannings,
  currentUserId,
  onUpdatePlanning,
}: UsePlanningDraftOptions) {
  const myPlanning = useMemo(
    () => plannings.find((p) => p.userId === currentUserId)?.dates || EMPTY_PLANNING,
    [plannings, currentUserId]
  );

  const [pendingDates, setPendingDates] = useState<Record<string, UserDayAvailability> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const displayDates = useMemo(() => pendingDates ?? myPlanning, [myPlanning, pendingDates]);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<Record<string, UserDayAvailability> | null>(null);

  const saveDates = useCallback(
    (newDates: Record<string, UserDayAvailability>) => {
      setPendingDates(newDates);
      pendingSaveRef.current = newDates;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsSaving(true);

      timeoutRef.current = setTimeout(async () => {
        const datesToSave = pendingSaveRef.current;
        if (!datesToSave) return;

        const success = await onUpdatePlanning(currentUserId, datesToSave);

        if (!success) {
          alert('Erreur lors de la sauvegarde du planning. Veuillez réessayer.');
          if (pendingSaveRef.current === datesToSave) {
            pendingSaveRef.current = null;
            setPendingDates(null);
            setIsSaving(false);
          }
          return;
        }

        if (pendingSaveRef.current === datesToSave) {
          pendingSaveRef.current = null;
          setTimeout(() => {
            setPendingDates((current) => (current === datesToSave ? null : current));
            setIsSaving(false);
          }, 300);
        }
      }, 500);
    },
    [currentUserId, onUpdatePlanning]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (pendingSaveRef.current) {
        onUpdatePlanning(currentUserId, pendingSaveRef.current);
      }
    };
  }, [currentUserId, onUpdatePlanning]);

  return {
    displayDates,
    isSaving,
    hasPendingChanges: pendingDates !== null,
    saveDates,
  };
}


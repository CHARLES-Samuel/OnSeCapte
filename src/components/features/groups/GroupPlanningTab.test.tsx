import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { GroupPlanningTab } from './GroupPlanningTab';
import type { Event } from '../../../models/Event';
import type { GroupPlanning } from '../../../models/Group';

describe('GroupPlanningTab - Event Visualization', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const basePlannings: GroupPlanning[] = [
    {
      userId: 'user-me',
      dates: { '2026-10-15': 'available' },
      updatedAt: 0,
    },
  ];

  it('renders events on their target days and shows overflow button for >2 events', () => {
    const events: Event[] = [
      {
        id: 'e1',
        groupId: 'grp-test',
        title: 'Resto Burger',
        description: '',
        category: 'Restaurant',
        price: 20,
        createdBy: 'u1',
        createdAt: 0,
        state: 'planifie',
        finalDate: '2026-10-15',
      },
      {
        id: 'e2',
        groupId: 'grp-test',
        title: 'Session D&D',
        description: '',
        category: 'Jeux de rôle',
        price: 0,
        createdBy: 'u1',
        createdAt: 0,
        state: 'sondage',
        dates: ['2026-10-15', '2026-10-20'],
      },
      {
        id: 'e3',
        groupId: 'grp-test',
        title: 'Tournoi Smash',
        description: '',
        category: 'Gaming',
        price: 0,
        createdBy: 'u2',
        createdAt: 0,
        state: 'planifie',
        finalDate: '2026-10-15',
      },
    ];

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={basePlannings}
          onUpdatePlanning={vi.fn().mockResolvedValue(true)}
          events={events}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    // Les deux premiers événements sont affichés sur le 15
    expect(screen.getByText('Resto Burger')).toBeInTheDocument();
    expect(screen.getAllByText('Session D&D').length).toBe(2); // Présent le 15 et le 20 !

    // Le troisième déclenche le bouton d'overflow "+1 autre"
    const overflowButton = screen.getByRole('button', { name: /\+1 autre/i });
    expect(overflowButton).toBeInTheDocument();

    // Cliquer sur le débordement ouvre la modale DayEventsModal
    fireEvent.click(overflowButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Tournoi Smash')).toBeInTheDocument();
  });

  it('an event with 2 dates appears on both days of the calendar', () => {
    const multiDateEvent: Event = {
      id: 'e-multi',
      groupId: 'grp-test',
      title: 'LAN Party',
      description: '',
      category: 'Gaming',
      price: 0,
      createdBy: 'u1',
      createdAt: 0,
      state: 'sondage',
      dates: ['2026-10-18', '2026-10-25'],
    };

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={basePlannings}
          onUpdatePlanning={vi.fn().mockResolvedValue(true)}
          events={[multiDateEvent]}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    // Vérifie la présence des pastilles sur les deux jours
    const day18 = screen.getByTestId('planning-day-2026-10-18');
    const day25 = screen.getByTestId('planning-day-2026-10-25');

    expect(day18).toHaveTextContent('LAN Party');
    expect(day25).toHaveTextContent('LAN Party');
  });

  it('toggles visibility of events when clicking the Sorties switch', () => {
    const singleEvent: Event = {
      id: 'e-single',
      groupId: 'grp-test',
      title: 'Cinéma Batman',
      description: '',
      category: 'Autres',
      price: 12,
      createdBy: 'u1',
      createdAt: 0,
      state: 'planifie',
      finalDate: '2026-10-22',
    };

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={basePlannings}
          onUpdatePlanning={vi.fn().mockResolvedValue(true)}
          events={[singleEvent]}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    expect(screen.getByText('Cinéma Batman')).toBeInTheDocument();

    // Clic sur l'interrupteur Sorties
    const toggleBtn = screen.getByTitle(/Masquer les sorties sur le calendrier/i);
    fireEvent.click(toggleBtn);

    // Les événements sont maintenant masqués
    expect(screen.queryByText('Cinéma Batman')).not.toBeInTheDocument();
  });
});

describe('GroupPlanningTab - Bulk Week & Weekday Selection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fills an entire week at once when clicking its week button and cycles Dispo -> À confirmer -> Indispo', async () => {
    const onUpdatePlanning = vi.fn().mockResolvedValue(true);

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={[]}
          onUpdatePlanning={onUpdatePlanning}
          events={[]}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    const week41Btn = screen.getByTestId('planning-week-41');
    expect(week41Btn).toHaveTextContent('S41');

    // 1er clic : toute la semaine 41 (5 au 11 oct.) passe en 'available'
    fireEvent.click(week41Btn);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(onUpdatePlanning).toHaveBeenCalledTimes(1);
    const firstPayload = onUpdatePlanning.mock.calls[0][1];
    const week41Dates = [
      '2026-10-05',
      '2026-10-06',
      '2026-10-07',
      '2026-10-08',
      '2026-10-09',
      '2026-10-10',
      '2026-10-11',
    ];
    week41Dates.forEach((d) => {
      expect(firstPayload[d]).toEqual({
        morning: 'available',
        afternoon: 'available',
        evening: 'available',
      });
    });
    expect(firstPayload['2026-10-04']).toBeUndefined();
    expect(firstPayload['2026-10-12']).toBeUndefined();

    // 2ème clic : passe toute la semaine en 'maybe'
    fireEvent.click(week41Btn);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    const secondPayload = onUpdatePlanning.mock.calls[1][1];
    week41Dates.forEach((d) => {
      expect(secondPayload[d]).toEqual({
        morning: 'maybe',
        afternoon: 'maybe',
        evening: 'maybe',
      });
    });

    // 3ème clic : passe toute la semaine en 'unavailable'
    fireEvent.click(week41Btn);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    const thirdPayload = onUpdatePlanning.mock.calls[2][1];
    week41Dates.forEach((d) => {
      expect(thirdPayload[d]).toEqual({
        morning: 'unavailable',
        afternoon: 'unavailable',
        evening: 'unavailable',
      });
    });
  });

  it('disables completely past weeks and only updates today/future days for a partially past week', async () => {
    vi.setSystemTime(new Date('2026-10-08T12:00:00Z'));
    const onUpdatePlanning = vi.fn().mockResolvedValue(true);

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={[]}
          onUpdatePlanning={onUpdatePlanning}
          events={[]}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    // Semaine 40 (1-4 oct.) est totalement passée -> désactivée
    const week40Btn = screen.getByTestId('planning-week-40');
    expect(week40Btn).toBeDisabled();

    // Semaine 41 (5-11 oct.) est partiellement passée -> seuls 8, 9, 10, 11 oct. sont remplis
    const week41Btn = screen.getByTestId('planning-week-41');
    expect(week41Btn).not.toBeDisabled();

    fireEvent.click(week41Btn);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(onUpdatePlanning).toHaveBeenCalledTimes(1);
    const payload = onUpdatePlanning.mock.calls[0][1];
    expect(payload['2026-10-05']).toBeUndefined();
    expect(payload['2026-10-06']).toBeUndefined();
    expect(payload['2026-10-07']).toBeUndefined();
    ['2026-10-08', '2026-10-09', '2026-10-10', '2026-10-11'].forEach((d) => {
      expect(payload[d]).toEqual({
        morning: 'available',
        afternoon: 'available',
        evening: 'available',
      });
    });
  });

  it('preserves weekday column bulk toggle (e.g. all Tuesdays of the month)', async () => {
    const onUpdatePlanning = vi.fn().mockResolvedValue(true);

    render(
      <BrowserRouter>
        <GroupPlanningTab
          groupId="grp-test"
          currentUserId="user-me"
          plannings={[]}
          onUpdatePlanning={onUpdatePlanning}
          events={[]}
          totalMembers={3}
        />
      </BrowserRouter>
    );

    const tuesdayHeader = screen.getByRole('button', { name: /Basculer tous les Mar de ce mois/i });
    fireEvent.click(tuesdayHeader);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(onUpdatePlanning).toHaveBeenCalledTimes(1);
    const payload = onUpdatePlanning.mock.calls[0][1];
    ['2026-10-06', '2026-10-13', '2026-10-20', '2026-10-27'].forEach((d) => {
      expect(payload[d]).toEqual({
        morning: 'available',
        afternoon: 'available',
        evening: 'available',
      });
    });
  });
});

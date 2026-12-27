'use client';

import { Flame } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { DailyLogEntry } from '@/types/focusflow';

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateString(dateStr: string, deltaDays: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day + deltaDays);
  return formatLocalDate(date);
}

function calculateStreak(history: DailyLogEntry[]): number {
  const completedDates = new Set(
    history.filter((entry) => entry.completedItems.length > 0).map((entry) => entry.date)
  );

  const today = formatLocalDate(new Date());
  const yesterday = shiftDateString(today, -1);

  let cursor: string | null = null;
  if (completedDates.has(today)) {
    cursor = today;
  } else if (completedDates.has(yesterday)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor && completedDates.has(cursor)) {
    streak += 1;
    cursor = shiftDateString(cursor, -1);
  }
  return streak;
}

/** Floating badge di pojok kanan atas untuk menampilkan streak harian. */
export function StreakBadge() {
  const { data, isLoaded } = useFocusFlow();

  if (!isLoaded) return null;

  const streak = calculateStreak(data.history);
  const isActive = streak > 0;

  return (
    <div
      title={
        isActive
          ? `Streak aktif: ${streak} hari berturut-turut`
          : 'Streak saat ini 0 — selesaikan 1 tugas atau kebiasaan hari ini'
      }
      aria-label={`Streak ${streak} hari`}
      className="fixed top-5 right-5 z-40 flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-3 text-xs font-bold shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90"
    >
      <Flame
        className={`h-4 w-4 ${
          isActive
            ? 'fill-orange-500/20 text-orange-500'
            : 'text-slate-400 dark:text-slate-500'
        }`}
      />
      <span
        className={
          isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
        }
      >
        {streak}
      </span>
    </div>
  );
}

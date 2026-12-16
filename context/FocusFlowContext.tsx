'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CompletedRecord, DailyLogEntry, FocusFlowData, TaskItem } from '@/types/focusflow';

const STORAGE_KEY = 'focusflow_pwa_data_v2';

const getTodayString = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
};

export const INITIAL_SEED_DATA: FocusFlowData = {
  lastResetDate: getTodayString(),
  history: [],
  top3: [
    {
      id: 'top-1',
      title: 'Belajar Vue.js untuk Kebutuhan Industri',
      quadrant: 'Q2',
      notes: 'Sesi praktik komponen dan arsitektur kode terfokus (Deep Work).',
      durationMinutes: 45,
      completed: false,
    },
    {
      id: 'top-2',
      title: 'Mengerjakan Project UMKM: Bagian Membership',
      quadrant: 'Q1',
      projectTag: '1 Proyek • 2 Tujuan',
      notes: 'Blok kerja implementasi fitur autentikasi dan database membership.',
      durationMinutes: 60,
      completed: false,
    },
    {
      id: 'top-3',
      title: 'Mengerjakan Project UMKM: Proyek Skripsi',
      quadrant: 'Q1',
      projectTag: '1 Proyek • 2 Tujuan',
      notes: 'Satu basis codebase dengan sistem membership, fokus analisis & dokumentasi skripsi.',
      durationMinutes: 60,
      completed: false,
    },
  ],
  habits: [
    {
      id: 'hab-1',
      title: 'Memperbaiki Sholat Wajib',
      quadrant: 'Q1',
      notes: 'Jangkar waktu harian. Fokus pada sholat saat ini tanpa beban rasa bersalah masa lalu.',
      durationMinutes: 15,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-2',
      title: 'Lari pagi / Jalan pagi setelah bangun',
      quadrant: 'Q2',
      notes: 'Paparan cahaya matahari awal dan sirkulasi fisik.',
      durationMinutes: 30,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-3',
      title: 'Morning Page Jurnal (menulis apa yang dirasakan)',
      quadrant: 'Q2',
      notes: 'Unloading pikiran tanpa struktur formal.',
      durationMinutes: 15,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-4',
      title: 'Jurnaling harian (menceritakan pengalaman & perasaan)',
      quadrant: 'Q2',
      notes: 'Refleksi sore/malam; dapat diintegrasikan dengan Morning Page.',
      durationMinutes: 15,
      completed: false,
      selectedToday: false,
    },
    {
      id: 'hab-5',
      title: 'Menulis satu hari satu kalimat',
      quadrant: 'Q2',
      notes: 'Menjaga momentum literasi tanpa beban volume kata.',
      durationMinutes: 5,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-6',
      title: 'Pagi-pagi tidak pegang HP (No-Phone Morning)',
      quadrant: 'Q2',
      notes: 'Menjaga kejernihan mental 30–60 menit awal pasca bangun tidur.',
      durationMinutes: 45,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-7',
      title: 'Baca buku',
      quadrant: 'Q4',
      notes: 'Membaca rileks minimal 10 lembar (mindful rest).',
      durationMinutes: 20,
      completed: false,
      selectedToday: true,
    },
    {
      id: 'hab-8',
      title: 'Beres-beres kamar',
      quadrant: 'Q3',
      notes: 'Dibatasi dengan timer ketat 5–15 menit agar tidak memakan waktu produktif.',
      durationMinutes: 10,
      completed: false,
      selectedToday: true,
    },
  ],
};

// Helper untuk menyinkronkan tugas yang dicentang ke log hari ini
function syncTodayHistory(
  history: DailyLogEntry[],
  today: string,
  top3: TaskItem[],
  habits: TaskItem[]
): DailyLogEntry[] {
  const completedItems: CompletedRecord[] = [
    ...top3
      .filter((t) => t.completed)
      .map((t) => ({ id: t.id, title: t.title, quadrant: t.quadrant, source: 'Top 3' as const })),
    ...habits
      .filter((h) => h.completed)
      .map((h) => ({ id: h.id, title: h.title, quadrant: h.quadrant, source: 'Habit' as const })),
  ];

  const filteredHistory = history.filter((entry) => entry.date !== today);

  if (completedItems.length === 0) {
    return filteredHistory;
  }

  return [{ date: today, completedItems }, ...filteredHistory].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

interface FocusFlowContextType {
  data: FocusFlowData;
  isLoaded: boolean;
  activeTimerTask: TaskItem | null;
  setActiveTimerTask: (task: TaskItem | null) => void;
  toggleComplete: (listType: 'top3' | 'habits', id: string) => void;
  toggleHabitToday: (id: string) => void;
  upsertTask: (listType: 'top3' | 'habits', task: TaskItem) => void;
  deleteTask: (listType: 'top3' | 'habits', id: string) => void;
  resetToSeed: () => void;
  importData: (jsonData: FocusFlowData) => void;
}

const FocusFlowContext = createContext<FocusFlowContextType | undefined>(undefined);

export function FocusFlowProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<FocusFlowData>(INITIAL_SEED_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTimerTask, setActiveTimerTask] = useState<TaskItem | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    const today = getTodayString();

    if (raw) {
      try {
        const parsed: FocusFlowData = JSON.parse(raw);
        const existingHistory = Array.isArray(parsed.history) ? parsed.history : [];

        if (parsed.lastResetDate !== today) {
          // Pastikan tugas yang selesai di hari terakhir tercatat sebelum di-reset
          const preservedHistory = syncTodayHistory(
            existingHistory,
            parsed.lastResetDate,
            parsed.top3,
            parsed.habits
          );

          const refreshed: FocusFlowData = {
            ...parsed,
            lastResetDate: today,
            history: preservedHistory,
            top3: parsed.top3.map((t) => ({ ...t, completed: false })),
            habits: parsed.habits.map((h) => ({ ...h, completed: false })),
          };
          setData(refreshed);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(refreshed));
        } else {
          setData({ ...parsed, history: existingHistory });
        }
      } catch {
        setData(INITIAL_SEED_DATA);
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
    }
    setIsLoaded(true);
  }, []);

  const persist = (next: FocusFlowData) => {
    setData(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const toggleComplete = (listType: 'top3' | 'habits', id: string) => {
    const today = getTodayString();
    const updatedTop3 =
      listType === 'top3'
        ? data.top3.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
        : data.top3;
    const updatedHabits =
      listType === 'habits'
        ? data.habits.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
        : data.habits;

    const updatedHistory = syncTodayHistory(data.history, today, updatedTop3, updatedHabits);

    persist({
      ...data,
      lastResetDate: today,
      top3: updatedTop3,
      habits: updatedHabits,
      history: updatedHistory,
    });
  };

  const toggleHabitToday = (id: string) => {
    persist({
      ...data,
      habits: data.habits.map((h) =>
        h.id === id ? { ...h, selectedToday: !h.selectedToday } : h
      ),
    });
  };

  const upsertTask = (listType: 'top3' | 'habits', task: TaskItem) => {
    const exists = data[listType].some((t) => t.id === task.id);
    const updatedList = exists
      ? data[listType].map((t) => (t.id === task.id ? task : t))
      : [...data[listType], task];

    const today = getTodayString();
    const updatedHistory = exists
      ? data.history.map((entry) =>
          entry.date === today
            ? {
                ...entry,
                completedItems: entry.completedItems.map((record) =>
                  record.id === task.id
                    ? { ...record, title: task.title, quadrant: task.quadrant }
                    : record
                ),
              }
            : entry
        )
      : data.history;

    persist({
      ...data,
      [listType]: listType === 'top3' ? updatedList.slice(0, 3) : updatedList,
      history: updatedHistory,
    });
  };

  const deleteTask = (listType: 'top3' | 'habits', id: string) => {
    persist({
      ...data,
      [listType]: data[listType].filter((t) => t.id !== id),
    });
  };

  const resetToSeed = () => {
    const fresh = { ...INITIAL_SEED_DATA, lastResetDate: getTodayString(), history: [] };
    persist(fresh);
  };

  const importData = (jsonData: FocusFlowData) => {
    persist({
      ...jsonData,
      lastResetDate: getTodayString(),
      history: Array.isArray(jsonData.history) ? jsonData.history : [],
    });
  };

  return (
    <FocusFlowContext.Provider
      value={{
        data,
        isLoaded,
        activeTimerTask,
        setActiveTimerTask,
        toggleComplete,
        toggleHabitToday,
        upsertTask,
        deleteTask,
        resetToSeed,
        importData,
      }}
    >
      {children}
    </FocusFlowContext.Provider>
  );
}

export const useFocusFlow = () => {
  const ctx = useContext(FocusFlowContext);
  if (!ctx) throw new Error('useFocusFlow must be used inside FocusFlowProvider');
  return ctx;
};
export type QuadrantId = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface TaskItem {
  id: string;
  title: string;
  quadrant: QuadrantId;
  notes?: string;
  projectTag?: string;
  durationMinutes: number;
  completed: boolean;
  completionNote?: string;
  selectedToday?: boolean;
}

export interface CompletedRecord {
  id: string;
  title: string;
  quadrant: QuadrantId;
  source: 'Top 3' | 'Habit';
  completionNote?: string;
}

export interface DailyLogEntry {
  date: string; // Format: YYYY-MM-DD
  completedItems: CompletedRecord[];
}

export interface FocusFlowData {
  top3: TaskItem[];
  habits: TaskItem[];
  lastResetDate: string;
  history: DailyLogEntry[];
}

export const QUADRANT_META: Record<
  QuadrantId,
  {
    label: string;
    shortLabel: string;
    subtitle: string;
    bg: string;
    softBg: string;
    border: string;
    text: string;
    ring: string;
  }
> = {
  Q1: {
    label: 'Do First',
    shortLabel: '🔴',
    subtitle: 'Penting & Mendesak',
    bg: 'bg-red-500',
    softBg: 'bg-red-500/10',
    border: 'border-red-500',
    text: 'text-red-500',
    ring: 'ring-red-500/30',
  },
  Q2: {
    label: 'Deep Work',
    shortLabel: '🔵',
    subtitle: 'Penting & Tidak Mendesak',
    bg: 'bg-blue-500',
    softBg: 'bg-blue-500/10',
    border: 'border-blue-500',
    text: 'text-blue-500',
    ring: 'ring-blue-500/30',
  },
  Q3: {
    label: 'Batch / Timer',
    shortLabel: '🟡',
    subtitle: 'Tidak Penting & Mendesak',
    bg: 'bg-yellow-500',
    softBg: 'bg-yellow-500/10',
    border: 'border-yellow-500',
    text: 'text-yellow-500',
    ring: 'ring-yellow-500/30',
  },
  Q4: {
    label: 'Mindful Rest',
    shortLabel: '🟢',
    subtitle: 'Tidak Penting & Tidak Mendesak',
    bg: 'bg-green-500',
    softBg: 'bg-green-500/10',
    border: 'border-green-500',
    text: 'text-green-500',
    ring: 'ring-green-500/30',
  },
};
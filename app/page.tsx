'use client';

import { useState } from 'react';
import { Check, Clock, Sparkles } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { QUADRANT_META, QuadrantId, TaskItem } from '@/types/focusflow';
import { InstallPwaBanner } from '@/components/InstallPwaBanner';

function formatSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function DashboardPage() {
  const {
    data,
    isLoaded,
    taskTimers,
    toggleComplete,
    requestCompleteTask,
    setActiveTimerTask,
  } = useFocusFlow();
  const [filter, setFilter] = useState<'ALL' | QuadrantId>('ALL');

  if (!isLoaded) return null;

  const handleToggleTask = (listType: 'top3' | 'habits', task: TaskItem) => {
    if (task.completed) {
      toggleComplete(listType, task.id);
      return;
    }
    requestCompleteTask(listType, task);
  };

  const getTimerText = (task: TaskItem, prefixWhenFresh: boolean) => {
    const remaining = taskTimers[task.id];
    const hasProgress = remaining !== undefined && remaining < task.durationMinutes * 60;
    if (hasProgress) {
      const formatted = formatSeconds(remaining);
      return prefixWhenFresh ? `Lanjut Fokus (${formatted})` : formatted;
    }
    return prefixWhenFresh ? `Mulai Fokus (${task.durationMinutes}m)` : `${task.durationMinutes}m`;
  };

  const completedTop3Count = data.top3.filter((t) => t.completed).length;
  const activeHabits = data.habits.filter((h) => h.selectedToday !== false);
  const filteredHabits =
    filter === 'ALL' ? activeHabits : activeHabits.filter((h) => h.quadrant === filter);

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const getEncouragement = () => {
    if (completedTop3Count === 0) return 'Pilih 1 prioritas untuk mulai membangun momentum.';
    if (completedTop3Count === 1) return '1 Prioritas Utama Selesai — Awal yang bagus!';
    if (completedTop3Count === 2) return '2 Prioritas Utama Selesai — Ritme yang solid!';
    return 'Semua Top 3 Selesai — Hari ini kamu sudah menang!';
  };

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {todayFormatted}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">To Do List</h1>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-blue-500/10 px-3.5 py-2.5 text-xs font-medium text-blue-600 dark:text-blue-400">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{getEncouragement()}</span>
        </div>
      </header>

      <InstallPwaBanner />

      {/* Section 1: Top 3 Priorities */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top 3 Prioritas Utama ({completedTop3Count}/{data.top3.length})
          </h2>
        </div>

        <div className="space-y-3">
          {data.top3.map((task) => {
            const meta = QUADRANT_META[task.quadrant];
            return (
              <div
                key={task.id}
                className={`rounded-2xl border-l-4 ${meta.border} border  p-4 shadow-xs transition-opacity dark:border-slate-800 dark:bg-slate-900 ${
                  task.completed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleTask('top3', task)}
                    aria-label="Tandai selesai"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      task.completed
                        ? `${meta.bg} border-transparent text-white`
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {task.completed && <Check className="h-4 w-4 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.softBg} ${meta.text}`}>
                        {meta.shortLabel} • {meta.label}
                      </span>
                      {task.projectTag && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {task.projectTag}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-1.5 text-sm font-semibold ${
                        task.completed ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.notes && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {task.notes}
                      </p>
                    )}

                    <div className="mt-3">
                      <button
                        onClick={() => setActiveTimerTask(task)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {getTimerText(task, true)}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Menu Kebiasaan Harian (Buffet) */}
      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Menu Kebiasaan Hari Ini
          </h2>
          <p className="text-xs text-slate-400">
            Pilih sesuai energi hari ini — tanpa beban streak.
          </p>
        </div>

        {/* Filter Kuadran */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
            <button
              key={q}
              onClick={() => setFilter(q)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === q
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white text-slate-600 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              {q === 'ALL' ? 'Semua' : `${QUADRANT_META[q].shortLabel} (${QUADRANT_META[q].label})`}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filteredHabits.map((habit) => {
            const meta = QUADRANT_META[habit.quadrant];
            return (
              <div
                key={habit.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 ${
                  habit.completed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => handleToggleTask('habits', habit)}
                    aria-label="Centang kebiasaan"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      habit.completed
                        ? `${meta.bg} border-transparent text-white`
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {habit.completed && <Check className="h-4 w-4 stroke-[2.5]" />}
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full shrink-0 ${meta.bg}`} />
                      <p className={`text-sm font-medium ${habit.completed ? 'line-through text-slate-400' : ''}`}>
                        {habit.title}
                      </p>
                    </div>
                    {habit.notes && (
                      <p className="mt-0.5 pl-4 text-xs text-slate-500 dark:text-slate-400">
                        {habit.notes}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTimerTask(habit)}
                  aria-label="Mulai timer kebiasaan"
                  className="flex shrink-0 items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {getTimerText(habit, false)}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
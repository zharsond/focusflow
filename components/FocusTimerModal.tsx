'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { QUADRANT_META, TaskItem } from '@/types/focusflow';

function FocusTimerDialog({ task }: { task: TaskItem }) {
  const {
    data,
    taskTimers,
    decrementTaskTimer,
    clearTaskTimer,
    setActiveTimerTask,
    requestCompleteTask,
  } = useFocusFlow();
  const [isRunning, setIsRunning] = useState(true);

  const defaultSeconds = task.durationMinutes * 60;
  const secondsLeft = taskTimers[task.id] ?? defaultSeconds;
  const effectiveRunning = isRunning && secondsLeft > 0;

  useEffect(() => {
    if (!effectiveRunning) return;
    const interval = setInterval(() => {
      decrementTaskTimer(task.id, defaultSeconds);
    }, 1000);
    return () => clearInterval(interval);
  }, [effectiveRunning, decrementTaskTimer, task.id, defaultSeconds]);

  const meta = QUADRANT_META[task.quadrant];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleMarkDone = () => {
    const isTop3 = data.top3.some((t) => t.id === task.id);
    setActiveTimerTask(null);
    if (!task.completed) {
      requestCompleteTask(isTop3 ? 'top3' : 'habits', task);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-xs sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${meta.softBg} ${meta.text}`}>
            <span className={`h-2 w-2 rounded-full ${meta.bg}`} />
            {meta.label}
          </span>
          <button
            type="button"
            onClick={() => setActiveTimerTask(null)}
            aria-label="Tutup timer"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
          {task.title}
        </h3>
        {task.notes && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{task.notes}</p>
        )}

        <div className="my-8 flex flex-col items-center justify-center">
          <div className="font-mono text-6xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formattedTime}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {secondsLeft === 0 ? 'Sesi selesai! Ambil napas sejenak.' : 'Fokus tenang tanpa tekanan'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            disabled={secondsLeft === 0}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-900 font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {effectiveRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {effectiveRunning ? 'Jeda' : 'Lanjut'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              clearTaskTimer(task.id);
            }}
            aria-label="Reset timer"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleMarkDone}
            className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" />
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

export function FocusTimerModal() {
  const { activeTimerTask } = useFocusFlow();

  if (!activeTimerTask) return null;

  return <FocusTimerDialog key={activeTimerTask.id} task={activeTimerTask} />;
}
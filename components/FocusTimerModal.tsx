'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { QUADRANT_META } from '@/types/focusflow';

export function FocusTimerModal() {
  const { activeTimerTask, setActiveTimerTask, toggleComplete, data } = useFocusFlow();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (activeTimerTask) {
      setSecondsLeft(activeTimerTask.durationMinutes * 60);
      setIsRunning(true);
    }
  }, [activeTimerTask]);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  if (!activeTimerTask) return null;

  const meta = QUADRANT_META[activeTimerTask.quadrant];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleMarkDone = () => {
    const isTop3 = data.top3.some((t) => t.id === activeTimerTask.id);
    if (!activeTimerTask.completed) {
      toggleComplete(isTop3 ? 'top3' : 'habits', activeTimerTask.id);
    }
    setActiveTimerTask(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-xs sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${meta.softBg} ${meta.text}`}>
            <span className={`h-2 w-2 rounded-full ${meta.bg}`} />
            {meta.label}
          </span>
          <button
            onClick={() => setActiveTimerTask(null)}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
          {activeTimerTask.title}
        </h3>
        {activeTimerTask.notes && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{activeTimerTask.notes}</p>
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
            onClick={() => setIsRunning(!isRunning)}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-900 font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isRunning ? 'Jeda' : 'Lanjut'}
          </button>
          <button
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(activeTimerTask.durationMinutes * 60);
            }}
            aria-label="Reset timer"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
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
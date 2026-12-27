'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { PopUp } from '@/components/PopUp';
import { QUADRANT_META, TaskItem } from '@/types/focusflow';

interface CompletionFormProps {
  task: TaskItem;
  onCancel: () => void;
  onConfirm: (note: string) => void;
}

function CompletionForm({ task, onCancel, onConfirm }: CompletionFormProps) {
  const [note, setNote] = useState('');
  const meta = QUADRANT_META[task.quadrant];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.softBg} ${meta.text}`}
        >
          {meta.shortLabel} • {meta.label}
        </span>
        <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
          {task.title}
        </p>
      </div>

      <div>
        <label
          htmlFor="completion-note"
          className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Apa yang sudah kamu selesaikan?
        </label>
        <textarea
          id="completion-note"
          rows={4}
          required
          autoFocus
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Contoh: Menyelesaikan layout halaman utama dan validasi input form..."
          className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={!note.trim()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          Simpan & Selesai
        </button>
      </div>
    </form>
  );
}

/** PopUp untuk mencatat hal yang sudah diselesaikan sebelum menandai tugas selesai. */
export function CompletionPopUp() {
  const { pendingCompletion, cancelCompleteTask, confirmCompleteTask } = useFocusFlow();

  return (
    <PopUp
      isOpen={pendingCompletion !== null}
      onClose={cancelCompleteTask}
      title="Catat Hasil Selesai"
      description="Tuliskan ringkasan singkat yang berhasil kamu selesaikan untuk dicatat di History."
    >
      {pendingCompletion && (
        <CompletionForm
          key={pendingCompletion.task.id}
          task={pendingCompletion.task}
          onCancel={cancelCompleteTask}
          onConfirm={confirmCompleteTask}
        />
      )}
    </PopUp>
  );
}

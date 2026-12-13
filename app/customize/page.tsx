'use client';

import { useState } from 'react';
import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { QUADRANT_META, QuadrantId, TaskItem } from '@/types/focusflow';

export default function CustomizePage() {
  const { data, isLoaded, upsertTask, deleteTask, toggleHabitToday, resetToSeed } = useFocusFlow();
  const [activeTab, setActiveTab] = useState<'top3' | 'habits'>('top3');
  const [title, setTitle] = useState('');
  const [quadrant, setQuadrant] = useState<QuadrantId>('Q2');
  const [notes, setNotes] = useState('');
  const [projectTag, setProjectTag] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);

  if (!isLoaded) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newItem: TaskItem = {
      id: `${activeTab}-${Date.now()}`,
      title: title.trim(),
      quadrant,
      notes: notes.trim() || undefined,
      projectTag: projectTag.trim() || undefined,
      durationMinutes,
      completed: false,
      selectedToday: true,
    };

    upsertTask(activeTab, newItem);
    setTitle('');
    setNotes('');
    setProjectTag('');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (window.confirm('Kembalikan seluruh data ke pengaturan awal (Seed Data)?')) {
      resetToSeed();
    }
  };

  const currentList = data[activeTab];

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kustomisasi</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Atur Top 3 prioritas, menu kebiasaan buffet, dan cadangan data lokal.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportJson}
            title="Export JSON"
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={handleReset}
            title="Reset ke Data Awal"
            className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-900">
        <button
          onClick={() => setActiveTab('top3')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            activeTab === 'top3'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
              : 'text-slate-500'
          }`}
        >
          Top 3 Prioritas ({data.top3.length}/3)
        </button>
        <button
          onClick={() => setActiveTab('habits')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            activeTab === 'habits'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
              : 'text-slate-500'
          }`}
        >
          Master Kebiasaan ({data.habits.length})
        </button>
      </div>

      {/* Form Tambah Item */}
      {(activeTab === 'habits' || data.top3.length < 3) && (
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tambah {activeTab === 'top3' ? 'Prioritas Utama' : 'Kebiasaan Baru'}
          </h2>
          <input
            type="text"
            required
            placeholder="Judul tugas atau kebiasaan..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['Q1', 'Q2', 'Q3', 'Q4'] as QuadrantId[]).map((q) => {
              const meta = QUADRANT_META[q];
              return (
                <button
                  type="button"
                  key={q}
                  onClick={() => setQuadrant(q)}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-xs font-medium ${
                    quadrant === q
                      ? `${meta.border} ${meta.softBg} ${meta.text}`
                      : 'border-slate-200 text-slate-500 dark:border-slate-700'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.bg}`} />
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Tag proyek (opsional, mis: 1 Proyek • 2 Tujuan)"
              value={projectTag}
              onChange={(e) => setProjectTag(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              placeholder="Durasi timer (menit)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <input
            type="text"
            placeholder="Catatan konteks (opsional)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            Simpan Item
          </button>
        </form>
      )}

      {/* Daftar Item */}
      <div className="space-y-2.5">
        {currentList.map((item) => {
          const meta = QUADRANT_META[item.quadrant];
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${meta.bg}`} />
                  <p className="truncate text-sm font-medium">{item.title}</p>
                </div>
                <p className="mt-0.5 pl-4 text-[11px] text-slate-400">
                  {meta.label} • {item.durationMinutes} menit
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activeTab === 'habits' && (
                  <button
                    onClick={() => toggleHabitToday(item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      item.selectedToday !== false
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                    }`}
                  >
                    {item.selectedToday !== false ? 'Aktif Hari Ini' : 'Disembunyikan'}
                  </button>
                )}
                <button
                  onClick={() => deleteTask(activeTab, item.id)}
                  aria-label="Hapus item"
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
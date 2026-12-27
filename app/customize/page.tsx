'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { QUADRANT_META, QuadrantId, TaskItem } from '@/types/focusflow';
import { PopUp } from '@/components/PopUp';

export default function CustomizePage() {
  const { data, isLoaded, upsertTask, deleteTask, toggleHabitToday, resetToSeed } = useFocusFlow();
  const [activeTab, setActiveTab] = useState<'top3' | 'habits'>('top3');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [quadrant, setQuadrant] = useState<QuadrantId>('Q2');
  const [notes, setNotes] = useState('');
  const [projectTag, setProjectTag] = useState('');
  const [durationInput, setDurationInput] = useState('30');

  if (!isLoaded) return null;

  const currentList = data[activeTab];
  const editingItem = currentList.find((item) => item.id === editingId) ?? null;
  const deletingItem = currentList.find((item) => item.id === deletingId) ?? null;
  const canAdd = activeTab === 'habits' || data.top3.length < 3;

  const closeFormPopUp = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setTitle('');
    setQuadrant('Q2');
    setNotes('');
    setProjectTag('');
    setDurationInput('30');
  };

  const handleTabChange = (tab: 'top3' | 'habits') => {
    setActiveTab(tab);
    closeFormPopUp();
    setDeletingId(null);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setTitle('');
    setQuadrant('Q2');
    setNotes('');
    setProjectTag('');
    setDurationInput('30');
    setIsFormOpen(true);
  };

  const handleStartEdit = (item: TaskItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setQuadrant(item.quadrant);
    setNotes(item.notes ?? '');
    setProjectTag(item.projectTag ?? '');
    setDurationInput(String(item.durationMinutes));
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedDuration = Number(durationInput);
    const safeDuration =
      Number.isFinite(parsedDuration) && parsedDuration > 0
        ? Math.min(180, Math.max(5, Math.round(parsedDuration)))
        : 30;

    const nextProjectTag = activeTab === 'top3' ? projectTag.trim() || undefined : undefined;

    const nextItem: TaskItem = editingItem
      ? {
          ...editingItem,
          title: title.trim(),
          quadrant,
          notes: notes.trim() || undefined,
          projectTag: nextProjectTag,
          durationMinutes: safeDuration,
        }
      : {
          id: `${activeTab}-${Date.now()}`,
          title: title.trim(),
          quadrant,
          notes: notes.trim() || undefined,
          projectTag: nextProjectTag,
          durationMinutes: safeDuration,
          completed: false,
          selectedToday: true,
        };

    upsertTask(activeTab, nextItem);
    closeFormPopUp();
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    if (editingId === deletingItem.id) {
      closeFormPopUp();
    }
    deleteTask(activeTab, deletingItem.id);
    setDeletingId(null);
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
      closeFormPopUp();
      setDeletingId(null);
    }
  };

  const formPopUpTitle = editingItem
    ? activeTab === 'top3'
      ? 'Edit Prioritas Utama'
      : 'Edit Kebiasaan'
    : activeTab === 'top3'
      ? 'Tambah Prioritas Utama'
      : 'Tambah Kebiasaan Baru';

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-2 pr-20 lg:pr-0">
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
          onClick={() => handleTabChange('top3')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            activeTab === 'top3'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
              : 'text-slate-500'
          }`}
        >
          Top 3 Prioritas ({data.top3.length}/3)
        </button>
        <button
          onClick={() => handleTabChange('habits')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            activeTab === 'habits'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
              : 'text-slate-500'
          }`}
        >
          Master Kebiasaan ({data.habits.length})
        </button>
      </div>

      {/* Tombol Tambah Item */}
      {canAdd ? (
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          {activeTab === 'top3' ? 'Tambah Prioritas Utama' : 'Tambah Kebiasaan Baru'}
        </button>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Maksimal 3 prioritas utama sudah terisi. Edit atau hapus item yang ada jika ingin mengganti.
        </p>
      )}

      {/* Daftar Item */}
      <div className="space-y-2.5">
        {currentList.map((item) => {
          const meta = QUADRANT_META[item.quadrant];
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition-colors dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.bg}`} />
                  <p className="truncate text-sm font-medium">{item.title}</p>
                </div>
                <p className="mt-0.5 truncate pl-4 text-[11px] text-slate-400">
                  {meta.label} • {item.durationMinutes} menit
                  {activeTab === 'top3' && item.projectTag ? ` • ${item.projectTag}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {activeTab === 'habits' && (
                  <button
                    onClick={() => toggleHabitToday(item.id)}
                    aria-label={
                      item.selectedToday !== false
                        ? `Sembunyikan ${item.title} hari ini`
                        : `Aktifkan ${item.title} hari ini`
                    }
                    title={
                      item.selectedToday !== false
                        ? 'Aktif Hari Ini (klik untuk sembunyikan)'
                        : 'Disembunyikan (klik untuk aktifkan)'
                    }
                    className={`rounded-lg p-2 transition-colors ${
                      item.selectedToday !== false
                        ? 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 dark:text-blue-400'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.selectedToday !== false ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  onClick={() => handleStartEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  title="Edit"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeletingId(item.id)}
                  aria-label={`Hapus ${item.title}`}
                  title="Hapus"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* PopUp Tambah / Edit Item */}
      <PopUp
        isOpen={isFormOpen}
        onClose={closeFormPopUp}
        title={formPopUpTitle}
        description={
          activeTab === 'top3'
            ? 'Tentukan prioritas utama dan kuadran fokusmu.'
            : 'Atur detail kebiasaan untuk menu harianmu.'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            placeholder="Judul tugas atau kebiasaan..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="grid grid-cols-2 gap-2">
            {(['Q1', 'Q2', 'Q3', 'Q4'] as QuadrantId[]).map((q) => {
              const meta = QUADRANT_META[q];
              return (
                <button
                  type="button"
                  key={q}
                  onClick={() => setQuadrant(q)}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-medium transition-colors ${
                    quadrant === q
                      ? `${meta.border} ${meta.softBg} ${meta.text}`
                      : 'border-slate-200 text-slate-500 dark:border-slate-700'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.bg}`} />
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className={`grid grid-cols-1 gap-2 ${activeTab === 'top3' ? 'sm:grid-cols-2' : ''}`}>
            {activeTab === 'top3' && (
              <input
                type="text"
                placeholder="Tag proyek (opsional)"
                value={projectTag}
                onChange={(e) => setProjectTag(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            )}
            <input
              type="number"
              min={5}
              max={180}
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              placeholder="Durasi timer (menit)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Catatan konteks (opsional)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={closeFormPopUp}
              className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {editingItem ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingItem ? 'Simpan Perubahan' : 'Simpan Item'}
            </button>
          </div>
        </form>
      </PopUp>

      {/* PopUp Konfirmasi Hapus */}
      <PopUp
        isOpen={deletingItem !== null}
        onClose={() => setDeletingId(null)}
        title={`Hapus ${activeTab === 'top3' ? 'Prioritas' : 'Kebiasaan'}?`}
        description="Tindakan ini akan menghapus item dari daftar kustomisasi kamu."
        maxWidthClassName="max-w-sm"
      >
        {deletingItem && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-red-200/80 bg-red-50/80 p-3.5 dark:border-red-900/50 dark:bg-red-950/30">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {deletingItem.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {QUADRANT_META[deletingItem.quadrant].label} • {deletingItem.durationMinutes} menit
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                <Trash2 className="h-4 w-4" />
                Ya, Hapus
              </button>
            </div>
          </div>
        )}
      </PopUp>
    </div>
  );
}
'use client';

import { Calendar, CalendarCheck2, CheckCircle2, Sparkles } from 'lucide-react';
import { useFocusFlow } from '@/context/FocusFlowContext';
import { DailyLogEntry, QUADRANT_META, QuadrantId } from '@/types/focusflow';

export default function HistoryPage() {
  const { data, isLoaded } = useFocusFlow();

  if (!isLoaded) return null;

  // Hitung total distribusi kuadran dari seluruh riwayat
  const quadrantTotals: Record<QuadrantId, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
  let totalCompletedAllTime = 0;

  data.history.forEach((day) => {
    day.completedItems.forEach((item) => {
      quadrantTotals[item.quadrant] += 1;
      totalCompletedAllTime += 1;
    });
  });

  const formatDateLabel = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dateObj);
  };

  const formatMonthLabel = (monthKey: string) => {
    const [year, month] = monthKey.split('-').map(Number);
    const dateObj = new Date(year, month - 1, 1);
    return new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
    }).format(dateObj);
  };

  const monthGroups = data.history.reduce<
    { monthKey: string; label: string; totalItems: number; entries: DailyLogEntry[] }[]
  >((acc, entry) => {
    const monthKey = entry.date.slice(0, 7);
    const existing = acc.find((group) => group.monthKey === monthKey);
    if (existing) {
      existing.entries.push(entry);
      existing.totalItems += entry.completedItems.length;
    } else {
      acc.push({
        monthKey,
        label: formatMonthLabel(monthKey),
        totalItems: entry.completedItems.length,
        entries: [entry],
      });
    }
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">History</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Catatan pencapaian harianmu yang tersimpan rapi per bulan.
        </p>
      </header>

      {/* Ringkasan Distribusi Kuadran */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Tugas & Kebiasaan Selesai
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            {totalCompletedAllTime} Selesai
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(['Q1', 'Q2', 'Q3', 'Q4'] as QuadrantId[]).map((qId) => {
            const meta = QUADRANT_META[qId];
            return (
              <div
                key={qId}
                className={`rounded-xl border border-slate-100 p-3 dark:border-slate-800 ${meta.softBg}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${meta.bg}`} />
                  <span className={`text-[11px] font-semibold ${meta.text}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                  {quadrantTotals[qId]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daftar Riwayat Per Bulan & Tanggal */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Log Harian ({data.history.length} Hari Tercatat)
        </h2>

        {data.history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <CalendarCheck2 className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              Belum ada catatan tersimpan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Centang satu prioritas atau kebiasaan di halaman To Do List untuk mulai merekam jejakmu.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {monthGroups.map((group) => (
              <div
                key={group.monthKey}
                className="space-y-3 rounded-3xl border border-slate-200/80 bg-slate-100/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/40 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300">
                      <Calendar className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                      {group.label}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300">
                    {group.entries.length} Hari • {group.totalItems} Selesai
                  </span>
                </div>

                <div className="space-y-3">
                  {group.entries.map((entry) => (
                    <div
                      key={entry.date}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                        <h4 className="text-sm font-semibold">{formatDateLabel(entry.date)}</h4>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {entry.completedItems.length} Selesai
                        </span>
                      </div>

                      <ul className="mt-3 space-y-2.5">
                        {entry.completedItems.map((item) => {
                          const meta = QUADRANT_META[item.quadrant];
                          return (
                            <li
                              key={`${entry.date}-${item.id}`}
                              className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50"
                            >
                              <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${meta.text}`} />
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-slate-800 dark:text-slate-100">
                                  {item.title}
                                </p>
                                {item.completionNote && (
                                  <p className="mt-1 whitespace-pre-line text-slate-500 dark:text-slate-400">
                                    {item.completionNote}
                                  </p>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
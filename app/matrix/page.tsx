"use client";

import { useFocusFlow } from "@/context/FocusFlowContext";
import { QUADRANT_META, QuadrantId } from "@/types/focusflow";

const QUADRANTS: QuadrantId[] = ["Q1", "Q2", "Q3", "Q4"];

export default function MatrixPage() {
  const { data, isLoaded } = useFocusFlow();

  if (!isLoaded) return null;

  const allActiveTasks = [
    ...data.top3.map((t) => ({ ...t, source: "Top 3" })),
    ...data.habits
      .filter((h) => h.selectedToday !== false)
      .map((h) => ({ ...h, source: "Habit" })),
  ];

  const todayFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {todayFormatted}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Eisenhower Matrix</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Evaluasi keseimbangan energi antara tugas mendesak, deep work, dan
          istirahat.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {QUADRANTS.map((qId) => {
          const meta = QUADRANT_META[qId];
          const items = allActiveTasks.filter((item) => item.quadrant === qId);

          return (
            <div
              key={qId}
              className={`rounded-2xl border-t-4 ${meta.border} border p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${meta.text}`}
                  >
                    {meta.shortLabel} • {meta.label}
                  </span>
                  <p className="text-[11px] text-slate-400">{meta.subtitle}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.softBg} ${meta.text}`}
                >
                  {items.length}
                </span>
              </div>

              <ul className="mt-4 space-y-2">
                {items.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400 dark:border-slate-800">
                    Kosong hari ini
                  </li>
                ) : (
                  items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60"
                    >
                      <span
                        className={
                          item.completed
                            ? "line-through text-slate-400"
                            : "font-medium"
                        }
                      >
                        {item.title}
                      </span>
                      <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-900">
                        {item.source}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

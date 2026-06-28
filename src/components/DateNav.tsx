"use client";

import { formatRecapDate, shiftDate, todayMlbDate } from "@/lib/date";

export function DateNav({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const isToday = date === todayMlbDate();

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => onChange(shiftDate(date, -1))}
        className="rounded-full border border-surface-border px-2.5 py-1 text-sm text-white/70 hover:bg-white/5"
        aria-label="Previous day"
      >
        ‹
      </button>
      <span className="text-sm font-medium min-w-[200px] text-center">{formatRecapDate(date)}</span>
      <button
        onClick={() => onChange(shiftDate(date, 1))}
        className="rounded-full border border-surface-border px-2.5 py-1 text-sm text-white/70 hover:bg-white/5"
        aria-label="Next day"
      >
        ›
      </button>
      {!isToday && (
        <button
          onClick={() => onChange(todayMlbDate())}
          className="rounded-full border border-surface-border px-3 py-1 text-xs font-medium text-white/70 hover:bg-white/5"
        >
          Today
        </button>
      )}
    </div>
  );
}

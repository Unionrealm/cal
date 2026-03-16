import { useMemo } from 'react';
import { parseISO, format, isAfter, isBefore, addDays, isToday } from '../utils/dateHelpers';

export default function SidePanel({ events, onEventClick }) {
  const upcoming = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const limit = addDays(today, 30);
    return events
      .filter((event) => {
        const end = parseISO(event.endDate);
        const start = parseISO(event.startDate);
        return (
          (isAfter(end, today) || end.toDateString() === today.toDateString()) &&
          isBefore(start, limit)
        );
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [events]);

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 py-5 border-b border-zinc-100">
        <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-widest">Upcoming</h2>
        <p className="text-xs text-zinc-400 mt-0.5 font-medium">Next 30 days</p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-zinc-500">Nothing coming up</p>
            <p className="text-xs text-zinc-300 mt-1">Add events to see them here</p>
          </div>
        ) : (
          <div className="space-y-1">
            {upcoming.map((event) => {
              const start = parseISO(event.startDate);
              const isMulti = event.startDate !== event.endDate;
              const startingToday = isToday(start);

              return (
                <button
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className="w-full text-left flex items-start gap-3 px-3 py-3 rounded-xl hover:bg-zinc-50 transition-colors group"
                >
                  {/* Color dot + date column */}
                  <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: event.color || '#6366f1' }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-zinc-900 truncate group-hover:text-primary transition-colors">
                        {event.title}
                      </p>
                      {startingToday && (
                        <span className="text-[10px] font-bold bg-zinc-900 text-white px-1.5 py-0.5 rounded-full shrink-0">
                          Today
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 font-medium">
                      {isMulti
                        ? `${format(start, 'MMM d')} — ${format(parseISO(event.endDate), 'MMM d')}`
                        : format(start, 'EEE, MMM d')}
                    </p>
                    {event.who?.length > 0 && (
                      <div className="flex gap-1 mt-1.5">
                        {event.who.map((name) => (
                          <span key={name} className="text-[10px] font-semibold text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded-full">
                            {name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

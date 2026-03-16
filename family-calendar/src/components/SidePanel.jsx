import { useMemo } from 'react';
import { parseISO, format, isAfter, isBefore, addDays } from '../utils/dateHelpers';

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
    <div className="h-full flex flex-col bg-navy-900 border-l border-navy-800">
      <div className="px-5 py-5 border-b border-navy-800">
        <h2 className="text-sm font-semibold text-white">Upcoming</h2>
        <p className="text-xs text-navy-500 mt-0.5">Next 30 days</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-12 h-12 rounded-full bg-navy-800 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-navy-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
            </div>
            <p className="text-sm text-navy-400 font-medium">No upcoming events</p>
            <p className="text-xs text-navy-600 mt-1">Click a date to add one</p>
          </div>
        ) : (
          <div className="space-y-1">
            {upcoming.map((event) => {
              const start = parseISO(event.startDate);
              const isMulti = event.startDate !== event.endDate;

              return (
                <button
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className="w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-navy-800 transition-colors group"
                >
                  <div
                    className="w-1 h-8 rounded-full shrink-0 mt-0.5"
                    style={{ backgroundColor: event.color || '#6366F1' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-navy-100 truncate group-hover:text-white transition-colors">
                      {event.title}
                    </p>
                    <p className="text-xs text-navy-500 mt-0.5">
                      {isMulti
                        ? `${format(start, 'MMM d')} — ${format(parseISO(event.endDate), 'MMM d')}`
                        : format(start, 'MMM d')}
                      {event.time && ` · ${event.time}`}
                    </p>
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

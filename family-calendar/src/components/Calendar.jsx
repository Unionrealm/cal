import { useMemo } from 'react';
import {
  format,
  getCalendarDays,
  getEventsForDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from '../utils/dateHelpers';
import CalendarCell from './CalendarCell';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar({
  currentMonth,
  onMonthChange,
  events,
  onDayClick,
  onEventClick,
  onDeleteEvent,
}) {
  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const weeks = useMemo(() => {
    const result = [];
    for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7));
    return result;
  }, [days]);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
      {/* Month header */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-zinc-100">
        <button
          onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-zinc-100 active:bg-zinc-200 transition-colors text-zinc-400 hover:text-zinc-900"
          aria-label="Previous month"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-center">
          <h2 className="text-base font-bold text-zinc-900 tracking-tight">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
        </div>

        <button
          onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-zinc-100 active:bg-zinc-200 transition-colors text-zinc-400 hover:text-zinc-900"
          aria-label="Next month"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 bg-zinc-50 border-b border-zinc-100">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center py-2.5 text-[10px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-widest"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-px bg-zinc-100">
        {days.map((day) => {
          const dayEvents = getEventsForDay(events, day);
          const weekStart = startOfWeek(day, { weekStartsOn: 0 });
          const weekEnd = endOfWeek(day, { weekStartsOn: 0 });
          return (
            <CalendarCell
              key={day.toISOString()}
              day={day}
              currentMonth={currentMonth}
              events={dayEvents}
              weekStart={weekStart}
              weekEnd={weekEnd}
              onDayClick={onDayClick}
              onEventClick={onEventClick}
              onDeleteEvent={onDeleteEvent}
            />
          );
        })}
      </div>
    </div>
  );
}

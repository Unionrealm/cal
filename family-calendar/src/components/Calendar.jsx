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
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [days]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-2 sm:px-4 py-4 sm:py-6">
        <button
          onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-navy-800 active:bg-navy-700 transition-colors text-navy-400 hover:text-white"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {format(currentMonth, 'MMMM')}
          </h1>
          <p className="text-xs sm:text-sm text-navy-400 font-medium">
            {format(currentMonth, 'yyyy')}
          </p>
        </div>

        <button
          onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-navy-800 active:bg-navy-700 transition-colors text-navy-400 hover:text-white"
          aria-label="Next month"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-navy-800">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center py-2 text-[11px] sm:text-xs font-semibold text-navy-500 uppercase tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid grid-rows-[repeat(auto-fill,1fr)] border-l border-t border-navy-800">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((day) => {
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
        ))}
      </div>
    </div>
  );
}

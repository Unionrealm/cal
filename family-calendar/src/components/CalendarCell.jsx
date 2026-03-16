import { memo, useMemo } from 'react';
import { isSameMonth, isToday, parseISO, isWithinInterval, isSameDay } from '../utils/dateHelpers';

const CalendarCell = memo(function CalendarCell({
  day,
  currentMonth,
  events,
  weekStart,
  weekEnd,
  onDayClick,
  onEventClick,
  onDeleteEvent,
}) {
  const inMonth = isSameMonth(day, currentMonth);
  const today = isToday(day);
  const dayNum = day.getDate();

  // Pick dominant event (multi-day first, then earliest start)
  const dominantEvent = useMemo(() => {
    if (events.length === 0) return null;
    const sorted = [...events].sort((a, b) => {
      const aMulti = a.startDate !== a.endDate;
      const bMulti = b.startDate !== b.endDate;
      if (aMulti && !bMulti) return -1;
      if (!aMulti && bMulti) return 1;
      return a.startDate.localeCompare(b.startDate);
    });
    return sorted[0];
  }, [events]);

  const extraCount = events.length > 1 ? events.length - 1 : 0;

  // Compute cell background
  const cellBg = dominantEvent
    ? dominantEvent.color || '#6366f1'
    : null;

  // Text on colored bg should be white; on plain bg use dark
  const hasColor = !!cellBg;

  return (
    <div
      onClick={() => onDayClick(day)}
      className={`
        calendar-cell relative flex flex-col p-1 sm:p-1.5 cursor-pointer
        transition-all duration-150 group
        ${!hasColor && inMonth ? 'bg-white hover:bg-zinc-50' : ''}
        ${!hasColor && !inMonth ? 'bg-zinc-50 hover:bg-zinc-100' : ''}
        ${!inMonth ? 'opacity-50' : ''}
      `}
      style={cellBg ? { backgroundColor: cellBg } : undefined}
    >
      {/* Hover darkening overlay */}
      {hasColor && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-150 pointer-events-none" />
      )}

      {/* Day number */}
      <div className="flex items-center justify-center sm:justify-start mb-0.5 relative z-10">
        <span
          className={`
            text-xs sm:text-sm w-7 h-7 flex items-center justify-center rounded-full font-bold transition-all
            ${today && !hasColor ? 'bg-zinc-900 text-white shadow-sm' : ''}
            ${today && hasColor ? 'bg-white/30 text-white ring-1 ring-white/60' : ''}
            ${!today && hasColor ? 'text-white' : ''}
            ${!today && !hasColor && inMonth ? 'text-zinc-800' : ''}
            ${!today && !hasColor && !inMonth ? 'text-zinc-300' : ''}
          `}
        >
          {dayNum}
        </span>
      </div>

      {/* Event label + overflow */}
      {dominantEvent && (
        <div className="relative z-10 flex flex-col gap-0.5 flex-1 min-w-0 overflow-hidden">
          <button
            onClick={(e) => { e.stopPropagation(); onEventClick(dominantEvent); }}
            className="text-left w-full"
          >
            <p className="text-[10px] sm:text-[11px] font-semibold text-white leading-tight truncate">
              {dominantEvent.title}
            </p>
          </button>
          {extraCount > 0 && (
            <span className="text-[10px] font-semibold text-white/70 leading-tight">
              +{extraCount} more
            </span>
          )}
        </div>
      )}

      {/* Delete button on hover */}
      {dominantEvent && (
        <button
          onClick={(e) => { e.stopPropagation(); onDeleteEvent(dominantEvent.id); }}
          className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/20 hover:bg-black/40 text-white text-[10px] items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex z-20"
        >
          ×
        </button>
      )}
    </div>
  );
});

export default CalendarCell;

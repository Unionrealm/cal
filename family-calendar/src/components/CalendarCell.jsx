import { memo, useMemo } from 'react';
import { isSameMonth, isToday, isSameDay, parseISO, isBefore, isAfter } from '../utils/dateHelpers';
import EventChip from './EventChip';

const MAX_VISIBLE = 2;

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

  const { chips, hiddenCount } = useMemo(() => {
    const result = [];
    const sorted = [...events].sort((a, b) => {
      const aMulti = a.startDate !== a.endDate;
      const bMulti = b.startDate !== b.endDate;
      if (aMulti && !bMulti) return -1;
      if (!aMulti && bMulti) return 1;
      return a.startDate.localeCompare(b.startDate);
    });

    for (const event of sorted) {
      const start = parseISO(event.startDate);
      const end = parseISO(event.endDate);
      const isMulti = event.startDate !== event.endDate;
      const visibleStart = isBefore(start, weekStart) ? weekStart : start;
      const visibleEnd = isAfter(end, weekEnd) ? weekEnd : end;
      const isStartCell = isSameDay(day, visibleStart);
      const isEndCell = isSameDay(day, visibleEnd);

      if (isMulti) {
        if (isStartCell) {
          const dayIndex = Math.round((day - weekStart) / 86400000);
          const endIndex = Math.round((visibleEnd - weekStart) / 86400000);
          const span = endIndex - dayIndex + 1;
          result.push({
            event,
            isStart: isSameDay(day, start),
            isEnd: isSameDay(day, visibleEnd) && isSameDay(visibleEnd, end),
            span,
            isMulti: true,
          });
        }
      } else {
        result.push({ event, isStart: true, isEnd: true, span: 1, isMulti: false });
      }
    }

    return {
      chips: result.slice(0, MAX_VISIBLE),
      hiddenCount: Math.max(0, result.length - MAX_VISIBLE),
    };
  }, [events, day, weekStart, weekEnd]);

  return (
    <div
      onClick={() => onDayClick(day)}
      className={`
        calendar-cell relative flex flex-col p-1 sm:p-1.5 cursor-pointer
        transition-colors duration-100
        ${inMonth ? 'bg-white hover:bg-zinc-50' : 'bg-zinc-50 hover:bg-zinc-100'}
        ${today ? 'bg-indigo-50! hover:bg-indigo-100/70!' : ''}
      `}
    >
      {/* Day number */}
      <div className="flex items-center justify-center sm:justify-start mb-0.5">
        <span
          className={`
            text-xs sm:text-sm w-7 h-7 flex items-center justify-center rounded-full font-semibold transition-all
            ${today ? 'bg-zinc-900 text-white shadow-sm' : ''}
            ${!today && inMonth ? 'text-zinc-800 hover:bg-zinc-100' : ''}
            ${!today && !inMonth ? 'text-zinc-300' : ''}
          `}
        >
          {dayNum}
        </span>
      </div>

      {/* Event chips */}
      <div className="flex flex-col gap-0.5 overflow-hidden flex-1 min-w-0">
        {chips.map(({ event, isStart, isEnd, span, isMulti }) => (
          <div
            key={event.id}
            className="relative"
            style={
              isMulti && span > 1
                ? { width: `calc(${span * 100}% + ${(span - 1) * 1}px)`, zIndex: 10 }
                : {}
            }
          >
            <EventChip
              event={event}
              isStart={isStart}
              isEnd={isEnd}
              onClick={onEventClick}
              onDelete={onDeleteEvent}
            />
          </div>
        ))}
        {hiddenCount > 0 && (
          <span className="text-[10px] font-semibold text-zinc-400 pl-1 leading-4">
            +{hiddenCount} more
          </span>
        )}
      </div>

      {/* Mobile dot indicators */}
      {events.length > 0 && chips.length === 0 && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5 sm:hidden">
          {events.slice(0, 3).map((ev) => (
            <div
              key={ev.id}
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: ev.color || '#6366f1' }}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default CalendarCell;

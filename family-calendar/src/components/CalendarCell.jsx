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

  // Process events for this cell: determine which are multi-day spanning and which are single
  const { chips, hiddenCount } = useMemo(() => {
    const result = [];

    // Sort events: multi-day first (by start date), then single-day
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
        // Multi-day: only render chip on the start cell of this week's visible portion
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
        // Non-start cells for multi-day: reserve space but don't render
        // We skip them in rendering
      } else {
        result.push({
          event,
          isStart: true,
          isEnd: true,
          span: 1,
          isMulti: false,
        });
      }
    }

    const visible = result.slice(0, MAX_VISIBLE);
    const hidden = result.length - MAX_VISIBLE;
    return { chips: visible, hiddenCount: hidden > 0 ? hidden : 0 };
  }, [events, day, weekStart, weekEnd]);

  return (
    <div
      onClick={() => onDayClick(day)}
      className={`
        calendar-cell relative flex flex-col p-0.5 sm:p-1 border-r border-b cursor-pointer
        transition-colors duration-100
        ${inMonth ? 'border-navy-800' : 'border-navy-800/50'}
        ${inMonth ? 'hover:bg-navy-800/60' : 'hover:bg-navy-800/30'}
        ${!inMonth ? 'opacity-40' : ''}
      `}
    >
      <div className="flex items-center justify-center sm:justify-start mb-0.5">
        <span
          className={`
            text-xs sm:text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full
            transition-colors duration-150
            ${today ? 'bg-primary text-white' : ''}
            ${!today && inMonth ? 'text-navy-200' : ''}
            ${!today && !inMonth ? 'text-navy-600' : ''}
          `}
        >
          {dayNum}
        </span>
      </div>

      <div className="flex flex-col gap-0.5 overflow-hidden flex-1 min-w-0">
        {chips.map(({ event, isStart, isEnd, span, isMulti }) => (
          <div
            key={event.id}
            className="relative"
            style={
              isMulti && span > 1
                ? {
                    width: `calc(${span * 100}% + ${(span - 1) * 1}px)`,
                    zIndex: 10,
                  }
                : {}
            }
          >
            <EventChip
              event={event}
              isStart={isStart}
              isEnd={isEnd}
              onClick={onEventClick}
              onDelete={onDeleteEvent}
              compact={true}
            />
          </div>
        ))}
        {hiddenCount > 0 && (
          <span className="text-[10px] text-navy-400 font-medium pl-1 hover:text-navy-200 transition-colors">
            +{hiddenCount} more
          </span>
        )}
      </div>

      {/* Dot indicator for events on mobile when chips are not visible */}
      {events.length > 0 && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5 sm:hidden">
          {events.slice(0, 3).map((ev) => (
            <div
              key={ev.id}
              className="w-1 h-1 rounded-full"
              style={{ backgroundColor: ev.color || '#6366F1' }}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default CalendarCell;

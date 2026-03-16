import { useState, useMemo, useCallback } from 'react';
import {
  format,
  getCalendarDays,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isWithinInterval,
  isBefore,
  parseISO,
  formatDuration,
} from '../utils/dateHelpers';

export default function DateRangePicker({ startDate, endDate, onRangeChange }) {
  const [viewMonth, setViewMonth] = useState(() => {
    return startDate ? parseISO(startDate) : new Date();
  });
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoverDate, setHoverDate] = useState(null);

  const days = useMemo(() => getCalendarDays(viewMonth), [viewMonth]);
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const parsedStart = startDate ? parseISO(startDate) : null;
  const parsedEnd = endDate ? parseISO(endDate) : null;

  const isInRange = useCallback(
    (day) => {
      if (!parsedStart) return false;
      const end = selectingEnd && hoverDate ? hoverDate : parsedEnd;
      if (!end) return false;

      const rangeStart = isBefore(parsedStart, end) ? parsedStart : end;
      const rangeEnd = isBefore(parsedStart, end) ? end : parsedStart;

      return (
        isWithinInterval(day, { start: rangeStart, end: rangeEnd }) ||
        isSameDay(day, rangeStart) ||
        isSameDay(day, rangeEnd)
      );
    },
    [parsedStart, parsedEnd, selectingEnd, hoverDate]
  );

  const handleDayClick = (day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    if (!parsedStart || (parsedStart && parsedEnd && !selectingEnd)) {
      // Start new selection
      onRangeChange(dateStr, dateStr);
      setSelectingEnd(true);
    } else {
      // Set end date
      if (isBefore(day, parsedStart)) {
        onRangeChange(dateStr, format(parsedStart, 'yyyy-MM-dd'));
      } else {
        onRangeChange(format(parsedStart, 'yyyy-MM-dd'), dateStr);
      }
      setSelectingEnd(false);
      setHoverDate(null);
    }
  };

  const handleMouseEnter = (day) => {
    if (selectingEnd) {
      setHoverDate(day);
    }
  };

  return (
    <div className="select-none">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setViewMonth((m) => subMonths(m, 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-navy-700 transition-colors text-navy-400 hover:text-navy-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm font-semibold text-navy-200">
          {format(viewMonth, 'MMMM yyyy')}
        </span>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-navy-700 transition-colors text-navy-400 hover:text-navy-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {weekDays.map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-navy-500 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isStart = parsedStart && isSameDay(day, parsedStart);
          const isEnd = parsedEnd && isSameDay(day, parsedEnd);
          const inRange = isInRange(day);
          const today = isToday(day);

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => handleDayClick(day)}
              onMouseEnter={() => handleMouseEnter(day)}
              onTouchStart={() => handleMouseEnter(day)}
              className={`
                h-9 flex items-center justify-center text-xs font-medium
                transition-all duration-100 relative
                ${!inMonth ? 'text-navy-600' : 'text-navy-300'}
                ${inRange && !isStart && !isEnd ? 'bg-primary/15' : ''}
                ${isStart || isEnd ? 'bg-primary text-white rounded-full z-10' : ''}
                ${!isStart && !isEnd && !inRange ? 'hover:bg-navy-700 rounded-full' : ''}
                ${today && !isStart && !isEnd ? 'ring-1 ring-primary/50 rounded-full' : ''}
              `}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>

      {/* Duration label */}
      {startDate && endDate && (
        <div className="mt-2 text-center">
          <span className="text-xs text-navy-400 font-medium">
            {formatDuration(startDate, endDate)}
          </span>
        </div>
      )}
    </div>
  );
}

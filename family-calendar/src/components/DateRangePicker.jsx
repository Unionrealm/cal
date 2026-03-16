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
  const [viewMonth, setViewMonth] = useState(() => startDate ? parseISO(startDate) : new Date());
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoverDate, setHoverDate] = useState(null);

  const days = useMemo(() => getCalendarDays(viewMonth), [viewMonth]);
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const parsedStart = startDate ? parseISO(startDate) : null;
  const parsedEnd = endDate ? parseISO(endDate) : null;

  const isInRange = useCallback((day) => {
    if (!parsedStart) return false;
    const end = selectingEnd && hoverDate ? hoverDate : parsedEnd;
    if (!end) return false;
    const rangeStart = isBefore(parsedStart, end) ? parsedStart : end;
    const rangeEnd = isBefore(parsedStart, end) ? end : parsedStart;
    return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
  }, [parsedStart, parsedEnd, selectingEnd, hoverDate]);

  const handleDayClick = (day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    if (!parsedStart || (parsedStart && parsedEnd && !selectingEnd)) {
      onRangeChange(dateStr, dateStr);
      setSelectingEnd(true);
    } else {
      if (isBefore(day, parsedStart)) {
        onRangeChange(dateStr, format(parsedStart, 'yyyy-MM-dd'));
      } else {
        onRangeChange(format(parsedStart, 'yyyy-MM-dd'), dateStr);
      }
      setSelectingEnd(false);
      setHoverDate(null);
    }
  };

  return (
    <div className="select-none">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setViewMonth((m) => subMonths(m, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-zinc-200 transition-colors text-zinc-400 hover:text-zinc-900"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
          {format(viewMonth, 'MMMM yyyy')}
        </span>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-zinc-200 transition-colors text-zinc-400 hover:text-zinc-900"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {weekDays.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold text-zinc-400 uppercase tracking-wider py-1">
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
              onMouseEnter={() => selectingEnd && setHoverDate(day)}
              onTouchStart={() => selectingEnd && setHoverDate(day)}
              className={`
                h-9 flex items-center justify-center text-xs font-semibold
                transition-all duration-75 relative z-0
                ${!inMonth ? 'text-zinc-300' : 'text-zinc-700'}
                ${inRange && !isStart && !isEnd ? 'bg-indigo-50 text-zinc-900 z-0' : ''}
                ${isStart || isEnd ? 'bg-zinc-900 text-white rounded-full z-10' : ''}
                ${!isStart && !isEnd && !inRange ? 'hover:bg-zinc-100 rounded-full' : ''}
                ${today && !isStart && !isEnd ? 'ring-2 ring-inset ring-zinc-300 rounded-full' : ''}
              `}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>

      {/* Duration / selection hint */}
      <div className="mt-3 flex items-center justify-between">
        <p className="text-[11px] text-zinc-400 font-medium">
          {selectingEnd ? '↗ Tap an end date' : 'Tap to select start'}
        </p>
        {startDate && endDate && (
          <span className="text-[11px] font-bold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-full">
            {formatDuration(startDate, endDate)}
          </span>
        )}
      </div>
    </div>
  );
}

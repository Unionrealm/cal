import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isWithinInterval,
  parseISO,
  differenceInCalendarDays,
  addDays,
  isBefore,
  isAfter,
} from 'date-fns';

export {
  format,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  parseISO,
  differenceInCalendarDays,
  addDays,
  isBefore,
  isAfter,
  isWithinInterval,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
};

export function getCalendarDays(date) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: calStart, end: calEnd });
}

export function getEventsForDay(events, day) {
  return events.filter((event) => {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate);
    return isWithinInterval(day, { start, end }) || isSameDay(day, start) || isSameDay(day, end);
  });
}

export function isMultiDay(event) {
  return event.startDate !== event.endDate;
}

export function getEventSpanInfo(event, day, weekStart, weekEnd) {
  const start = parseISO(event.startDate);
  const end = parseISO(event.endDate);

  const visibleStart = isBefore(start, weekStart) ? weekStart : start;
  const visibleEnd = isAfter(end, weekEnd) ? weekEnd : end;

  const isStart = isSameDay(day, visibleStart);
  const isEnd = isSameDay(day, visibleEnd);
  const span = differenceInCalendarDays(visibleEnd, visibleStart) + 1;
  const dayIndex = differenceInCalendarDays(day, weekStart);

  return { isStart, isEnd, span, dayIndex, visibleStart, visibleEnd };
}

export const EVENT_COLORS = [
  { name: 'Primary', value: '#6366F1' },
  { name: 'Coral', value: '#FB923C' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Rose', value: '#BE123C' },
  { name: 'Fuchsia', value: '#D946EF' },
];

export const FAMILY_MEMBERS = ['Mom', 'Dad', 'Son'];

export function formatDuration(startDate, endDate) {
  if (startDate === endDate) return '1 day';
  const days = differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1;
  return `${days} days`;
}

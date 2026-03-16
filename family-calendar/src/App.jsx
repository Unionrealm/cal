import { useState, useCallback, useMemo } from 'react';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  isBefore,
  isAfter,
} from './utils/dateHelpers';
import Calendar from './components/Calendar';
import SidePanel from './components/SidePanel';
import EventModal from './components/EventModal';
import { useEvents } from './hooks/useEvents';

function Logo() {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="38" height="38" rx="11" fill="#09090b" />
      {/* Top-left: bright */}
      <rect x="7" y="7" width="11" height="11" rx="3.5" fill="#6366f1" />
      {/* Top-right: faded */}
      <rect x="20" y="7" width="11" height="11" rx="3.5" fill="#6366f1" fillOpacity="0.3" />
      {/* Bottom-left: medium */}
      <rect x="7" y="20" width="11" height="11" rx="3.5" fill="#6366f1" fillOpacity="0.55" />
      {/* Bottom-right: medium-bright */}
      <rect x="20" y="20" width="11" height="11" rx="3.5" fill="#6366f1" fillOpacity="0.8" />
      {/* Center dot accent */}
      <circle cx="19" cy="19" r="2" fill="white" fillOpacity="0.15" />
    </svg>
  );
}

export default function App() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewEvent, setViewEvent] = useState(null);
  const { events, addEvent, deleteEvent } = useEvents();

  const monthEvents = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    return events
      .filter((event) => {
        const start = parseISO(event.startDate);
        const end = parseISO(event.endDate);
        return (
          isWithinInterval(start, { start: monthStart, end: monthEnd }) ||
          isWithinInterval(end, { start: monthStart, end: monthEnd }) ||
          (isBefore(start, monthStart) && isAfter(end, monthEnd))
        );
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [events, currentMonth]);

  const handleDayClick = useCallback((day) => {
    setViewEvent(null);
    setSelectedDate(day);
    setModalOpen(true);
  }, []);

  const handleEventClick = useCallback((event) => {
    setSelectedDate(null);
    setViewEvent(event);
    setModalOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setModalOpen(false);
    setViewEvent(null);
    setSelectedDate(null);
  }, []);

  const handleSave = useCallback((eventData) => {
    addEvent(eventData);
  }, [addEvent]);

  return (
    <div className="min-h-screen bg-zinc-100">
      {/* Sticky header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-zinc-200 px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <span className="text-sm font-bold text-zinc-900 tracking-tight">Family</span>
            <span className="text-sm font-bold text-primary tracking-tight"> Cal</span>
          </div>
        </div>
        <button
          onClick={() => setCurrentMonth(new Date())}
          className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-400 px-3.5 py-1.5 rounded-full transition-all duration-150"
        >
          Today
        </button>
      </header>

      <div className="flex">
        {/* Main scrollable content */}
        <main className="flex-1 min-w-0">
          {/* Calendar card */}
          <div className="p-3 sm:p-5 sm:pb-2">
            <Calendar
              currentMonth={currentMonth}
              onMonthChange={setCurrentMonth}
              events={events}
              onDayClick={handleDayClick}
              onEventClick={handleEventClick}
              onDeleteEvent={deleteEvent}
            />
          </div>

          {/* Monthly events section — visible on scroll */}
          <div className="px-3 sm:px-5 pb-28">
            <div className="flex items-center justify-between mb-3 mt-1">
              <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-widest">
                {format(currentMonth, 'MMMM')}
              </h2>
              <span className="text-xs font-medium text-zinc-400 bg-zinc-200 px-2.5 py-1 rounded-full">
                {monthEvents.length} {monthEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            {monthEvents.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-zinc-200 py-14 text-center">
                <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-zinc-400">No events this month</p>
                <p className="text-xs text-zinc-300 mt-1">Tap any date to add one</p>
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {monthEvents.map((event) => {
                  const start = parseISO(event.startDate);
                  const isMulti = event.startDate !== event.endDate;
                  return (
                    <button
                      key={event.id}
                      onClick={() => handleEventClick(event)}
                      className="text-left bg-white rounded-2xl border border-zinc-100 p-4 flex gap-3 hover:border-zinc-300 hover:shadow-md transition-all duration-200 group active:scale-[0.985]"
                    >
                      {/* Color bar */}
                      <div
                        className="w-1 rounded-full shrink-0 my-0.5"
                        style={{ backgroundColor: event.color || '#6366f1' }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-zinc-900 text-sm truncate group-hover:text-primary transition-colors">
                          {event.title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                          {isMulti
                            ? `${format(start, 'MMM d')} — ${format(parseISO(event.endDate), 'MMM d')}`
                            : format(start, 'EEE, MMM d')}
                        </p>
                        {event.who?.length > 0 && (
                          <div className="flex items-center gap-1 mt-2 flex-wrap">
                            {event.who.map((name) => (
                              <span
                                key={name}
                                className="text-[10px] font-semibold bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        )}
                        {event.note && (
                          <p className="text-xs text-zinc-400 mt-1.5 line-clamp-1 italic">{event.note}</p>
                        )}
                      </div>
                      {/* Arrow */}
                      <svg className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500 shrink-0 self-center transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-72 xl:w-80 border-l border-zinc-200 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto bg-white">
          <SidePanel events={events} onEventClick={handleEventClick} />
        </aside>
      </div>

      {/* FAB — mobile/tablet */}
      <button
        onClick={() => {
          setViewEvent(null);
          setSelectedDate(new Date());
          setModalOpen(true);
        }}
        className="lg:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-zinc-900 hover:bg-zinc-800 active:scale-95 shadow-xl shadow-zinc-900/20 flex items-center justify-center transition-all duration-150"
        aria-label="Add event"
      >
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>

      {/* Desktop add button */}
      <button
        onClick={() => {
          setViewEvent(null);
          setSelectedDate(new Date());
          setModalOpen(true);
        }}
        className="hidden lg:flex fixed bottom-8 right-[calc(theme(spacing.72)+24px)] xl:right-[calc(theme(spacing.80)+24px)] z-30 items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold px-5 py-3 rounded-full shadow-xl shadow-zinc-900/20 transition-all duration-150 active:scale-95"
        aria-label="Add event"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        New Event
      </button>

      <EventModal
        isOpen={modalOpen}
        onClose={handleClose}
        onSave={handleSave}
        selectedDate={selectedDate}
        viewEvent={viewEvent}
        onDelete={deleteEvent}
      />
    </div>
  );
}

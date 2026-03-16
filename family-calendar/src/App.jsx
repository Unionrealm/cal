import { useState, useCallback } from 'react';
import Calendar from './components/Calendar';
import SidePanel from './components/SidePanel';
import EventModal from './components/EventModal';
import { useEvents } from './hooks/useEvents';

export default function App() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewEvent, setViewEvent] = useState(null);
  const { events, addEvent, deleteEvent } = useEvents();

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

  const handleSave = useCallback(
    (eventData) => {
      addEvent(eventData);
    },
    [addEvent]
  );

  return (
    <div className="h-dvh flex flex-col sm:flex-row overflow-hidden">
      {/* Main calendar area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* App bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-navy-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-white tracking-tight">Family Calendar</span>
          </div>
          <button
            onClick={() => {
              setCurrentMonth(new Date());
            }}
            className="hidden sm:block text-xs font-medium text-navy-400 hover:text-white bg-navy-800 hover:bg-navy-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            Today
          </button>
        </div>

        {/* Calendar */}
        <div className="flex-1 overflow-hidden">
          <Calendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            events={events}
            onDayClick={handleDayClick}
            onEventClick={handleEventClick}
            onDeleteEvent={deleteEvent}
          />
        </div>
      </div>

      {/* Side panel — desktop only */}
      <div className="hidden lg:block w-72 xl:w-80">
        <SidePanel events={events} onEventClick={handleEventClick} />
      </div>

      {/* FAB — mobile only */}
      <button
        onClick={() => {
          setViewEvent(null);
          setSelectedDate(new Date());
          setModalOpen(true);
        }}
        className="sm:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-primary hover:bg-primary-dark active:scale-95 shadow-lg shadow-primary/30 flex items-center justify-center transition-all duration-150"
        aria-label="Add event"
      >
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>

      {/* Event modal */}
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

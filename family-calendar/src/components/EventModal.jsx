import { useState, useEffect, useRef, useCallback } from 'react';
import { format, parseISO } from '../utils/dateHelpers';
import { EVENT_COLORS, FAMILY_MEMBERS } from '../utils/dateHelpers';
import DateRangePicker from './DateRangePicker';

export default function EventModal({ isOpen, onClose, onSave, selectedDate, viewEvent, onDelete }) {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [time, setTime] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0].value);
  const [who, setWho] = useState([]);
  const [note, setNote] = useState('');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sheetRef = useRef(null);
  const dragStartY = useRef(0);

  const isViewMode = !!viewEvent;

  useEffect(() => {
    if (viewEvent) {
      setTitle(viewEvent.title);
      setStartDate(viewEvent.startDate);
      setEndDate(viewEvent.endDate);
      setTime(viewEvent.time || '');
      setColor(viewEvent.color || EVENT_COLORS[0].value);
      setWho(viewEvent.who || []);
      setNote(viewEvent.note || '');
    } else if (selectedDate) {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      setTitle('');
      setStartDate(dateStr);
      setEndDate(dateStr);
      setTime('');
      setColor(EVENT_COLORS[0].value);
      setWho([]);
      setNote('');
    }
  }, [viewEvent, selectedDate, isOpen]);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter' && !isViewMode && title.trim()) {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isViewMode, title, startDate, endDate, time, color, who, note]);

  // Touch drag for bottom sheet
  const handleTouchStart = useCallback((e) => {
    dragStartY.current = e.touches[0].clientY;
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientY - dragStartY.current;
    if (diff > 0) setDragY(diff);
  }, [isDragging]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    if (dragY > 100) {
      onClose();
    }
    setDragY(0);
  }, [dragY, onClose]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), startDate, endDate, time, color, who, note });
    onClose();
  };

  const handleRangeChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  const toggleWho = (name) => {
    setWho((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  if (!isOpen) return null;

  const content = (
    <div className="flex flex-col gap-4">
      {isViewMode ? (
        <>
          {/* View mode */}
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-navy-300">
              <svg className="w-4 h-4 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
              <span>
                {startDate === endDate
                  ? format(parseISO(startDate), 'MMM d, yyyy')
                  : `${format(parseISO(startDate), 'MMM d')} — ${format(parseISO(endDate), 'MMM d, yyyy')}`}
              </span>
            </div>
            {time && (
              <div className="flex items-center gap-2 text-navy-300">
                <svg className="w-4 h-4 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{time}</span>
              </div>
            )}
            {who.length > 0 && (
              <div className="flex items-center gap-2 text-navy-300">
                <svg className="w-4 h-4 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <span>{who.join(', ')}</span>
              </div>
            )}
            {note && (
              <div className="flex items-start gap-2 text-navy-300 mt-2">
                <svg className="w-4 h-4 text-navy-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <span>{note}</span>
              </div>
            )}
          </div>
          <button
            onClick={() => {
              onDelete(viewEvent.id);
              onClose();
            }}
            className="mt-2 w-full py-2.5 rounded-xl bg-rose/10 text-rose hover:bg-rose/20 transition-colors text-sm font-medium"
          >
            Delete Event
          </button>
        </>
      ) : (
        <>
          {/* Create mode */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            autoFocus
            className="w-full bg-navy-800 border border-navy-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-navy-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />

          {/* Date range picker */}
          <div className="bg-navy-800 border border-navy-700 rounded-xl p-3">
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onRangeChange={handleRangeChange}
            />
          </div>

          {/* Time (optional) */}
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-navy-800 border border-navy-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all [color-scheme:dark]"
          />

          {/* Color swatches */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-navy-400 mr-1">Color</span>
            {EVENT_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                className={`w-6 h-6 rounded-full transition-all duration-150 ${
                  color === c.value
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-navy-900 scale-110'
                    : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>

          {/* Who */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-navy-400 mr-1">Who</span>
            {FAMILY_MEMBERS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => toggleWho(name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                  who.includes(name)
                    ? 'bg-primary text-white'
                    : 'bg-navy-800 text-navy-400 hover:bg-navy-700 hover:text-navy-200 border border-navy-700'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          {/* Note */}
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            rows={2}
            className="w-full bg-navy-800 border border-navy-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-navy-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-none"
          />

          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            Save Event
          </button>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Desktop: centered modal */}
      <div className="hidden sm:flex fixed inset-0 z-50 items-center justify-center p-4">
        <div
          className="bg-navy-900 border border-navy-700 rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto animate-[modalIn_200ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">
              {isViewMode ? 'Event Details' : 'New Event'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-navy-800 transition-colors text-navy-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {content}
        </div>
      </div>

      {/* Mobile: bottom sheet */}
      <div
        ref={sheetRef}
        className="sm:hidden fixed inset-x-0 bottom-0 z-50 animate-[slideUp_300ms_cubic-bezier(0.32,0.72,0,1)]"
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-navy-900 border-t border-navy-700 rounded-t-2xl shadow-2xl max-h-[85vh] overflow-y-auto">
          {/* Drag handle */}
          <div
            className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="w-10 h-1 rounded-full bg-navy-600" />
          </div>

          <div className="px-5 pb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">
                {isViewMode ? 'Event Details' : 'New Event'}
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-navy-800 transition-colors text-navy-400"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {content}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

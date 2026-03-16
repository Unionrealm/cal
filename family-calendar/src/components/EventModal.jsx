import { useState, useEffect, useRef, useCallback } from 'react';
import { format, parseISO } from '../utils/dateHelpers';
import { EVENT_COLORS, FAMILY_MEMBERS } from '../utils/dateHelpers';
import DateRangePicker from './DateRangePicker';

export default function EventModal({ isOpen, onClose, onSave, selectedDate, viewEvent, onDelete }) {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0].value);
  const [who, setWho] = useState([]);
  const [note, setNote] = useState('');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);

  const isViewMode = !!viewEvent;

  useEffect(() => {
    if (viewEvent) {
      setTitle(viewEvent.title);
      setStartDate(viewEvent.startDate);
      setEndDate(viewEvent.endDate);
      setColor(viewEvent.color || EVENT_COLORS[0].value);
      setWho(viewEvent.who || []);
      setNote(viewEvent.note || '');
    } else if (selectedDate) {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      setTitle('');
      setStartDate(dateStr);
      setEndDate(dateStr);
      setColor(EVENT_COLORS[0].value);
      setWho([]);
      setNote('');
    }
  }, [viewEvent, selectedDate, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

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
    if (dragY > 100) onClose();
    setDragY(0);
  }, [dragY, onClose]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), startDate, endDate, color, who, note });
    onClose();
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
        /* ── View mode ── */
        <>
          <div className="flex items-start gap-3">
            <div
              className="w-3 h-3 rounded-full shrink-0 mt-1"
              style={{ backgroundColor: color }}
            />
            <h2 className="text-lg font-bold text-zinc-900 leading-snug">{title}</h2>
          </div>

          <div className="space-y-2.5 text-sm bg-zinc-50 rounded-xl p-4">
            <div className="flex items-center gap-2.5 text-zinc-600">
              <svg className="w-4 h-4 text-zinc-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
              </svg>
              <span className="font-medium">
                {startDate === endDate
                  ? format(parseISO(startDate), 'EEEE, MMMM d, yyyy')
                  : `${format(parseISO(startDate), 'MMM d')} — ${format(parseISO(endDate), 'MMM d, yyyy')}`}
              </span>
            </div>
            {who.length > 0 && (
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-zinc-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                <div className="flex gap-1.5 flex-wrap">
                  {who.map((name) => (
                    <span key={name} className="text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 px-2.5 py-0.5 rounded-full">
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {note && (
            <div className="bg-zinc-50 rounded-xl p-4">
              <p className="text-sm text-zinc-600 leading-relaxed">{note}</p>
            </div>
          )}

          <button
            onClick={() => { onDelete(viewEvent.id); onClose(); }}
            className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors text-sm font-semibold border border-red-100"
          >
            Delete Event
          </button>
        </>
      ) : (
        /* ── Create mode ── */
        <>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter' && title.trim()) handleSave(); }}
            className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all font-medium"
          />

          {/* Date range picker */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3">
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onRangeChange={(s, e) => { setStartDate(s); setEndDate(e); }}
            />
          </div>

          {/* Color swatches */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Color</span>
            <div className="flex items-center gap-2">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-6 h-6 rounded-full transition-all duration-150 ${
                    color === c.value
                      ? 'ring-2 ring-zinc-900 ring-offset-2 ring-offset-white scale-110'
                      : 'hover:scale-110 hover:ring-2 hover:ring-zinc-300 hover:ring-offset-1'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Who */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Who</span>
            <div className="flex items-center gap-2">
              {FAMILY_MEMBERS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleWho(name)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 ${
                    who.includes(name)
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            rows={2}
            className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all resize-none"
          />

          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            Save Event
          </button>
        </>
      )}
    </div>
  );

  const modalHeader = (
    <div className="flex items-center justify-between mb-5">
      <h2 className="text-base font-bold text-zinc-900">
        {isViewMode ? 'Event Details' : 'New Event'}
      </h2>
      <button
        onClick={onClose}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 hover:bg-zinc-200 transition-colors text-zinc-500 hover:text-zinc-900"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40 transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Desktop: centered modal */}
      <div className="hidden sm:flex fixed inset-0 z-50 items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl shadow-zinc-900/10 border border-zinc-200 w-full max-w-md p-6 max-h-[90vh] overflow-y-auto animate-[modalIn_180ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          {modalHeader}
          {content}
        </div>
      </div>

      {/* Mobile: bottom sheet */}
      <div
        className="sm:hidden fixed inset-x-0 bottom-0 z-50 animate-[slideUp_280ms_cubic-bezier(0.32,0.72,0,1)]"
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : undefined,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white rounded-t-3xl shadow-2xl border-t border-zinc-200 max-h-[88vh] overflow-y-auto">
          <div
            className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="w-10 h-1 rounded-full bg-zinc-200" />
          </div>
          <div className="px-5 pb-8 pt-2">
            {modalHeader}
            {content}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.96) translateY(6px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to   { transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

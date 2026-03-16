import { memo } from 'react';

const EventChip = memo(function EventChip({ event, isStart, isEnd, onClick, onDelete, compact }) {
  const bgColor = event.color || '#6366F1';

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(event);
      }}
      className="group relative flex items-center w-full text-left transition-all duration-150 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-white/30"
      style={{
        backgroundColor: bgColor,
        borderRadius: isStart && isEnd
          ? '6px'
          : isStart
            ? '6px 0 0 6px'
            : isEnd
              ? '0 6px 6px 0'
              : '0',
        height: compact ? '20px' : '24px',
        paddingLeft: isStart ? '6px' : '2px',
        paddingRight: isEnd ? '6px' : '2px',
      }}
    >
      {isStart && (
        <span className="truncate text-[10px] sm:text-xs font-medium text-white leading-tight">
          {event.title}
        </span>
      )}
      {isEnd && onDelete && (
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(event.id);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.stopPropagation();
              onDelete(event.id);
            }
          }}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 w-4 h-4 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/40 text-white text-[10px] cursor-pointer"
        >
          ×
        </span>
      )}
    </button>
  );
});

export default EventChip;

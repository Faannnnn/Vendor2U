import React, { useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import { getEffectiveItems } from '../../../shared/stallUtils';

const STOCK_BADGE = {
  Available: 'bg-emerald-100 text-emerald-800',
  'Low Stock': 'bg-amber-100 text-amber-800',
  'Sold Out': 'bg-rose-100 text-rose-700'
};

export default function PinOverflowMenu({
  overlaps,
  anchorPoint,
  containerSize,
  onSelect,
  onClose,
  stallsHereLabel
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    const firstBtn = menuRef.current?.querySelector('[role="menuitem"]');
    firstBtn?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && items.length > 0) {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, overlaps]);

  if (!overlaps || overlaps.length < 2 || !anchorPoint) return null;

  // Clamp horizontally & flip above when near bottom edge (FR-PIN-07)
  const menuWidth = 280;
  const maxLeft = Math.max(8, (containerSize?.width || 400) - menuWidth - 8);
  const left = Math.min(Math.max(8, anchorPoint.x - menuWidth / 2), maxLeft);
  const nearBottom = anchorPoint.y > (containerSize?.height || 400) * 0.55;
  const posStyle = nearBottom
    ? { left: `${left}px`, bottom: `${Math.max(8, (containerSize?.height || 400) - anchorPoint.y + 16)}px` }
    : { left: `${left}px`, top: `${Math.max(8, anchorPoint.y + 16)}px` };

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${overlaps.length} ${stallsHereLabel}`}
      style={posStyle}
      onClick={(e) => e.stopPropagation()}
      className="absolute z-[450] w-[280px] max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl"
    >
      <div className="mb-1.5 flex items-center justify-between px-2 py-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          {overlaps.length} {stallsHereLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close selector"
          className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-1">
        {overlaps.map((stall) => {
          const effItems = getEffectiveItems(stall);
          const previewNames = effItems.slice(0, 2).map((it) => it.name);
          const extraCount = effItems.length > 2 ? ` +${effItems.length - 2} more` : '';
          return (
            <button
              key={stall.id}
              type="button"
              role="menuitem"
              onClick={() => onSelect(stall)}
              className="flex w-full flex-col gap-1 rounded-xl border border-transparent bg-slate-50/70 p-2.5 text-left transition hover:border-lagoon-300 hover:bg-lagoon-50/60 focus:border-lagoon-600 focus:outline-none"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-xs font-extrabold text-ink">{stall.title}</span>
                {stall.isBoosted && <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                    stall.mode === 'live' ? 'bg-emerald-600/10 text-emerald-800' : 'bg-indigo-600/10 text-indigo-700'
                  }`}
                >
                  {stall.mode}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    STOCK_BADGE[stall.stockStatus] || STOCK_BADGE.Available
                  }`}
                >
                  {stall.stockStatus}
                </span>
                <span className="ml-auto font-mono text-[10px] font-bold text-slate-600">{stall.priceLabel}</span>
              </div>
              <div className="truncate text-[11px] text-slate-500">
                {previewNames.join(', ')}
                {extraCount}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

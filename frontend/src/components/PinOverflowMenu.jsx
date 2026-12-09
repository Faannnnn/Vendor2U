import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  mapRect,
  onSelect,
  onClose,
  onDraggingLockChange,
  stallsHereLabel
}) {
  const menuRef = useRef(null);
  const headerRef = useRef(null);
  const listRef = useRef(null);
  const [layout, setLayout] = useState(null);
  const [canScrollMore, setCanScrollMore] = useState(false);

  // Lock map dragging while selector is open (FR-PIN-20)
  useEffect(() => {
    if (!overlaps || overlaps.length < 2) return;
    onDraggingLockChange?.(true);
    return () => {
      onDraggingLockChange?.(false);
    };
  }, [overlaps, onDraggingLockChange]);

  // Close on outside tap, Escape, resize, or page scroll (FR-PIN-20, FR-PIN-21)
  useEffect(() => {
    if (!overlaps || overlaps.length < 2) return;

    const firstBtn = menuRef.current?.querySelector('[role="menuitem"]');
    firstBtn?.focus({ preventScroll: true });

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
        const next = items[(idx + 1) % items.length];
        next?.focus();
        next?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault();
        const prev = items[(idx - 1 + items.length) % items.length];
        prev?.focus();
        prev?.scrollIntoView({ block: 'nearest' });
      }
    };

    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleViewportChange = () => {
      onClose();
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange);
    };
  }, [onClose, overlaps]);

  // Compute available-space positioning & list max-height from measured rect (FR-PIN-18, FR-PIN-19)
  useLayoutEffect(() => {
    if (!overlaps || overlaps.length < 2 || !anchorPoint || !mapRect) return;

    const gap = 12;
    const edgePad = 8;
    const menuWidth = Math.min(280, Math.max(220, mapRect.width - edgePad * 2));
    const anchorClientX = mapRect.left + anchorPoint.x;
    const anchorClientY = mapRect.top + anchorPoint.y;

    const minLeft = mapRect.left + edgePad;
    const maxLeft = Math.max(minLeft, mapRect.right - menuWidth - edgePad);
    const left = Math.min(Math.max(minLeft, anchorClientX - menuWidth / 2), maxLeft);

    const spaceBelow = Math.max(0, mapRect.bottom - anchorClientY - gap - edgePad);
    const spaceAbove = Math.max(0, anchorClientY - mapRect.top - gap - edgePad);

    const headerHeight = headerRef.current ? headerRef.current.offsetHeight + 16 : 44;
    const listNatural = listRef.current ? listRef.current.scrollHeight : overlaps.length * 76;
    const naturalTotal = headerHeight + listNatural;

    const openDownward = spaceBelow >= naturalTotal || spaceBelow >= spaceAbove;
    const availableHeight = openDownward ? spaceBelow : spaceAbove;
    const clampedTotal = Math.max(96, Math.min(naturalTotal, availableHeight));
    const listMaxHeight = Math.max(52, clampedTotal - headerHeight);

    const style = openDownward
      ? {
          left: `${left}px`,
          top: `${Math.min(mapRect.bottom - clampedTotal - edgePad, anchorClientY + gap)}px`,
          width: `${menuWidth}px`
        }
      : {
          left: `${left}px`,
          bottom: `${Math.max(
            window.innerHeight - mapRect.bottom + edgePad,
            window.innerHeight - (anchorClientY - gap)
          )}px`,
          width: `${menuWidth}px`
        };

    setLayout({ style, listMaxHeight });
    setCanScrollMore(listNatural > listMaxHeight + 2);
  }, [overlaps, anchorPoint, mapRect]);

  if (!overlaps || overlaps.length < 2 || !anchorPoint || !mapRect) return null;

  const fallbackWidth = Math.min(280, Math.max(220, mapRect.width - 16));
  const posStyle = layout?.style || {
    left: `${Math.max(mapRect.left + 8, mapRect.left + anchorPoint.x - fallbackWidth / 2)}px`,
    top: `${mapRect.top + anchorPoint.y + 12}px`,
    width: `${fallbackWidth}px`
  };

  const handleListScroll = (e) => {
    const el = e.currentTarget;
    setCanScrollMore(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  const content = (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${overlaps.length} ${stallsHereLabel}`}
      style={{
        ...posStyle,
        paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))'
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="fixed z-[650] rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl"
    >
      <div ref={headerRef} className="mb-1.5 flex items-center justify-between px-2 py-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          {overlaps.length} {stallsHereLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close selector"
          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative">
        <div
          ref={listRef}
          onScroll={handleListScroll}
          style={layout ? { maxHeight: `${layout.listMaxHeight}px` } : undefined}
          className="space-y-1 overflow-y-auto overscroll-contain pr-0.5"
        >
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
                className="flex min-h-[44px] w-full flex-col gap-1 rounded-xl border border-transparent bg-slate-50/70 p-2.5 text-left transition hover:border-lagoon-300 hover:bg-lagoon-50/60 focus:border-lagoon-600 focus:outline-none"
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

        {canScrollMore && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 rounded-b-xl bg-gradient-to-t from-white via-white/80 to-transparent"
          />
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}

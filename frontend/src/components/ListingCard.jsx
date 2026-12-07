import React from 'react';
import { MapPin, Clock, AlertTriangle, Sparkles, Radio, Package } from 'lucide-react';
import { formatCountdown, formatDistance, formatRelativeTime } from '../i18n';

const STOCK_STYLES = {
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Sold Out': 'bg-rose-50 text-rose-700 border-rose-200'
};

export default function ListingCard({ listing, onSelect, isSelected, t }) {
  const isLive = listing.mode === 'live';
  const dist = formatDistance(listing.distanceMeters);

  return (
    <article
      onClick={() => onSelect(listing)}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-3.5 transition-all hover:shadow-md ${
        listing.isBoosted
          ? 'border-amber-300 ring-1 ring-amber-200/80 shadow-sm'
          : isSelected
            ? 'border-lagoon-600 ring-2 ring-lagoon-100'
            : 'border-slate-200/80 hover:border-slate-300'
      }`}
    >
      <div className="flex gap-3.5">
        {/* Thumbnail */}
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <img
            src={listing.imageUrl}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {listing.isBoosted && (
            <div className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-ink shadow">
              <Sparkles className="h-2.5 w-2.5" />
              <span>{t.boosted}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                {isLive ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                    <Radio className="h-3 w-3 text-emerald-600" />
                    LIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                    <Package className="h-3 w-3" />
                    PASSIVE
                  </span>
                )}
                <span className="text-[11px] font-medium text-slate-500">{listing.category}</span>
              </div>

              <span className="font-mono text-sm font-bold text-ink">{listing.priceLabel || `RM ${Number(listing.price).toFixed(2)}`}</span>
            </div>

            <h3 className="mt-1 truncate text-sm font-bold text-ink group-hover:text-lagoon-700">
              {listing.title}
            </h3>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-lagoon-600" />
              <span className="truncate">{listing.locationName}</span>
              {dist && (
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                  {dist}
                </span>
              )}
            </div>
          </div>

          {/* Bottom status row */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                  STOCK_STYLES[listing.stockStatus] || STOCK_STYLES.Available
                }`}
              >
                {listing.stockStatus}
              </span>

              <span className="font-mono text-[11px] text-slate-400">
                {formatRelativeTime(listing.lastUpdatedAt)}
              </span>
            </div>

            {isLive && listing.expiresAt && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-500">
                <Clock className="h-3 w-3 text-slate-400" />
                {formatCountdown(listing.expiresAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      {listing.isStale && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>{t.staleWarning}</span>
        </div>
      )}
    </article>
  );
}

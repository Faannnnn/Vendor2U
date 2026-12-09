import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Phone,
  Bell,
  BellOff,
  Flag,
  CalendarCheck,
  MessageCircle,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus
} from 'lucide-react';
import { api } from '../api';
import { formatCountdown, formatDistance, formatRelativeTime } from '../i18n';
import { getEffectiveItems } from '../../../shared/stallUtils';

const PICKUP_SLOTS = [
  '12:00 PM – 12:15 PM',
  '12:30 PM – 12:45 PM',
  '1:00 PM – 1:15 PM',
  '2:00 PM – 2:15 PM',
  '4:30 PM – 4:45 PM',
  '6:00 PM – 6:30 PM'
];

export default function ListingDetailModal({
  listing,
  user,
  onClose,
  onRequireAuth,
  onOpenChat,
  onRefresh,
  onToast,
  t
}) {
  const [peek, setPeek] = useState(false);
  const [activeAction, setActiveAction] = useState(null); // null | 'reserve' | 'report'
  const [quantities, setQuantities] = useState({});
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [note, setNote] = useState('');
  const [reportReason, setReportReason] = useState('Stock status is inaccurate / already sold out');
  const [reportDetails, setReportDetails] = useState('');
  const [busy, setBusy] = useState(false);

  // Reset per-listing state when selected listing changes
  useEffect(() => {
    setPeek(false);
    setActiveAction(null);
    setQuantities({});
    setNote('');
  }, [listing?.id]);

  // Escape to close (FR-MAP-07)
  useEffect(() => {
    if (!listing) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [listing, onClose]);

  if (!listing) return null;

  const isLive = listing.mode === 'live';
  const dist = formatDistance(listing.distanceMeters);
  const items = getEffectiveItems(listing);

  const selectedItems = items
    .filter((it) => (quantities[it.id] || 0) > 0)
    .map((it) => ({
      itemId: it.id,
      name: it.name,
      qty: quantities[it.id],
      price: it.price
    }));

  const selectedTotal = selectedItems.reduce((sum, it) => sum + it.qty * it.price, 0);
  const totalSelectedCount = selectedItems.reduce((sum, it) => sum + it.qty, 0);

  const adjustQty = (item, delta) => {
    setQuantities((prev) => {
      const current = prev[item.id] || 0;
      const next = Math.min(item.stock, Math.max(0, current + delta));
      return { ...prev, [item.id]: next };
    });
  };

  const handleFollow = async () => {
    if (!user) return onRequireAuth();
    try {
      const res = await api.followListing(listing.id);
      onToast(res.followed ? 'Following listing for stock alerts' : 'Unfollowed listing');
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleReserve = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    const payloadItems =
      selectedItems.length > 0
        ? selectedItems
        : items
            .filter((it) => it.isAvailable && it.stock > 0)
            .slice(0, 1)
            .map((it) => ({ itemId: it.id, name: it.name, qty: 1, price: it.price }));

    if (payloadItems.length === 0) {
      onToast('No available items selected.', 'error');
      return;
    }

    setBusy(true);
    try {
      await api.createReservation({
        listingId: listing.id,
        items: payloadItems,
        quantity: payloadItems.reduce((s, x) => s + x.qty, 0),
        pickupSlot,
        note
      });
      onToast('Reservation sent! Check My Activity for seller confirmation.');
      setActiveAction(null);
      setNote('');
      setQuantities({});
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDirectEnquiry = () => {
    if (!user) return onRequireAuth();
    onOpenChat(listing, selectedItems);
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    setBusy(true);
    try {
      await api.createReport({
        listingId: listing.id,
        reason: reportReason,
        details: reportDetails
      });
      onToast('Report submitted to V2U Moderators. Thank you.');
      setActiveAction(null);
      setReportDetails('');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-[700] flex items-end justify-center lg:items-stretch lg:justify-end lg:pt-[60px]">
      {/* Docked Sheet (Mobile bottom <=55vh, Desktop right 400px, NO backdrop blur) */}
      <aside
        role="dialog"
        aria-label={listing.title}
        className={`pointer-events-auto flex w-full flex-col border-t border-slate-200 bg-white shadow-2xl transition-all duration-200 lg:w-[400px] lg:border-l lg:border-t-0 ${
          peek ? 'max-h-[76px] overflow-hidden rounded-t-3xl lg:max-h-none' : 'max-h-[55vh] rounded-t-3xl lg:max-h-none lg:rounded-none'
        }`}
      >
        {/* Mobile Drag Handle & Peek Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setPeek((p) => !p)}
            className="flex flex-1 items-center gap-2 text-left"
            aria-label={peek ? 'Expand stall menu' : 'Collapse stall menu'}
          >
            <span className="h-1.5 w-8 rounded-full bg-slate-300" />
            <span className="truncate text-xs font-extrabold text-ink">{listing.title}</span>
            {peek ? <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" /> : <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stall menu"
            className="ml-2 rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {/* Header Image */}
          <div className="relative h-36 w-full bg-slate-100 sm:h-40">
            <img src={listing.imageUrl} alt={listing.title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close stall menu"
              className="absolute right-3 top-3 hidden rounded-full bg-white/95 p-1.5 text-ink shadow-md hover:bg-white lg:block"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                    {isLive ? 'Live Market' : 'Passive Market'} · {listing.category}
                  </span>
                  {listing.isBoosted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-ink">
                      <Sparkles className="h-2.5 w-2.5" /> Peak Boost
                    </span>
                  )}
                </div>
                <h2 className="mt-1 truncate text-base font-extrabold leading-tight">{listing.title}</h2>
              </div>
              <div className="shrink-0 rounded-lg bg-white/95 px-2.5 py-1 font-mono text-xs font-extrabold text-ink shadow">
                {listing.priceLabel}
              </div>
            </div>
          </div>

          <div className="space-y-3.5 px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4">
            {/* Stock & Freshness Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    listing.stockStatus === 'Available'
                      ? 'bg-emerald-600 text-white'
                      : listing.stockStatus === 'Low Stock'
                        ? 'bg-amber-500 text-ink'
                        : 'bg-rose-600 text-white'
                  }`}
                >
                  {listing.stockStatus}
                </span>
                <div className="text-[11px] text-slate-600">
                  Updated <span className="font-mono font-semibold text-ink">{formatRelativeTime(listing.lastUpdatedAt)}</span>
                  {isLive && listing.expiresAt && (
                    <span className="ml-1.5 font-mono text-slate-400">· {formatCountdown(listing.expiresAt)}</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleFollow}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  listing.isFollowed
                    ? 'border-lagoon-600 bg-lagoon-50 text-lagoon-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {listing.isFollowed ? <BellOff className="h-3 w-3" /> : <Bell className="h-3 w-3" />}
                {listing.isFollowed ? 'Following' : 'Alert Me'}
              </button>
            </div>

            {listing.isStale && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>Live stall hasn&apos;t updated stock in over 45m. Message seller before walking over.</span>
              </div>
            )}

            <p className="text-xs leading-relaxed text-slate-600">{listing.description}</p>

            {/* Interactive Item Rows (FR-ITEM-07, UI-12) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  {t?.selectItemsHint || 'Select items & quantities:'}
                </span>
                {totalSelectedCount > 0 && (
                  <span className="font-mono text-xs font-extrabold text-lagoon-700">
                    {totalSelectedCount} selected · RM {selectedTotal.toFixed(2)}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                {items.map((item) => {
                  const unavailable = !item.isAvailable || item.stock <= 0;
                  const qty = quantities[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                        unavailable ? 'border-slate-200 bg-slate-50 opacity-60' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-ink">{item.name}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-slate-700">RM {item.price.toFixed(2)}</span>
                          {unavailable ? (
                            <span className="rounded bg-rose-100 px-1.5 py-0.2 text-[10px] font-bold text-rose-700">
                              {item.stock === 0 ? 'Sold out' : 'Unavailable'}
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] text-emerald-700">{item.stock} left</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={unavailable || qty <= 0}
                          onClick={() => adjustQty(item, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-ink hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-mono text-xs font-bold text-ink">{qty}</span>
                        <button
                          type="button"
                          disabled={unavailable || qty >= item.stock}
                          onClick={() => adjustQty(item, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-ink hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Location & Operating Info */}
            <div className="grid gap-2 rounded-xl border border-slate-200 p-3 text-[11px]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lagoon-600" />
                <div>
                  <span className="font-bold text-ink">{listing.locationName}</span>
                  {dist && <span className="ml-1 font-mono text-lagoon-700">({dist})</span>}
                  {listing.locationNotes && <div className="text-slate-500">{listing.locationNotes}</div>}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lagoon-600" />
                <span className="text-slate-600">{listing.operatingHours || 'Flexible campus meetup'}</span>
              </div>
            </div>

            {/* Seller Contact Card (FR-COMM-01 preserved) */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <div>
                <div className="text-xs font-bold text-ink">{listing.sellerName}</div>
                <div className="font-mono text-[11px] text-slate-500">
                  {listing.sellerPhone} · {listing.sellerHandle}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {listing.sellerWhatsapp && (
                  <a
                    href={`https://wa.me/${listing.sellerWhatsapp}?text=${encodeURIComponent(
                      `Hi ${listing.sellerName}, saw "${listing.title}" on Vendor2U!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                  >
                    <ExternalLink className="h-3 w-3" /> WhatsApp
                  </a>
                )}
                <a
                  href={`tel:${listing.sellerPhone}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Phone className="h-3 w-3" /> Call
                </a>
              </div>
            </div>

            {/* Primary Actions: Reserve + In-App Chat Direct Enquiry */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={listing.stockStatus === 'Sold Out'}
                onClick={() => setActiveAction(activeAction === 'reserve' ? null : 'reserve')}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-lagoon-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-lagoon-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <CalendarCheck className="h-4 w-4" />
                {totalSelectedCount > 0 ? `Reserve (${totalSelectedCount})` : 'Pre-Order'}
              </button>
              <button
                type="button"
                onClick={handleDirectEnquiry}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-ink/5 px-3 py-2.5 text-xs font-bold text-ink hover:bg-ink/10"
              >
                <MessageCircle className="h-4 w-4" />
                Direct Enquiry
              </button>
            </div>

            {/* Reserve Form */}
            {activeAction === 'reserve' && (
              <form onSubmit={handleReserve} className="space-y-2.5 rounded-xl border border-lagoon-200 bg-lagoon-50/50 p-3">
                <div className="text-xs font-bold text-ink">
                  {selectedItems.length > 0
                    ? `Reserving: ${selectedItems.map((x) => `${x.qty}x ${x.name}`).join(', ')}`
                    : 'Choose Campus Pickup Slot'}
                </div>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  {PICKUP_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Optional note (e.g. less ice)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Pay offline at pickup · 0% fee</span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-lagoon-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-lagoon-700"
                  >
                    {busy ? 'Sending...' : 'Confirm'}
                  </button>
                </div>
              </form>
            )}

            {/* Report Form */}
            {activeAction === 'report' && (
              <form onSubmit={handleReport} className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                <div className="text-xs font-bold text-rose-900">Report Inaccurate or Misleading Listing</div>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option>Stock status is inaccurate / already sold out</option>
                  <option>Stall is closed or not at pinned location</option>
                  <option>Misleading price or spam listing</option>
                  <option>Prohibited or fraudulent item</option>
                </select>
                <input
                  type="text"
                  placeholder="Additional details (optional)"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  className="w-full rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    {busy ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}

            <div className="flex justify-end border-t border-slate-100 pt-2">
              <button
                type="button"
                onClick={() => setActiveAction(activeAction === 'report' ? null : 'report')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-600"
              >
                <Flag className="h-3 w-3" /> Report listing
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

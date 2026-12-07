import React, { useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Bell,
  BellOff,
  Flag,
  CalendarCheck,
  Send,
  AlertTriangle,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { api } from '../api';
import { formatCountdown, formatDistance, formatRelativeTime } from '../i18n';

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
  onRefresh,
  onToast
}) {
  const [activeAction, setActiveAction] = useState(null); // 'reserve' | 'enquire' | 'report'
  const [qty, setQty] = useState(1);
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [note, setNote] = useState('');
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [reportReason, setReportReason] = useState('Stock status is inaccurate / already sold out');
  const [reportDetails, setReportDetails] = useState('');
  const [busy, setBusy] = useState(false);

  if (!listing) return null;

  const isLive = listing.mode === 'live';
  const dist = formatDistance(listing.distanceMeters);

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
    setBusy(true);
    try {
      await api.createReservation({
        listingId: listing.id,
        quantity: qty,
        pickupSlot,
        note
      });
      onToast('Reservation sent! Check My Activity for seller confirmation.');
      setActiveAction(null);
      setNote('');
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleEnquire = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    if (!enquiryMsg.trim()) return;
    setBusy(true);
    try {
      await api.createEnquiry({ listingId: listing.id, message: enquiryMsg });
      onToast('Direct enquiry sent to seller!');
      setActiveAction(null);
      setEnquiryMsg('');
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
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
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Hero Image */}
        <div className="relative h-52 w-full bg-slate-100">
          <img src={listing.imageUrl} alt={listing.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-ink shadow-md backdrop-blur transition hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide backdrop-blur">
                  {isLive ? 'Live Market' : 'Passive Market'} · {listing.category}
                </span>
                {listing.isBoosted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-ink">
                    <Sparkles className="h-3 w-3" /> Peak Boost
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-lg font-extrabold leading-tight sm:text-xl">{listing.title}</h2>
            </div>
            <div className="shrink-0 rounded-xl bg-white/95 px-3 py-1.5 font-mono text-sm font-extrabold text-ink shadow">
              {listing.priceLabel || `RM ${Number(listing.price).toFixed(2)}`}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Stock & Freshness Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  listing.stockStatus === 'Available'
                    ? 'bg-emerald-600 text-white'
                    : listing.stockStatus === 'Low Stock'
                      ? 'bg-amber-500 text-ink'
                      : 'bg-rose-600 text-white'
                }`}
              >
                {listing.stockStatus}
              </span>
              <div className="text-xs text-slate-600">
                <div>
                  Updated <span className="font-mono font-semibold text-ink">{formatRelativeTime(listing.lastUpdatedAt)}</span>
                </div>
                {isLive && listing.expiresAt && (
                  <div className="font-mono text-[11px] text-slate-500">
                    Pin expires: {formatCountdown(listing.expiresAt)}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleFollow}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                listing.isFollowed
                  ? 'border-lagoon-600 bg-lagoon-50 text-lagoon-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {listing.isFollowed ? <BellOff className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
              {listing.isFollowed ? 'Following' : 'Alert Me'}
            </button>
          </div>

          {listing.isStale && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                This live stall hasn&apos;t updated stock in over 45 minutes. Send a quick enquiry before walking over!
              </span>
            </div>
          )}

          {/* Description */}
          <p className="text-sm leading-relaxed text-slate-700">{listing.description}</p>

          {/* Location & Operating Info (FR-COMM-03) */}
          <div className="grid gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lagoon-600" />
              <div>
                <div className="font-bold text-ink">
                  {listing.locationName} {dist && <span className="font-mono text-lagoon-700">({dist})</span>}
                </div>
                {listing.locationNotes && <div className="mt-0.5 text-slate-500">{listing.locationNotes}</div>}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-lagoon-600" />
              <div>
                <div className="font-bold text-ink">Operating / Meetup</div>
                <div className="mt-0.5 text-slate-500">{listing.operatingHours || 'Flexible campus meetup'}</div>
              </div>
            </div>
          </div>

          {/* Seller Contact Card (FR-COMM-01) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Campus Seller</div>
              <div className="text-sm font-bold text-ink">{listing.sellerName}</div>
              <div className="font-mono text-xs text-slate-500">
                {listing.sellerPhone} · {listing.sellerHandle}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {listing.sellerWhatsapp && (
                <a
                  href={`https://wa.me/${listing.sellerWhatsapp}?text=${encodeURIComponent(
                    `Hi ${listing.sellerName}, saw your "${listing.title}" on Vendor2U!`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}
              <a
                href={`tel:${listing.sellerPhone}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </a>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={listing.stockStatus === 'Sold Out'}
              onClick={() => setActiveAction(activeAction === 'reserve' ? null : 'reserve')}
              className="flex items-center justify-center gap-2 rounded-xl bg-lagoon-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-lagoon-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <CalendarCheck className="h-4 w-4" />
              Pre-Order / Reserve
            </button>
            <button
              type="button"
              onClick={() => setActiveAction(activeAction === 'enquire' ? null : 'enquire')}
              className="flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-ink/5 px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-ink/10"
            >
              <MessageCircle className="h-4 w-4" />
              Direct Enquiry
            </button>
          </div>

          {/* Inline Forms */}
          {activeAction === 'reserve' && (
            <form onSubmit={handleReserve} className="space-y-3 rounded-2xl border border-lagoon-200 bg-lagoon-50/50 p-4">
              <div className="text-xs font-bold text-ink">Reserve Item & Choose Campus Pickup Slot</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">Pickup Slot</label>
                  <select
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {PICKUP_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <input
                type="text"
                placeholder="Optional note (e.g. Matcha flavour, less ice)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Pay offline (cash / QR) at pickup · 0% platform fee</span>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-lagoon-600 px-4 py-2 text-xs font-bold text-white hover:bg-lagoon-700"
                >
                  {busy ? 'Sending...' : 'Confirm Reservation'}
                </button>
              </div>
            </form>
          )}

          {activeAction === 'enquire' && (
            <form onSubmit={handleEnquire} className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold text-ink">Send Structured Enquiry (No Buried Group Chats)</div>
              <textarea
                rows={2}
                required
                placeholder="Ask about flavours, exact location, or meetup time..."
                value={enquiryMsg}
                onChange={(e) => setEnquiryMsg(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  {busy ? 'Sending...' : 'Send Enquiry'}
                </button>
              </div>
            </form>
          )}

          {activeAction === 'report' && (
            <form onSubmit={handleReport} className="space-y-2.5 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
              <div className="text-xs font-bold text-rose-900">Report Inaccurate or Misleading Listing</div>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
              >
                <option>Stock status is inaccurate / already sold out</option>
                <option>Stall is closed or not at pinned location</option>
                <option>Misleading price or spam listing</option>
                <option>Prohibited or fraudulent item</option>
              </select>
              <input
                type="text"
                placeholder="Additional details for moderators (optional)"
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  {busy ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}

          {/* Footer Report Link */}
          <div className="flex justify-end border-t border-slate-100 pt-2">
            <button
              type="button"
              onClick={() => setActiveAction(activeAction === 'report' ? null : 'report')}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-600"
            >
              <Flag className="h-3 w-3" />
              Report listing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { CalendarCheck, MessageCircle, Bell } from 'lucide-react';
import { api } from '../api';
import { formatRelativeTime } from '../i18n';

export default function MyActivityView({ user, reservations, enquiries, notifications, onRefresh }) {
  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="text-base font-bold text-ink">Sign in to view your pre-orders &amp; enquiries</h3>
        <p className="mt-1 text-xs text-slate-500">
          Track pickup slots, seller replies, and live stock alerts here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Reservations */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <CalendarCheck className="h-4 w-4 text-lagoon-600" />
          My Pre-Orders ({reservations.length})
        </div>
        <div className="mt-3 space-y-2.5">
          {reservations.length === 0 ? (
            <p className="text-xs text-slate-400">No reservations yet.</p>
          ) : (
            reservations.map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-ink">
                    {r.quantity}x {r.listingTitle}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      r.status === 'Accepted' || r.status === 'Fulfilled'
                        ? 'bg-emerald-100 text-emerald-700'
                        : r.status === 'Declined'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-500">Slot: {r.pickupSlot}</div>
                {r.note && <div className="mt-1 italic text-slate-500">&quot;{r.note}&quot;</div>}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Enquiries */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <MessageCircle className="h-4 w-4 text-lagoon-600" />
          Direct Enquiries ({enquiries.length})
        </div>
        <div className="mt-3 space-y-2.5">
          {enquiries.length === 0 ? (
            <p className="text-xs text-slate-400">No enquiries sent yet.</p>
          ) : (
            enquiries.map((e) => (
              <div key={e.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="font-bold text-ink">{e.listingTitle}</div>
                <div className="mt-1 text-slate-700">You: &quot;{e.message}&quot;</div>
                {e.reply ? (
                  <div className="mt-1.5 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-emerald-800">
                    <b>Seller:</b> {e.reply}
                  </div>
                ) : (
                  <div className="mt-1 text-[11px] italic text-slate-400">Awaiting seller reply...</div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Bell className="h-4 w-4 text-lagoon-600" />
            Alerts ({notifications.filter((n) => !n.read).length} new)
          </div>
          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={async () => {
                await api.markAllNotificationsRead();
                onRefresh();
              }}
              className="text-[11px] font-bold text-lagoon-600 hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>
        <div className="mt-3 space-y-2.5">
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-400">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl border p-3 text-xs ${
                  n.read ? 'border-slate-100 bg-slate-50 text-slate-600' : 'border-lagoon-200 bg-lagoon-50/50 text-ink'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{n.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">{formatRelativeTime(n.createdAt)}</span>
                </div>
                <div className="mt-0.5">{n.message}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

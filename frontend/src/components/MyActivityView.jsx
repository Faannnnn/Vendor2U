import React from 'react';
import { CalendarCheck, Bell, Activity, Package, MessageCircle, Shield, Sparkles, MapPin, Flag } from 'lucide-react';
import { api } from '../api';
import { formatRelativeTime } from '../i18n';

function ActivityIcon({ action }) {
  if (action?.includes('stock') || action?.includes('item')) {
    return <Package className="h-4 w-4 text-emerald-600" />;
  }
  if (action?.includes('chat') || action?.includes('message') || action?.includes('reply')) {
    return <MessageCircle className="h-4 w-4 text-lagoon-600" />;
  }
  if (action?.includes('reservation')) {
    return <CalendarCheck className="h-4 w-4 text-indigo-600" />;
  }
  if (action?.includes('boost')) {
    return <Sparkles className="h-4 w-4 text-amber-500" />;
  }
  if (action?.includes('pin')) {
    return <MapPin className="h-4 w-4 text-lagoon-600" />;
  }
  if (action?.includes('report')) {
    return <Flag className="h-4 w-4 text-rose-600" />;
  }
  if (action?.startsWith('mod_')) {
    return <Shield className="h-4 w-4 text-amber-600" />;
  }
  return <Activity className="h-4 w-4 text-slate-500" />;
}

export default function MyActivityView({ user, activities, reservations, notifications, onRefresh, t }) {
  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="text-base font-bold text-ink">Sign in to view your activity</h3>
        <p className="mt-1 text-xs text-slate-500">
          Track your private action timeline, pre-orders, and live stock alerts here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Personal Activity Timeline (FR-ACT-07, UI-09) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Activity className="h-4 w-4 text-lagoon-600" />
            {t?.activityTimeline || 'Activity History'} ({activities.length})
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
            Private
          </span>
        </div>

        <div className="mt-3 space-y-2 max-h-[62vh] overflow-y-auto pr-1">
          {activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
              {t?.activityEmpty || 'No activity recorded yet for your account.'}
            </div>
          ) : (
            activities.map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="mt-0.5 shrink-0 rounded-lg bg-white p-1.5 shadow-sm">
                  <ActivityIcon action={act.action} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink">{act.summary}</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="truncate">{act.entityLabel}</span>
                    <span className="shrink-0 font-mono">{formatRelativeTime(act.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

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
                        : r.status === 'Declined' || r.status === 'Cancelled'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                {Array.isArray(r.items) && r.items.length > 0 && (
                  <div className="mt-1 text-[11px] text-slate-600">
                    {r.items.map((it) => `${it.qty}x ${it.name}`).join(', ')}
                  </div>
                )}
                <div className="mt-1 font-mono text-[11px] text-slate-500">Slot: {r.pickupSlot}</div>
                {r.note && <div className="mt-1 italic text-slate-500">&quot;{r.note}&quot;</div>}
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

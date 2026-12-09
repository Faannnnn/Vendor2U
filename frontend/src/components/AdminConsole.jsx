import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle,
  Trash2,
  RefreshCw,
  EyeOff,
  Eye,
  Clock,
  VolumeX,
  Volume2,
  AlertTriangle,
  History
} from 'lucide-react';
import { api } from '../api';
import { formatRelativeTime } from '../i18n';

const STATE_BADGE = {
  Active: 'bg-emerald-100 text-emerald-800',
  Hidden: 'bg-slate-200 text-slate-800',
  Suspended: 'bg-amber-100 text-amber-900',
  Muted: 'bg-purple-100 text-purple-800',
  Removed: 'bg-rose-100 text-rose-800'
};

export default function AdminConsole({ user, onRefresh, onToast, t }) {
  const [reports, setReports] = useState([]);
  const [modListings, setModListings] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [stateFilter, setStateFilter] = useState('all'); // 'all' | 'Flagged' | 'Active' | 'Hidden' | 'Suspended' | 'Muted' | 'Removed'
  const [actionModal, setActionModal] = useState(null); // { type, listing, report }
  const [reason, setReason] = useState('');
  const [suspendMinutes, setSuspendMinutes] = useState(60);
  const [busy, setBusy] = useState(false);

  const loadModData = useCallback(async () => {
    if (!user || user.role !== 'mod') return;
    try {
      const [r1, r2, r3] = await Promise.all([api.getReports(), api.getModListings(), api.getAuditLog()]);
      setReports(r1.reports || []);
      setModListings(r2.listings || []);
      setAuditLog(r3.auditLog || []);
    } catch (err) {
      onToast(err.message, 'error');
    }
  }, [user, onToast]);

  useEffect(() => {
    loadModData();
  }, [loadModData]);

  if (!user || user.role !== 'mod') {
    return null;
  }

  const openModal = (type, listing, report = null) => {
    setActionModal({ type, listing, report });
    setReason('');
    setSuspendMinutes(60);
  };

  const executeModalAction = async (e) => {
    e.preventDefault();
    if (!actionModal) return;
    setBusy(true);
    try {
      const { type, listing, report } = actionModal;
      if (type === 'hide' || type === 'restore' || type === 'remove') {
        await api.setListingVisibility(listing.id, type, reason);
      } else if (type === 'suspend') {
        await api.suspendListing(listing.id, suspendMinutes, reason);
      } else if (type === 'mute' || type === 'unmute') {
        await api.muteListing(listing.id, type === 'mute', reason);
      } else if (type === 'clear_flag') {
        await api.clearListingFlag(listing.id, reason);
      } else if (type === 'report_approve' || type === 'report_remove') {
        await api.resolveModReport(report.id, type === 'report_remove' ? 'remove_listing' : 'approve', reason);
      }
      onToast('Moderation action recorded.');
      setActionModal(null);
      loadModData();
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const staleQueue = modListings.filter((l) => l.moderation?.flagged && l.moderation?.state !== 'Removed');
  const filteredListings = modListings.filter((l) => {
    const st = l.moderation?.state || 'Active';
    if (stateFilter === 'all') return true;
    if (stateFilter === 'Flagged') return Boolean(l.moderation?.flagged) && st !== 'Removed';
    return st === stateFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-ink">{t?.modConsoleTitle || 'Moderation & Trust Console'}</h2>
          <p className="text-xs text-slate-500">
            Role: <span className="font-mono font-bold text-lagoon-700">mod</span> · Total listings: {modListings.length} · Stale/Flagged: {staleQueue.length}
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await api.resetDemo();
            onToast('Demo dataset reset to initial UMS seed!');
            loadModData();
            onRefresh();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>

      {/* Open Reports Queue */}
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <ShieldAlert className="h-4 w-4 text-rose-600" />
          Reported Listings ({reports.filter((r) => r.status === 'Open').length} open)
        </h3>
        {reports.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500">
            No reports in queue.
          </div>
        ) : (
          <div className="grid gap-2.5 md:grid-cols-2">
            {reports.map((rep) => (
              <div key={rep.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        rep.status === 'Open' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rep.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{formatRelativeTime(rep.createdAt)}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-ink">{rep.listingTitle}</div>
                  <div className="text-xs text-rose-700">{rep.reason}</div>
                  {rep.details && (
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      &quot;{rep.details}&quot; — {rep.reporterName}
                    </div>
                  )}
                </div>

                {rep.status === 'Open' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openModal('report_approve', { id: rep.listingId, title: rep.listingTitle }, rep)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-600" /> Approve / Clear Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal('report_remove', { id: rep.listingId, title: rep.listingTitle }, rep)}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Listing
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* All Listings Control Surface (FR-MOD-06..13, UI-10) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            All Campus Listings ({filteredListings.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'Flagged', 'Active', 'Hidden', 'Suspended', 'Muted', 'Removed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  stateFilter === st
                    ? 'bg-ink text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filteredListings.map((l) => {
            const modState = l.moderation?.state || 'Active';
            const isFlagged = Boolean(l.moderation?.flagged) && modState !== 'Removed';
            return (
              <div key={l.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATE_BADGE[modState] || STATE_BADGE.Active}`}>
                        {modState}
                      </span>
                      {isFlagged && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          <AlertTriangle className="h-3 w-3" /> Flagged
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      Updated {formatRelativeTime(l.lastUpdatedAt)}
                    </span>
                  </div>

                  <div className="mt-1.5 text-sm font-bold text-ink">{l.title}</div>
                  <div className="text-xs text-slate-500">
                    {l.sellerName} · {l.locationName}
                  </div>
                  {l.moderation?.reason && (
                    <div className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600">
                      <b>Mod Note:</b> {l.moderation.reason}
                      {l.moderation.suspendedUntil && (
                        <span className="ml-1 font-mono text-amber-800">
                          (until {new Date(l.moderation.suspendedUntil).toLocaleTimeString()})
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {modState !== 'Removed' && (
                  <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                    {isFlagged && (
                      <button
                        type="button"
                        onClick={() => openModal('clear_flag', l)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle className="h-3 w-3" /> Approve / Clear Flag
                      </button>
                    )}
                    {modState === 'Hidden' ? (
                      <button
                        type="button"
                        onClick={() => openModal('restore', l)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <Eye className="h-3 w-3" /> Restore
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal('hide', l)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <EyeOff className="h-3 w-3" /> Force-Hide
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openModal('suspend', l)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                    >
                      <Clock className="h-3 w-3" /> Suspend
                    </button>

                    {modState === 'Muted' ? (
                      <button
                        type="button"
                        onClick={() => openModal('unmute', l)}
                        className="inline-flex items-center gap-1 rounded-lg bg-purple-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <Volume2 className="h-3 w-3" /> Unmute
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal('mute', l)}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-purple-800 hover:bg-purple-100"
                      >
                        <VolumeX className="h-3 w-3" /> Mute
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openModal('remove', l)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                    >
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Audit Trail (FR-MOD-11, UI-10) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <History className="h-4 w-4 text-lagoon-600" />
          {t?.modAuditTitle || 'Moderator Audit Trail'} ({auditLog.length})
        </h3>
        <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
          {auditLog.length === 0 ? (
            <p className="text-xs text-slate-400">No enforcement actions recorded in this session yet.</p>
          ) : (
            auditLog.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                <div>
                  <span className="font-bold text-ink">{entry.actorName}</span>{' '}
                  <span className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                    {entry.action}
                  </span>{' '}
                  <span className="font-semibold text-slate-700">{entry.listingTitle}</span>
                  <div className="text-[11px] text-slate-500">
                    {entry.previousState} → {entry.newState} · Reason: &quot;{entry.reason}&quot;
                  </div>
                </div>
                <span className="font-mono text-[10px] text-slate-400">{formatRelativeTime(entry.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Confirmation & Mandatory Reason Modal (NFR-USA-05, FR-MOD-11) */}
      {actionModal && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink/40 p-4">
          <form onSubmit={executeModalAction} className="w-full max-w-md space-y-3 rounded-3xl bg-white p-5 shadow-2xl">
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-ink">
              Confirm Moderation: {actionModal.type.replace('_', ' ')}
            </h3>
            <p className="text-xs text-slate-600">
              Target: <b>{actionModal.listing.title}</b>
            </p>

            {actionModal.type === 'suspend' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Suspension Duration</label>
                <select
                  value={suspendMinutes}
                  onChange={(e) => setSuspendMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>1 Hour</option>
                  <option value={180}>3 Hours</option>
                  <option value={720}>12 Hours</option>
                  <option value={1440}>24 Hours</option>
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mandatory Audit Reason (min 5 characters)
              </label>
              <textarea
                rows={2}
                required
                minLength={5}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State the reason for this enforcement action..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || reason.trim().length < 5}
                className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                {busy ? 'Applying...' : 'Confirm Action'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle, Trash2, RefreshCw } from 'lucide-react';
import { api } from '../api';
import { formatRelativeTime } from '../i18n';

export default function AdminConsole({ user, listings, onRefresh, onToast }) {
  const [reports, setReports] = useState([]);

  const loadReports = async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const res = await api.getReports();
      setReports(res.reports || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadReports();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-500" />
        <h3 className="mt-2 text-base font-extrabold text-ink">Moderator Access Only</h3>
        <p className="mt-1 text-xs text-slate-500">
          Sign in as <b>V2U Moderator</b> from the Demo Login menu to review reported listings and enforce campus rules.
        </p>
      </div>
    );
  }

  const handleAction = async (id, action) => {
    try {
      await api.resolveReport(id, action);
      onToast(action === 'remove_listing' ? 'Listing removed & report resolved.' : 'Report dismissed.');
      loadReports();
      onRefresh();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Moderation &amp; Trust Console</h2>
          <p className="text-xs text-slate-500">
            Review reported listings (FR-MOD-02) · Active listings: {listings.length} · Rate limit: 8/seller (FR-MOD-03)
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await api.resetDemo();
            onToast('Demo dataset reset to initial UMS seed!');
            loadReports();
            onRefresh();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>

      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            No reports in queue.
          </div>
        ) : (
          reports.map((rep) => (
            <div key={rep.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      rep.status === 'Open' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {rep.status}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{formatRelativeTime(rep.createdAt)}</span>
                </div>
                <div className="text-sm font-bold text-ink">{rep.listingTitle}</div>
                <div className="text-xs text-rose-700">Reason: {rep.reason}</div>
                {rep.details && <div className="text-xs text-slate-500">&quot;{rep.details}&quot; — reported by {rep.reporterName}</div>}
              </div>

              {rep.status === 'Open' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction(rep.id, 'dismiss')}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(rep.id, 'remove_listing')}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove Listing
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

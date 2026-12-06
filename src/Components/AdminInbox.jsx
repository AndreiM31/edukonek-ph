import React, { useState, useEffect } from 'react';
import { REQUEST_STATUSES, TYPE_LABELS, formatDateTime } from './store';
import { StatusTracker } from './StudentRequests';

const inputCls = 'w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 mb-1';

const STATUS_DOT = {
  Submitted: 'bg-orange-400 text-white',
  'Under Review': 'bg-amber-400 text-white',
  Resolved: 'bg-emerald-400 text-white',
  Closed: 'bg-slate-500'
};

export default function AdminInbox({ user, requests, onUpdate }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('Submitted');
  const [response, setResponse] = useState('');
  const [saved, setSaved] = useState('');

  const list = requests
    .filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter))
    .filter((r) => (typeFilter === 'All' ? true : r.type === typeFilter))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const selected = requests.find((r) => r.id === selectedId) || null;

  useEffect(() => {
    if (selected) {
      setStatus(selected.status);
      setResponse(selected.response || '');
      setSaved('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!selected) return;
    const now = new Date().toISOString();
    const statusChanged = status !== selected.status;

    onUpdate(selected.id, {
      status,
      response: response.trim(),
      respondedBy: `${user.name} (${user.role})`,
      updatedAt: now,
      history: statusChanged
        ? [...(selected.history || []), { status, at: now, by: user.name }]
        : selected.history || []
    });
    setSaved('Saved. The student can now see this.');
    setTimeout(() => setSaved(''), 3500);
  };

  const countFor = (s) => requests.filter((r) => r.status === s).length;

  return (
    <div className="space-y-4">
      {/* SUMMARY */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {REQUEST_STATUSES.map((s) => (
          <div key={s} className="p-3 bg-white border border-slate-200 rounded-xl">
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <span className={`inline-block w-2 h-2 rounded-full ${STATUS_DOT[s]}`} />
              {s}
            </p>
            <p className="text-xl font-bold text-slate-900">{countFor(s)}</p>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-2 gap-3 max-w-md">
        <div>
          <label className={labelCls}>Status</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
            <option value="All">All statuses</option>
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={inputCls}>
            <option value="All">Requests & Reports</option>
            <option value="Request">Requests only</option>
            <option value="Report">Safety / Conduct Reports only</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* LIST */}
        <div className="lg:col-span-2 space-y-2 max-h-[60vh] overflow-y-auto">
          {list.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400 bg-white/60 border border-slate-200 border-dashed rounded-xl">
              No submissions match these filters.
            </div>
          ) : (
            list.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selectedId === r.id
                    ? 'bg-slate-100 border-orange-400'
                    : 'bg-white border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 truncate">{r.category}</span>
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-600 shrink-0">
                    <span className={`inline-block w-2 h-2 rounded-full ${STATUS_DOT[r.status]}`} />
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">{r.description}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {TYPE_LABELS[r.type]} • {r.anonymous ? 'Anonymous' : r.studentName} • {formatDateTime(r.createdAt)}
                </p>
              </button>
            ))
          )}
        </div>

        {/* DETAIL */}
        <div className="lg:col-span-3">
          {!selected ? (
            <div className="p-8 text-center text-sm text-slate-400 bg-white/60 border border-slate-200 border-dashed rounded-xl">
              Select a submission to view and respond.
            </div>
          ) : (
            <form onSubmit={handleSave} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {TYPE_LABELS[selected.type]} • {selected.category}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  From:{' '}
                  {selected.anonymous ? (
                    <span className="text-amber-700 font-semibold">Anonymous student</span>
                  ) : (
                    <span className="text-slate-800">
                      {selected.studentName} ({selected.studentId})
                    </span>
                  )}{' '}
                  • {formatDateTime(selected.createdAt)}
                </p>
              </div>

              <StatusTracker status={selected.status} />

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{selected.description}</p>
              </div>

              {(selected.history || []).length > 1 && (
                <ul className="text-[11px] text-slate-400 space-y-0.5">
                  {selected.history.map((h, i) => (
                    <li key={i}>
                      {h.status} — {h.by} • {formatDateTime(h.at)}
                    </li>
                  ))}
                </ul>
              )}

              <div>
                <label className={labelCls}>Update Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                  {REQUEST_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Response to Student</label>
                <textarea
                  rows="4"
                  placeholder="Write a reply or next steps..."
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 font-bold rounded-lg text-sm transition text-white"
                >
                  Save Update
                </button>
                {saved && <span className="text-xs text-emerald-700 font-medium">{saved}</span>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

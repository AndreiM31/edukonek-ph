import React, { useState } from 'react';
import { REQUEST_TYPES, TYPE_LABELS, formatDateTime, sameSchool } from './store';

const inputCls = 'w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-400 mb-1';
const FLOW = ['Submitted', 'Under Review', 'Resolved'];

export function StatusTracker({ status }) {
  if (status === 'Closed') {
    return (
      <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold bg-slate-700 text-slate-300 border border-slate-600 rounded-full">
        Closed
      </span>
    );
  }
  const current = FLOW.indexOf(status);
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {FLOW.map((step, i) => (
        <React.Fragment key={step}>
          <span
            className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${
              i === current
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : i < current
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-900 text-slate-500 border-slate-700'
            }`}
          >
            {step}
          </span>
          {i < FLOW.length - 1 && <span className="text-slate-600 text-xs">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function StudentRequests({ user, requests, onSubmit }) {
  const [type, setType] = useState('Request');
  const [category, setCategory] = useState(REQUEST_TYPES.Request[0]);
  const [description, setDescription] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [success, setSuccess] = useState('');

  const mine = requests
    .filter((r) => r.studentId === user.schoolId && sameSchool(r, user))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const changeType = (next) => {
    setType(next);
    setCategory(REQUEST_TYPES[next][0]);
    if (next === 'Request') setAnonymous(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    const now = new Date().toISOString();

    onSubmit({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      category,
      description: description.trim(),
      anonymous: type === 'Report' && anonymous,
      status: 'Submitted',
      response: '',
      respondedBy: '',
      studentName: user.name,
      studentId: user.schoolId,
      school: user.school,
      schoolLocation: user.schoolLocation,
      createdAt: now,
      updatedAt: now,
      history: [{ status: 'Submitted', at: now, by: type === 'Report' && anonymous ? 'Anonymous' : user.name }]
    });

    setDescription('');
    setAnonymous(false);
    setSuccess('Submitted! You can track it below.');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* NEW SUBMISSION */}
      <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-2xl p-5 space-y-3 h-fit">
        <h2 className="text-lg font-bold text-emerald-400">New Request / Report</h2>

        <div className="grid grid-cols-2 gap-2">
          {Object.keys(REQUEST_TYPES).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => changeType(t)}
              className={`py-2.5 rounded-lg text-xs font-semibold border transition ${
                type === t
                  ? 'bg-blue-600 text-white border-blue-400'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        <div>
          <label className={labelCls}>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            {REQUEST_TYPES[type].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows="5"
            required
            placeholder={
              type === 'Request'
                ? 'What do you need? (e.g., Certificate of Enrollment, 2 copies)'
                : 'What happened? Include when and where, if you can.'
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputCls}
          />
        </div>

        {type === 'Report' && (
          <label className="flex items-start gap-3 p-3 bg-slate-900 border border-slate-700 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-500"
            />
            <span className="text-sm">
              <span className="font-semibold text-white">Submit anonymously</span>
              <span className="block text-xs text-slate-400">
                Staff will not see your name. You can still track it here.
              </span>
            </span>
          </label>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-sm transition"
          >
            Submit
          </button>
          {success && <span className="text-xs text-emerald-300 font-medium">{success}</span>}
        </div>
      </form>

      {/* TRACKING */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-blue-400">My Submissions</h2>
        {mine.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 bg-slate-800/50 border border-slate-700 border-dashed rounded-xl">
            You haven't submitted anything yet.
          </div>
        ) : (
          mine.map((r) => (
            <div key={r.id} className="p-4 bg-slate-800 border border-slate-700 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">
                  {TYPE_LABELS[r.type]} • {r.category}
                </span>
                {r.anonymous && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 border border-slate-600">
                    Anonymous
                  </span>
                )}
              </div>
              <StatusTracker status={r.status} />
              <p className="text-sm text-slate-300 whitespace-pre-wrap">{r.description}</p>
              {r.response && (
                <div className="p-3 bg-slate-900 border border-emerald-500/30 rounded-lg">
                  <p className="text-[11px] font-semibold text-emerald-300 mb-1">
                    Response from {r.respondedBy || 'staff'}
                  </p>
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{r.response}</p>
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Submitted {formatDateTime(r.createdAt)}
                {r.updatedAt !== r.createdAt && ` • Updated ${formatDateTime(r.updatedAt)}`}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

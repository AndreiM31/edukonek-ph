import React from 'react';
import { formatDateTime } from './store';

const roleLabel = (u) => (u.category === 'Teacher' && u.academicLevel === 'Tertiary' ? 'Professor' : u.category === 'Student Organization Officer' ? 'Student Organization Officer' : u.category);

export default function Approvals({ pending, onDecide }) {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-bold text-blue-600 dark:text-blue-400">Admin Approvals</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">People who signed up as admins and are waiting for your OK. Only approve people you know.</p>
      </div>

      {pending.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
          No pending requests.
        </div>
      ) : (
        pending.map((u) => (
          <div key={u._id} className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate">{u.name}</p>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">{roleLabel(u)}</p>
              </div>
              <span className="shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 rounded-full">
                Pending
              </span>
            </div>

            <dl className="text-xs text-slate-600 dark:text-slate-300 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              <dt className="text-slate-400 dark:text-slate-500">ID</dt><dd className="font-mono">{u.schoolId}</dd>
              <dt className="text-slate-400 dark:text-slate-500">Email</dt><dd className="truncate">{u.email}</dd>
              <dt className="text-slate-400 dark:text-slate-500">Phone</dt><dd>{u.phone}</dd>
              {u.collegeDept && (<><dt className="text-slate-400 dark:text-slate-500">College</dt><dd>{u.collegeDept}</dd></>)}
              {u.orgName && (<><dt className="text-slate-400 dark:text-slate-500">Org</dt><dd>{u.orgPosition}, {u.orgName}</dd></>)}
              <dt className="text-slate-400 dark:text-slate-500">Requested</dt><dd>{formatDateTime(u.createdAt)}</dd>
            </dl>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => onDecide(u, 'approved')}
                className="py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-sm transition"
              >
                Approve
              </button>
              <button
                onClick={() => window.confirm(`Decline ${u.name}?`) && onDecide(u, 'rejected')}
                className="py-2.5 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 font-bold rounded-xl text-sm transition"
              >
                Decline
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

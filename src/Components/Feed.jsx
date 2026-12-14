import React, { useState } from 'react';
import { SECTIONS, formatDateTime, formatDate, canViewPost, canDeletePost } from './store';

const RANGES = [['today', 'Today'], ['week', 'Weekly'], ['month', 'Monthly'], ['all', 'All']];

function inRange(iso, range) {
  if (range === 'all') return true;
  const d = new Date(iso);
  const now = new Date();
  if (range === 'today') return d.toDateString() === now.toDateString();
  return now - d <= (range === 'week' ? 7 : 30) * 86400000;
}

export default function Feed({ posts, user, section, query = '', onDelete }) {
  const [range, setRange] = useState('all');
  const q = query.trim().toLowerCase();
  const sectionLabel = (id) => SECTIONS.find((s) => s.id === id)?.label || '';

  const list = posts
    .filter((p) => canViewPost(p, user))
    .filter((p) => (q ? `${p.title} ${p.body}`.toLowerCase().includes(q) : p.section === section))
    .filter((p) => inRange(p.createdAt, range))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-3">
      <div className="flex gap-5 border-b border-slate-200 dark:border-slate-700">
        {RANGES.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setRange(id)}
            className={`pb-2 text-sm font-semibold border-b-2 -mb-px transition ${
              range === id ? 'text-blue-600 dark:text-blue-400 border-blue-500' : 'text-slate-400 dark:text-slate-500 border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
          {q ? 'No posts match your search.' : 'Nothing posted here yet.'}
        </div>
      ) : (
        list.map((p) => (
          <article
            key={p.id}
            className={`p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-2 ${
              p.section === 'important' ? 'border-l-4 border-l-red-500' : ''
            }`}
          >
            <h3 className="font-bold text-slate-900 dark:text-white break-words">{p.title}</h3>
            {q && <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">{sectionLabel(p.section)}</p>}
            {p.scope === 'department' && p.program && (
              <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">Department: {p.program}</p>
            )}
            {p.scope === 'college' && p.collegeDept && (
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">College: {p.collegeDept}</p>
            )}
            {p.eventDate && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">📅 {formatDate(p.eventDate)}</p>}
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words">{p.body}</p>

            {Array.isArray(p.attachments) && p.attachments.length > 0 && (
              <div className="space-y-2 pt-1">
                {p.attachments.map((att, idx) => {
                  const key = att.id || `${p.id}-att-${idx}`;
                  if (att.kind === 'image') {
                    return (
                      <img
                        key={key}
                        src={att.url}
                        alt={att.name || 'Attachment'}
                        className="max-h-72 w-full object-contain rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                      />
                    );
                  }
                  if (att.kind === 'video') {
                    return (
                      <video
                        key={key}
                        src={att.url}
                        controls
                        className="max-h-72 w-full rounded-xl bg-black border border-slate-200 dark:border-slate-700"
                      />
                    );
                  }
                  return (
                    <a
                      key={key}
                      href={att.url}
                      download={att.name || 'attachment'}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs hover:border-blue-400 transition"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        📎 {att.name || 'Download file'}
                      </span>
                      <span className="shrink-0 text-blue-600 dark:text-blue-400 font-semibold">Download</span>
                    </a>
                  );
                })}
              </div>
            )}

            <div className="flex items-start justify-between gap-2 pt-1 text-[11px] text-slate-400 dark:text-slate-500">
              <span className="min-w-0 break-words">
                {p.author} • {p.authorRole} • {formatDateTime(p.createdAt)}
              </span>
              {canDeletePost(p, user) && (
                <button
                  onClick={() => window.confirm('Delete this post?') && onDelete(p.id)}
                  className="shrink-0 text-red-600 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 font-semibold"
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}
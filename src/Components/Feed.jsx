import React, { useState } from 'react';
import { SECTIONS, formatDateTime, formatDate } from './store';

export const URGENCY_STYLES = {
  Urgent: 'bg-red-100 text-red-700 border-red-200',
  Important: 'bg-amber-100 text-amber-700 border-amber-200',
  Normal: 'bg-slate-100 text-slate-600 border-slate-200'
};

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

  // Searching looks through every section; otherwise show the chosen section
  const list = posts
    .filter((p) => (q ? `${p.title} ${p.body}`.toLowerCase().includes(q) : p.section === section))
    .filter((p) => inRange(p.createdAt, range))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-3">
      <div className="flex gap-5 border-b border-slate-200">
        {RANGES.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setRange(id)}
            className={`pb-2 text-sm font-semibold border-b-2 -mb-px transition ${
              range === id ? 'text-orange-600 border-orange-500' : 'text-slate-400 border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400 bg-white border border-dashed border-slate-200 rounded-2xl">
          {q ? 'No posts match your search.' : 'Nothing posted here yet.'}
        </div>
      ) : (
        list.map((p) => {
          const mine = p.authorId === user.schoolId && p.authorCategory === user.category;
          return (
            <article key={p.id} className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-slate-900">{p.title}</h3>
                <span className={`shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase border rounded-full ${URGENCY_STYLES[p.urgency] || URGENCY_STYLES.Normal}`}>
                  {p.urgency}
                </span>
              </div>
              {q && <p className="text-[11px] font-semibold text-orange-600">{sectionLabel(p.section)}</p>}
              {p.eventDate && <p className="text-xs font-semibold text-emerald-700">📅 {formatDate(p.eventDate)}</p>}
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{p.body}</p>
              <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                <span>{p.author} • {p.authorRole} • {formatDateTime(p.createdAt)}</span>
                {mine && (
                  <button
                    onClick={() => window.confirm('Delete this post?') && onDelete(p.id)}
                    className="text-red-500 hover:text-red-600 font-semibold"
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}

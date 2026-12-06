import React, { useState } from 'react';
import { SECTIONS, formatDateTime, formatDate } from './store';

export const URGENCY_STYLES = {
  Urgent: 'bg-red-500/20 text-red-300 border-red-500/50',
  Important: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  Normal: 'bg-slate-700/60 text-slate-300 border-slate-600'
};

export default function Feed({ posts, user, onDelete }) {
  const [section, setSection] = useState('important');

  const countFor = (id) => posts.filter((p) => p.section === id).length;
  const list = posts
    .filter((p) => p.section === section)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`whitespace-nowrap px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
              section === s.id
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {s.label}
            <span className={`ml-2 text-[10px] ${section === s.id ? 'text-slate-800' : 'text-slate-500'}`}>
              {countFor(s.id)}
            </span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500 bg-slate-800/50 border border-slate-700 border-dashed rounded-xl">
          Nothing posted in this section yet.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((p) => {
            const mine = p.authorId === user.schoolId && p.authorCategory === user.category;
            return (
              <article key={p.id} className="p-4 bg-slate-800 border border-slate-700 rounded-xl space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-white">{p.title}</h3>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border rounded-full ${
                      URGENCY_STYLES[p.urgency] || URGENCY_STYLES.Normal
                    }`}
                  >
                    {p.urgency}
                  </span>
                </div>

                {p.eventDate && (
                  <p className="text-xs font-semibold text-emerald-300">📅 {formatDate(p.eventDate)}</p>
                )}

                <p className="text-sm text-slate-200 whitespace-pre-wrap">{p.body}</p>

                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                  <span>
                    {p.author} • {p.authorRole} • {formatDateTime(p.createdAt)}
                  </span>
                  {mine && (
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this post?')) onDelete(p.id);
                      }}
                      className="text-red-400 hover:text-red-300 font-semibold"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

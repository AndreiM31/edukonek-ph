import React, { useState } from 'react';
import { allowedSections, URGENCY_LEVELS } from './store';

const inputCls = 'w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 mb-1';

export default function PostComposer({ user, onPublish }) {
  const sections = allowedSections(user);
  const [section, setSection] = useState(sections[0].id);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [urgency, setUrgency] = useState('Normal');
  const [eventDate, setEventDate] = useState('');
  const [notify, setNotify] = useState(true);
  const [success, setSuccess] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    onPublish({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      section,
      title: title.trim(),
      body: body.trim(),
      urgency,
      eventDate: section === 'events' ? eventDate : '',
      notify,
      author: user.name,
      authorRole: user.role,
      authorId: user.schoolId,
      authorCategory: user.category,
      school: user.school,
      schoolLocation: user.schoolLocation,
      createdAt: new Date().toISOString()
    });

    setSuccess(notify ? 'Published and notification sent.' : 'Published.');
    setTitle('');
    setBody('');
    setEventDate('');
    setUrgency('Normal');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <div>
        <h2 className="text-lg font-bold text-emerald-600">Publish a Post</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Visible to everyone at <span className="text-slate-800">{user.school}</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Section</label>
          <select value={section} onChange={(e) => setSection(e.target.value)} className={inputCls}>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Urgency Level</label>
          <div className="grid grid-cols-3 gap-1.5">
            {URGENCY_LEVELS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrgency(u)}
                className={`py-2.5 rounded-lg text-xs font-semibold border transition ${
                  urgency === u
                    ? u === 'Urgent'
                      ? 'bg-red-500 text-white border-red-400'
                      : u === 'Important'
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-orange-500 text-white border-orange-400'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {section === 'events' && (
        <div>
          <label className={labelCls}>Event / Deadline Date (optional)</label>
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={inputCls} />
        </div>
      )}

      <div>
        <label className={labelCls}>Title</label>
        <input
          type="text"
          required
          maxLength={120}
          placeholder="e.g., Class suspension tomorrow"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Message</label>
        <textarea
          rows="5"
          required
          placeholder="Write the memo / announcement here..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={inputCls}
        />
      </div>

      <label className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-emerald-500"
        />
        <span className="text-sm">
          <span className="font-semibold text-slate-900">Send push notification</span>
          <span className="block text-xs text-slate-500">
            Prototype: reaches users signed in on a browser/app that has notifications turned on.
          </span>
        </span>
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-sm transition"
        >
          Publish
        </button>
        {success && <span className="text-xs text-emerald-700 font-medium">{success}</span>}
      </div>
    </form>
  );
}

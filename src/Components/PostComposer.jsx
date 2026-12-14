import React, { useState, useRef } from 'react';
import { allowedSections, isDean, isDeptPresident, isOrgOfficerWithPosition } from './store';

const HINTS = {
  important: 'Urgent memos, schedule changes, emergencies and deadlines.',
  news: 'Community updates: varsity wins, clubs and campus happenings.',
  events: 'Upcoming school dates, exam schedules, registration deadlines and birthday greetings.',
  orgs: 'Announcements and posts from student organizations.',
  lostfound: 'Lost items, found items and helpful daily campus notices.'
};

const MAX_FILE_BYTES = 750 * 1024;

const inputCls =
  'w-full p-2.5 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 dark:text-slate-400 mb-1';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PostComposer({ user, onPublish }) {
  const sections = allowedSections(user);
  const fileInputRef = useRef(null);

  const [section, setSection] = useState(sections[0]?.id || 'news');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [notify, setNotify] = useState(true);
  const [attachments, setAttachments] = useState([]);
  const [attachError, setAttachError] = useState('');
  const [readingFiles, setReadingFiles] = useState(false);
  const [success, setSuccess] = useState('');

  if (user.category === 'Student Organization' && !isOrgOfficerWithPosition(user)) {
    return (
      <div className="max-w-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Publishing Restricted</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Only members holding an officer position (such as President, Vice President, Secretary, or Treasurer) in{' '}
          <span className="font-semibold">{user.orgName || 'your organization'}</span> can publish School News or Events &amp; Reminders.
        </p>
      </div>
    );
  }

  const scope = isDean(user)
    ? 'college'
    : isDeptPresident(user)
    ? 'department'
    : 'school';

  const audienceLabel = isDean(user)
    ? `all members of ${user.collegeDept}`
    : isDeptPresident(user)
    ? `${user.program} (${user.collegeDept})`
    : `everyone at ${user.school}`;

  const handleFilesSelected = async (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0) return;

    setAttachError('');
    setReadingFiles(true);

    try {
      const nextItems = [];
      for (const file of picked) {
        if (file.size > MAX_FILE_BYTES) {
          setAttachError(
            `"${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(MAX_FILE_BYTES)} per-file limit for direct database storage.`
          );
          continue;
        }
        const dataUrl = await readFileAsDataUrl(file);
        const kind = file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
          ? 'video'
          : 'file';

        nextItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          kind,
          url: dataUrl
        });
      }

      if (nextItems.length > 0) {
        setAttachments((prev) => [...prev, ...nextItems]);
      }
    } catch (err) {
      setAttachError(err.message || 'Could not attach one or more files.');
    } finally {
      setReadingFiles(false);
    }
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
    setAttachError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || readingFiles) return;

    onPublish({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      section,
      scope,
      title: title.trim(),
      body: body.trim(),
      attachments,
      urgency: section === 'important' ? 'Urgent' : 'Normal',
      eventDate: section === 'events' ? eventDate : '',
      notify,
      author: user.name,
      authorRole: user.role,
      authorId: user.schoolId,
      authorCategory: user.category,
      school: user.school,
      schoolLocation: user.schoolLocation,
      collegeDept: user.collegeDept || '',
      program: user.program || '',
      orgName: user.orgName || '',
      createdAt: new Date().toISOString()
    });

    setSuccess(notify ? 'Published and notification sent.' : 'Published.');
    setTitle('');
    setBody('');
    setEventDate('');
    setAttachments([]);
    setAttachError('');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
      <div>
        <h2 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">Publish a Post</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Visible to <span className="text-slate-800 dark:text-slate-200 font-semibold">{audienceLabel}</span>.
        </p>
      </div>

      <div>
        <label className={labelCls}>Section</label>
        <select value={section} onChange={(e) => setSection(e.target.value)} className={inputCls}>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{HINTS[section]}</p>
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

      {/* OPTIONAL ATTACHMENTS BUTTON & PREVIEW LIST */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Attachments (optional)
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Add pictures, videos, PDFs, or files if needed.
            </p>
          </div>

          <button
            type="button"
            disabled={readingFiles}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-semibold transition disabled:opacity-50"
          >
            <span>📎</span>
            <span>{readingFiles ? 'Attaching...' : 'Add Attachments'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
            onChange={handleFilesSelected}
            className="hidden"
          />
        </div>

        {attachError && (
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">{attachError}</p>
        )}

        {attachments.length > 0 && (
          <ul className="space-y-2 pt-1">
            {attachments.map((att) => (
              <li
                key={att.id}
                className="flex items-center justify-between gap-2 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  {att.kind === 'image' ? (
                    <img
                      src={att.url}
                      alt={att.name}
                      className="w-10 h-10 rounded object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <span className="w-10 h-10 rounded bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-base shrink-0">
                      {att.kind === 'video' ? '🎬' : '📄'}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{att.name}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">{formatBytes(att.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="shrink-0 px-2 py-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded font-semibold"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-emerald-500"
        />
        <span className="text-sm">
          <span className="font-semibold text-slate-900 dark:text-white">Send push notification</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            Prototype: reaches users signed in on a browser/app that has notifications turned on.
          </span>
        </span>
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={readingFiles}
          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-sm transition"
        >
          Publish
        </button>
        {success && <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">{success}</span>}
      </div>
    </form>
  );
}
import React, { useState } from 'react';
import { currentPermission, enableNotifications } from './notify';
import { formatDateTime } from './store';
import { URGENCY_STYLES } from './Feed';

export default function NotificationBell({ posts, user }) {
  const seenKey = `edukonek_seen_${user.schoolId}_${user.category}`;
  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState(currentPermission());
  const [seenAt, setSeenAt] = useState(() => {
    try {
      return localStorage.getItem(seenKey) || '1970-01-01T00:00:00.000Z';
    } catch {
      return '1970-01-01T00:00:00.000Z';
    }
  });

  const recent = posts
    .filter((p) => p.notify)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  const unread = recent.filter((p) => p.createdAt > seenAt && p.authorId !== user.schoolId).length;

  const toggle = () => {
    if (open) {
      const now = new Date().toISOString();
      setSeenAt(now);
      try {
        localStorage.setItem(seenKey, now);
      } catch {
        /* ignore */
      }
    }
    setOpen(!open);
  };

  const handleEnable = async () => {
    setPermission(await enableNotifications());
  };

  return (
    <div className="relative">
      <button
        onClick={toggle}
        aria-label="Notifications"
        className="relative px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-lg leading-none"
      >
        🔔
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold bg-red-500 text-white rounded-full">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-30 bg-slate-50 border border-slate-200 rounded-xl shadow-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900">Notifications</p>
            {permission === 'default' && (
              <button
                onClick={handleEnable}
                className="mt-2 w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg transition"
              >
                Turn on device notifications
              </button>
            )}
            {permission === 'granted' && (
              <p className="text-[11px] text-emerald-700 mt-1">Device notifications are on.</p>
            )}
            {permission === 'denied' && (
              <p className="text-[11px] text-amber-700 mt-1">
                Notifications are blocked. Allow them in your browser's site settings.
              </p>
            )}
            {permission === 'unsupported' && (
              <p className="text-[11px] text-slate-500 mt-1">This browser doesn't support notifications.</p>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto">
            {recent.length === 0 ? (
              <p className="p-4 text-xs text-slate-400 text-center">No notifications yet.</p>
            ) : (
              recent.map((p) => (
                <div key={p.id} className="px-4 py-3 border-b border-slate-100 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.title}</p>
                    <span
                      className={`shrink-0 px-1.5 py-0.5 text-[9px] font-bold uppercase border rounded-full ${
                        URGENCY_STYLES[p.urgency] || URGENCY_STYLES.Normal
                      }`}
                    >
                      {p.urgency}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{p.body}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {p.author} • {formatDateTime(p.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

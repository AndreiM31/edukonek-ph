import React, { useState, useRef, useEffect, useCallback } from 'react';
import Feed from './Feed';
import PostComposer from './PostComposer';
import StudentRequests from './StudentRequests';
import AdminInbox from './AdminInbox';
import NotificationBell from './NotificationBell';
import { showSystemNotification } from './notify';
import { POSTS, REQUESTS, useSharedList, cloudEnabled, isAdmin, canUseInbox } from './store';

export default function Dashboard({ user }) {
  const admin = isAdmin(user);
  const inbox = canUseInbox(user);

  const [tab, setTab] = useState('feed');
  const [toasts, setToasts] = useState([]);
  const [actionError, setActionError] = useState('');

  // Live lists for this user's school (synced across devices when Firebase is set up)
  const [posts, postActions, postsReady, postsError] = useSharedList(POSTS, user);
  const [requests, requestActions, , requestsError] = useSharedList(REQUESTS, user);

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  // Run a write and show a message if it fails (e.g. offline or blocked by database rules)
  const safely = async (fn) => {
    try {
      setActionError('');
      await fn();
    } catch (err) {
      console.error(err);
      setActionError('That did not save. Check your internet connection and try again.');
    }
  };

  // ---- Live alerts: when a NEW notify-post arrives (from any device), pop up an alert ----
  const knownIds = useRef(new Set());
  const initialised = useRef(false);

  useEffect(() => {
    if (!postsReady) return;

    // First load: remember what already exists so old posts don't spam alerts
    if (!initialised.current) {
      posts.forEach((p) => knownIds.current.add(p.id));
      initialised.current = true;
      return;
    }

    const fresh = posts.filter((p) => !knownIds.current.has(p.id));
    if (fresh.length === 0) return;
    fresh.forEach((p) => knownIds.current.add(p.id));

    fresh
      .filter((p) => p.notify && p.authorId !== user.schoolId)
      .forEach((p) => {
        const toast = { id: p.id, title: p.title, body: p.body, urgency: p.urgency, author: p.author };
        setToasts((t) => [toast, ...t].slice(0, 4));
        setTimeout(() => dismissToast(p.id), 8000);
        showSystemNotification(`${p.urgency === 'Urgent' ? '🚨 ' : ''}${p.title}`, p.body, p.id);
      });
  }, [posts, postsReady, user.schoolId, dismissToast]);

  const tabs = [
    { id: 'feed', label: 'Home Feed' },
    ...(admin ? [{ id: 'publish', label: 'Publish' }] : []),
    ...(!admin || inbox ? [{ id: 'requests', label: 'Requests & Reports' }] : [])
  ];

  const toastColor = (u) =>
    u === 'Urgent'
      ? 'border-red-500 bg-red-950'
      : u === 'Important'
      ? 'border-amber-400 bg-amber-950'
      : 'border-blue-400 bg-slate-800';

  const syncError = postsError || requestsError;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* GREETING + BELL */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">{admin ? 'Admin Dashboard' : 'Student Dashboard'}</p>
          <h2 className="text-xl font-bold text-white truncate">Hello, {user.name.split(' ')[0]}!</h2>
          <p className="text-xs text-slate-500 truncate">{user.school}</p>
        </div>
        <NotificationBell posts={posts} user={user} />
      </div>

      {/* SYNC STATUS */}
      {!cloudEnabled && (
        <div className="p-3 text-xs text-amber-200 bg-amber-500/10 border border-amber-500/40 rounded-lg">
          <span className="font-semibold">This-device-only mode.</span> Posts won't reach other phones or
          laptops until Firebase is set up (see SETUP-FIREBASE.md).
        </div>
      )}
      {cloudEnabled && syncError && (
        <div className="p-3 text-xs text-red-200 bg-red-500/10 border border-red-500/40 rounded-lg">
          <span className="font-semibold">Can't reach the cloud database.</span> {syncError}
        </div>
      )}
      {actionError && (
        <div className="p-3 text-xs text-red-200 bg-red-500/10 border border-red-500/40 rounded-lg">{actionError}</div>
      )}

      {/* TABS */}
      <div className="flex gap-2 border-b border-slate-800 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition ${
              tab === t.id
                ? 'text-emerald-400 border-emerald-400'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'feed' && (
        <Feed posts={posts} user={user} onDelete={(id) => safely(() => postActions.remove(id))} />
      )}

      {tab === 'publish' && admin && (
        <PostComposer user={user} onPublish={(post) => safely(() => postActions.add(post))} />
      )}

      {tab === 'requests' && !admin && (
        <StudentRequests user={user} requests={requests} onSubmit={(r) => safely(() => requestActions.add(r))} />
      )}

      {tab === 'requests' && admin && inbox && (
        <AdminInbox
          user={user}
          requests={requests}
          onUpdate={(id, patch) => safely(() => requestActions.update(id, patch))}
        />
      )}

      {/* LIVE TOASTS */}
      <div className="fixed top-4 right-4 z-50 space-y-2 w-80 max-w-[90vw]">
        {toasts.map((t) => (
          <div key={t.id} className={`p-3 border-l-4 rounded-lg shadow-2xl ${toastColor(t.urgency)}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold text-white">
                {t.urgency === 'Urgent' && '🚨 '}
                {t.title}
              </p>
              <button onClick={() => dismissToast(t.id)} className="text-slate-400 hover:text-white text-sm">✕</button>
            </div>
            <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{t.body}</p>
            <p className="text-[10px] text-slate-500 mt-1">New from {t.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

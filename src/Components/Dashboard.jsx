import React, { useState, useRef, useEffect, useCallback } from 'react';
import Feed from './Feed';
import PostComposer from './PostComposer';
import StudentRequests from './StudentRequests';
import AdminInbox from './AdminInbox';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import Approvals from './Approvals';
import { usePendingUsers, canApprove } from './users';
import { showSystemNotification } from './notify';
import {
  POSTS,
  REQUESTS,
  SECTIONS,
  useSharedList,
  cloudEnabled,
  isAdmin,
  canUseInbox,
  canPublish,
  canViewPost
} from './store';

const SECTION_STYLE = {
  important: { icon: '🚨', grad: 'from-rose-500 to-orange-400' },
  news: { icon: '📰', grad: 'from-teal-500 to-emerald-400' },
  events: { icon: '📅', grad: 'from-violet-500 to-purple-400' },
  orgs: { icon: '🎓', grad: 'from-sky-500 to-blue-500' },
  lostfound: { icon: '🔎', grad: 'from-pink-500 to-fuchsia-400' }
};

export default function Dashboard({ user, onOpenProfile, theme, onToggleTheme }) {
  const admin = isAdmin(user);
  const inbox = canUseInbox(user);
  const publishAllowed = canPublish(user);

  const [tab, setTab] = useState('feed');
  const [section, setSection] = useState('important');
  const [query, setQuery] = useState('');
  const [toasts, setToasts] = useState([]);
  const [actionError, setActionError] = useState('');

  const [rawPosts, postActions, postsReady, postsError] = useSharedList(POSTS, user);
  const [requests, requestActions, , requestsError] = useSharedList(REQUESTS, user);

  const posts = rawPosts.filter((p) => canViewPost(p, user));

  const [pendingUsers, decideUser] = usePendingUsers(user);
  const approvable = pendingUsers.filter((p) => canApprove(user, p));
  const canApproveAny = user.category === 'College Dean';

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const safely = async (fn) => {
    try {
      setActionError('');
      await fn();
    } catch (err) {
      console.error(err);
      setActionError('That did not save. Check your internet connection and try again.');
    }
  };

  const knownIds = useRef(new Set());
  const initialised = useRef(false);
  useEffect(() => {
    if (!postsReady) return;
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
        setToasts((t) => [{ id: p.id, title: p.title, body: p.body, urgency: p.urgency, author: p.author }, ...t].slice(0, 4));
        setTimeout(() => dismissToast(p.id), 8000);
        showSystemNotification(`${p.urgency === 'Urgent' ? '🚨 ' : ''}${p.title}`, p.body, p.id);
      });
  }, [posts, postsReady, user.schoolId, dismissToast]);

  const todayCount = posts.filter((p) => new Date(p.createdAt).toDateString() === new Date().toDateString()).length;
  const countFor = (id) => posts.filter((p) => p.section === id).length;

  const navItems = [
    { id: 'feed', label: 'Home', icon: '🏠' },
    ...(publishAllowed ? [{ id: 'publish', label: 'Publish', icon: '➕' }] : []),
    ...(!admin || inbox ? [{ id: 'requests', label: admin ? 'Inbox' : 'Requests', icon: '📋' }] : []),
    ...(canApproveAny ? [{ id: 'approvals', label: 'Approvals', icon: '✅', badge: approvable.length }] : [])
  ];

  const toastColor = (u) =>
    u === 'Urgent' ? 'border-red-500 bg-red-50 dark:bg-red-950/60' : u === 'Important' ? 'border-amber-400 bg-amber-50 dark:bg-amber-500/10' : 'border-blue-400 bg-white dark:bg-slate-800';
  const syncError = postsError || requestsError;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 px-5 pt-6 pb-6 space-y-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenProfile}
            aria-label="Open profile"
            className="w-12 h-12 shrink-0 rounded-full bg-blue-600 text-white text-lg font-bold flex items-center justify-center overflow-hidden shadow"
          >
            {user.profilePic ? <img src={user.profilePic} alt="" className="w-full h-full object-cover" /> : user.name.charAt(0)}
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white truncate">Hello, {user.name.split(' ')[0]}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {todayCount} new today • {user.collegeDept || user.school}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <NotificationBell posts={posts} user={user} />
          </div>
        </div>

        {!cloudEnabled && (
          <div className="p-3 text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 rounded-xl">
            <span className="font-semibold">This-device-only mode.</span> Set up Firebase (SETUP-FIREBASE.md) so posts reach other devices.
          </div>
        )}
        {cloudEnabled && syncError && (
          <div className="p-3 text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl">
            <span className="font-semibold">Can't reach the cloud database.</span> {syncError}
          </div>
        )}
        {actionError && <div className="p-3 text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl">{actionError}</div>}

        {tab === 'feed' && (
          <>
            <div className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500">🔍</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search announcements..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-slate-400 dark:text-slate-500 text-sm">✕</button>
              )}
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">Sections</h3>
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 snap-x">
                {SECTIONS.map((s) => {
                  const st = SECTION_STYLE[s.id];
                  const active = section === s.id && !query;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSection(s.id);
                        setQuery('');
                      }}
                      className={`snap-start shrink-0 w-36 h-36 p-4 rounded-3xl bg-gradient-to-br ${st.grad} text-slate-900 dark:text-white text-left flex flex-col justify-between shadow-md transition ${
                        active ? 'ring-4 ring-blue-400/40 scale-100' : 'opacity-90 scale-95'
                      }`}
                    >
                      <span className="text-3xl">{st.icon}</span>
                      <span>
                        <span className="block text-sm font-bold leading-tight">{s.label}</span>
                        <span className="block text-xs text-white/80 mt-1">{countFor(s.id)} posts</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                {query ? 'Search results' : SECTIONS.find((s) => s.id === section)?.label}
              </h3>
              <Feed posts={posts} user={user} section={section} query={query} onDelete={(id) => safely(() => postActions.remove(id))} />
            </div>
          </>
        )}

        {tab === 'approvals' && canApproveAny && (
          <Approvals
            pending={approvable}
            onDecide={(u, status) => safely(() => decideUser(u, status, `${user.name} (${user.role})`))}
          />
        )}

        {tab === 'publish' && publishAllowed && <PostComposer user={user} onPublish={(post) => safely(() => postActions.add(post))} />}

        {tab === 'requests' && !admin && (
          <StudentRequests
            user={user}
            requests={requests}
            onSubmit={(r) => safely(() => requestActions.add(r))}
            onUpdate={(id, patch) => safely(() => requestActions.update(id, patch))}
            onDelete={(id) => safely(() => requestActions.remove(id))}
          />
        )}
        {tab === 'requests' && admin && inbox && (
          <AdminInbox user={user} requests={requests} onUpdate={(id, patch) => safely(() => requestActions.update(id, patch))} />
        )}
      </div>

      <nav className="sticky bottom-0 z-20 flex items-center justify-around px-4 pt-2 pb-2 md:pb-5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {navItems.map((n) => (
          <button
            key={n.id}
            onClick={() => setTab(n.id)}
            className={`relative flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl text-[11px] font-semibold transition ${
              tab === n.id ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <span className="text-xl leading-none">{n.icon}</span>
            {n.badge > 0 && (
              <span className="absolute top-0 right-2 min-w-[16px] h-4 px-1 flex items-center justify-center text-[9px] font-bold bg-red-500 text-white rounded-full">
                {n.badge}
              </span>
            )}
            {n.label}
          </button>
        ))}
        <button
          onClick={onOpenProfile}
          className="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl text-[11px] font-semibold text-slate-400 dark:text-slate-500"
        >
          <span className="text-xl leading-none">👤</span>
          Profile
        </button>
      </nav>

      <div className="fixed top-4 right-4 z-50 space-y-2 w-80 max-w-[90vw]">
        {toasts.map((t) => (
          <div key={t.id} className={`p-3 border-l-4 rounded-xl shadow-xl ${toastColor(t.urgency)}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.urgency === 'Urgent' && '🚨 '}{t.title}</p>
              <button onClick={() => dismissToast(t.id)} className="text-slate-400 dark:text-slate-500 hover:text-slate-700 text-sm">✕</button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">{t.body}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">New from {t.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
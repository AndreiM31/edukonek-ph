import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, cloudEnabled } from './firebase';

// Collection names (Firestore) / localStorage keys are 'edukonek_' + name in local mode
export const POSTS = 'posts';
export const REQUESTS = 'requests';

export const SECTIONS = [
  { id: 'important', label: 'Important Announcements' },
  { id: 'news', label: 'School News' },
  { id: 'events', label: 'Events & Reminders' },
  { id: 'orgs', label: 'Organizations' },
  { id: 'lostfound', label: 'Lost & Found / Campus Info' }
];

export const URGENCY_LEVELS = ['Normal', 'Important', 'Urgent'];
export const REQUEST_STATUSES = ['Submitted', 'Under Review', 'Resolved', 'Closed'];

export const REQUEST_TYPES = {
  Request: ['Document request', 'Concern', 'Other request'],
  Report: ['Bullying', 'Safety hazard', 'Misconduct / Violation', 'Harassment', 'Other report']
};
export const TYPE_LABELS = { Request: 'Request', Report: 'Safety / Conduct Report' };

// ---------- who can do what ----------
const ADMIN_CATEGORIES = ['Teacher', 'College Dean', 'School Head', 'Student Organization Officer'];
// Student org officers can publish, but do NOT see the private requests/reports inbox.
const INBOX_CATEGORIES = ['Teacher', 'College Dean', 'School Head'];

export const isAdmin = (user) => ADMIN_CATEGORIES.includes(user?.category);
export const canUseInbox = (user) => INBOX_CATEGORIES.includes(user?.category);

// Student org officers can only post to Organizations and Events & Reminders
export function allowedSections(user) {
  if (user?.category === 'Student Organization Officer') {
    return SECTIONS.filter((s) => s.id === 'orgs' || s.id === 'events');
  }
  return SECTIONS;
}

export const sameSchool = (a, b) =>
  !!a && !!b && a.school === b.school && a.schoolLocation === b.schoolLocation;

// ---------- date helpers ----------
export function formatDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (isNaN(date)) return '';
  return date.toLocaleDateString('en-PH', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
}

// ---------- shared lists (posts, requests) ----------
// Both hooks return [list, { add, update, remove }, ready, error]
// and only include items that belong to the user's own school.

// (A) Cloud mode: Firestore, live-synced across every device.
function useCloudList(name, user) {
  const [list, setList] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setReady(false);
    const q = query(
      collection(db, name),
      where('school', '==', user.school),
      where('schoolLocation', '==', user.schoolLocation)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setList(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
        setError('');
        setReady(true);
      },
      (err) => {
        console.error(err);
        setError(err.message || 'Could not read from the cloud database.');
        setReady(true);
      }
    );
    return unsubscribe;
  }, [name, user.school, user.schoolLocation]);

  const actions = useMemo(
    () => ({
      add: (item) => setDoc(doc(db, name, item.id), item),
      update: (id, patch) => updateDoc(doc(db, name, id), patch),
      remove: (id) => deleteDoc(doc(db, name, id))
    }),
    [name]
  );

  return [list, actions, ready, error];
}

// (B) Local mode: this browser only (used when Firebase isn't set up yet).
function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function useLocalList(name, user) {
  const key = `edukonek_${name}`;
  const [all, setAll] = useState(() => readList(key));

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key) setAll(readList(key));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const actions = useMemo(() => {
    const write = (next) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage full or blocked */
      }
      setAll(next);
    };
    return {
      add: async (item) => write([item, ...readList(key)]),
      update: async (id, patch) => write(readList(key).map((x) => (x.id === id ? { ...x, ...patch } : x))),
      remove: async (id) => write(readList(key).filter((x) => x.id !== id))
    };
  }, [key]);

  const list = useMemo(
    () => all.filter((x) => sameSchool(x, user)),
    [all, user.school, user.schoolLocation] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return [list, actions, true, ''];
}

// Chosen once when the app loads, so hook order never changes.
export const useSharedList = cloudEnabled ? useCloudList : useLocalList;
export { cloudEnabled };

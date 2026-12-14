import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, cloudEnabled } from './firebase';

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

// ---------- role & permission helpers ----------
export const isDean = (user) => user?.category === 'College Dean';
export const isDeptPresident = (user) => user?.category === 'Department President';
export const isOrgOfficerWithPosition = (user) =>
  user?.category === 'Student Organization' &&
  Boolean(user?.orgPosition) &&
  user.orgPosition !== 'Member';

// Users who can publish posts
export const canPublish = (user) =>
  isDean(user) || isDeptPresident(user) || isOrgOfficerWithPosition(user);

// Admin roles (College Dean and Department President)
export const isAdmin = (user) => isDean(user) || isDeptPresident(user);

// Private requests/reports inbox for College Deans and Department Presidents
export const canUseInbox = (user) => isDean(user) || isDeptPresident(user);

export function allowedSections(user) {
  if (user?.category === 'Student Organization') {
    if (!isOrgOfficerWithPosition(user)) return [];
    return SECTIONS.filter((s) => s.id === 'news' || s.id === 'events');
  }
  return SECTIONS;
}

export const sameSchool = (a, b) =>
  !!a && !!b && a.school === b.school && a.schoolLocation === b.schoolLocation;

// Visibility check for posts:
// - College Dean post: visible only to users in the same college (collegeDept)
// - Department President post: visible only to users in the same college & program
// - Other posts (e.g., org news/events): visible to same school (and same college if tagged)
export function canViewPost(post, user) {
  if (!post || !user || !sameSchool(post, user)) return false;

  if (post.scope === 'college' || post.authorCategory === 'College Dean') {
    return Boolean(post.collegeDept) && user.collegeDept === post.collegeDept;
  }

  if (post.scope === 'department' || post.authorCategory === 'Department President') {
    return (
      Boolean(post.collegeDept) &&
      Boolean(post.program) &&
      user.collegeDept === post.collegeDept &&
      user.program === post.program
    );
  }

  if (post.collegeDept && user.collegeDept && post.collegeDept !== user.collegeDept) {
    return false;
  }

  return true;
}

// Deletion hierarchy:
// - College Dean: can delete own posts, Department President posts, and Student posts in their college
// - Department President: can delete own posts and Student posts only (not Dean or other Dept Presidents)
// - Others: own posts only
export function canDeletePost(post, user) {
  if (!post || !user || !sameSchool(post, user)) return false;

  const isOwnPost = post.authorId === user.schoolId && post.authorCategory === user.category;
  if (isOwnPost) return true;

  if (isDean(user)) {
    const sameCol = !post.collegeDept || post.collegeDept === user.collegeDept;
    return sameCol && (post.authorCategory === 'Department President' || post.authorCategory === 'Student');
  }

  if (isDeptPresident(user)) {
    const sameDept = post.collegeDept === user.collegeDept && post.program === user.program;
    return sameDept && post.authorCategory === 'Student';
  }

  return false;
}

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

export const useSharedList = cloudEnabled ? useCloudList : useLocalList;
export { cloudEnabled };
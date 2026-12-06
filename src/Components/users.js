// Account storage (cloud or this-device fallback) + password hashing.
// Passwords are NEVER stored as plain text: we save a salted, repeated SHA-256 hash.
import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, cloudEnabled } from './firebase';
import { isAdmin } from './store';
import { calcAge } from './helpers';

// ---------- small pure-JS SHA-256 (works on http:// too, unlike crypto.subtle) ----------
export function sha256(str) {
  const bytes = new TextEncoder().encode(str);
  const K = [];
  const H = [];
  const isPrime = (n) => {
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };
  for (let c = 2, n = 0; n < 64; c++) {
    if (!isPrime(c)) continue;
    if (n < 8) H[n] = ((Math.pow(c, 0.5) % 1) * 4294967296) | 0;
    K[n++] = ((Math.pow(c, 1 / 3) % 1) * 4294967296) | 0;
  }

  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
  view.setUint32(padded.length - 4, bitLen >>> 0);

  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  let h = H.slice();
  const w = new Array(64);

  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h = [(h[0] + a) | 0, (h[1] + b) | 0, (h[2] + c) | 0, (h[3] + d) | 0, (h[4] + e) | 0, (h[5] + f) | 0, (h[6] + g) | 0, (h[7] + hh) | 0];
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

export function hashPassword(password, salt) {
  let out = `${salt}:${password}`;
  for (let i = 0; i < 2000; i++) out = sha256(`${out}:${salt}`);
  return out;
}

// One account per (level, role, school, location, ID). This is also the Firestore document id.
export function userKey({ academicLevel, category, school, schoolLocation, schoolId }) {
  return [academicLevel, category, school, schoolLocation, String(schoolId).trim().toLowerCase()]
    .join('__')
    .replace(/\//g, '-');
}

// ---------- admin approval rules ----------
// Admin sign-ups (professor, dean, school head, student org) at these schools must be approved
// by an existing admin. Other schools keep the old open sign-up until you add them here.
const EARIST_NAME = 'Eulogio "Amang" Rodriguez Institute of Science and Technology (EARIST)';
const EARIST_LOCATION = 'Manila, NCR (Metro Manila)';
const APPROVAL_SCHOOLS = [{ school: EARIST_NAME, schoolLocation: EARIST_LOCATION }];

export const schoolRequiresApproval = (school, schoolLocation) =>
  APPROVAL_SCHOOLS.some((s) => s.school === school && s.schoolLocation === schoolLocation);

const needsApproval = (record) => isAdmin(record) && schoolRequiresApproval(record.school, record.schoolLocation);

// Deans and school heads can approve any admin; professors can approve student org officers only.
export function canApprove(approver, pending) {
  if (!approver || !pending || approver.school !== pending.school) return false;
  if (approver.category === 'College Dean' || approver.category === 'School Head') return true;
  if (approver.category === 'Teacher') return pending.category === 'Student Organization Officer';
  return false;
}

// ---------- this-device fallback ----------
const LOCAL_KEY = 'edukonek_users_v2';
const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}');
  } catch {
    return {};
  }
};

async function fetchUser(id) {
  if (cloudEnabled) {
    const snap = await getDoc(doc(db, 'users', id));
    return snap.exists() ? snap.data() : null;
  }
  return readLocal()[id] || null;
}

const stripHash = ({ passwordHash, ...safe }) => safe; // eslint-disable-line no-unused-vars

// Creates an account. Throws Error('exists') if that ID is already registered.
export async function registerUser(record, password) {
  const id = userKey(record);
  const existing = await fetchUser(id);
  if (existing && existing.status !== 'rejected') throw new Error('exists'); // declined requests may re-apply
  const status = needsApproval(record) ? 'pending' : 'approved';
  const full = { ...record, status, createdAt: new Date().toISOString(), passwordHash: hashPassword(password, id) };

  if (cloudEnabled) {
    await setDoc(doc(db, 'users', id), full);
  } else {
    const all = readLocal();
    all[id] = full;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
  }
  return stripHash(full);
}

// Returns the user (without the hash) if everything matches, otherwise null.
export async function loginUser(criteria, name, password) {
  const id = userKey(criteria);
  const user = await fetchUser(id);
  if (!user) return null;
  if (user.name?.trim().toLowerCase() !== name.trim().toLowerCase()) return null;
  if (user.passwordHash !== hashPassword(password, id)) return null;
  return stripHash(user);
}

// ---------- founding admin account (EARIST Manila) ----------
// Log in with: Tertiary > College Dean > NCR (Metro Manila) > Manila > EARIST
//   Name: EARIST Admin   ID: ADMIN-0001   Password: EduKonek@2026   (change this later!)
export async function ensureSeedAccounts() {
  const record = {
    category: 'College Dean',
    academicLevel: 'Tertiary',
    name: 'EARIST Admin',
    birthday: '1990-01-01',
    age: calcAge('1990-01-01'),
    schoolId: 'ADMIN-0001',
    email: 'admin@earist.edu.ph',
    school: EARIST_NAME,
    schoolLocation: EARIST_LOCATION,
    role: 'College Dean',
    phone: '09170000000',
    collegeDept: 'Office of the Dean'
  };
  const id = userKey(record);
  if (await fetchUser(id)) return;
  const full = {
    ...record,
    status: 'approved',
    decidedBy: 'System (founding account)',
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword('EduKonek@2026', id)
  };
  if (cloudEnabled) {
    await setDoc(doc(db, 'users', id), full);
  } else {
    const all = readLocal();
    all[id] = full;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
  }
}

// ---------- pending admin requests (for approvers) ----------
// Returns [pendingUsers, decide(user, 'approved' | 'rejected', decidedByText)]
function useCloudPending(user) {
  const [list, setList] = useState([]);
  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      where('school', '==', user.school),
      where('schoolLocation', '==', user.schoolLocation),
      where('status', '==', 'pending')
    );
    return onSnapshot(
      q,
      (snap) => setList(snap.docs.map((d) => ({ ...stripHash(d.data()), _id: d.id }))),
      (err) => console.error(err)
    );
  }, [user.school, user.schoolLocation]);
  const decide = useMemo(
    () => (u, status, by) => updateDoc(doc(db, 'users', u._id), { status, decidedBy: by, decidedAt: new Date().toISOString() }),
    []
  );
  return [list, decide];
}

function useLocalPending(user) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = (e) => e.key === LOCAL_KEY && setTick((t) => t + 1);
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  const list = useMemo(
    () =>
      Object.entries(readLocal())
        .filter(([, u]) => u.status === 'pending' && u.school === user.school && u.schoolLocation === user.schoolLocation)
        .map(([id, u]) => ({ ...stripHash(u), _id: id })),
    [tick, user.school, user.schoolLocation] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const decide = async (u, status, by) => {
    const all = readLocal();
    if (!all[u._id]) return;
    all[u._id] = { ...all[u._id], status, decidedBy: by, decidedAt: new Date().toISOString() };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
    setTick((t) => t + 1);
  };
  return [list, decide];
}

export const usePendingUsers = cloudEnabled ? useCloudPending : useLocalPending;

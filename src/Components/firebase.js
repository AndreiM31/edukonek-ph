// Firebase (Firestore) connection.
// Fill in the VITE_FIREBASE_* values in a .env file (see .env.example).
// If they are missing, the app falls back to "this device only" mode (localStorage).
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const cloudEnabled = Boolean(config.apiKey && config.projectId);
export const db = cloudEnabled ? getFirestore(initializeApp(config)) : null;
